import { flushSync } from 'react-dom';
import { create } from 'zustand';
import {
  useWallpaperStore,
  type WallpaperLayout,
} from '../../../app/desktop/store/wallpaper-store';
import type { ColorSlot } from '../../../organism/paint-color-box/paint-color-box';
import type { PaintToolId } from '../../../organism/paint-toolbox/paint-toolbox';
import { download } from '../../../utils/download';
import { invert } from '../../../utils/image-data';
import type { Point, Size } from '../../../utils/pixels';
import { DEFAULT_OPTIONS, ONE_CLICK_TOOLS, TOOLS, type Stroke, type ToolOptions } from '../tools';

interface PaintState {
  tool: PaintToolId;
  previousTool: PaintToolId;
  colors: Record<ColorSlot, string>;
  options: ToolOptions;
  size: Size;
  zoom: number;
  view: { toolBox: boolean; colorBox: boolean; statusBar: boolean; grid: boolean };
  cursor?: Point;
  // the pictures before each change and after each undo
  past: ImageData[];
  future: ImageData[];
}

interface PaintStore extends PaintState {
  // the menus change and zoom the picture so the store keeps its canvas and the view it scrolls in
  picture: CanvasRenderingContext2D | null;
  workspace: HTMLElement | null;
  actions: {
    attachPicture: (canvas: HTMLCanvasElement) => (() => void) | undefined;
    attachWorkspace: (workspace: HTMLElement) => () => void;
    selectTool: (tool: PaintToolId) => void;
    pickColor: (color: string, slot: ColorSlot) => void;
    setOptions: (update: Partial<ToolOptions>) => void;
    resize: (size: Size) => void;
    zoomTo: (zoom: number, at?: Point) => void;
    toggleView: (part: keyof PaintState['view']) => void;
    setCursor: (cursor?: Point) => void;
    startStroke: (
      from: Point,
      slot: ColorSlot,
      preview: CanvasRenderingContext2D,
    ) => Stroke | undefined;
    newPicture: () => void;
    save: () => void;
    toDataUrl: () => string | undefined;
    setAsBackground: (layout: WallpaperLayout) => void;
    undo: () => void;
    redo: () => void;
    invertColors: () => void;
    clearImage: () => void;
  };
}

// xp paint can only undo the last three changes
const UNDO_LIMIT = 3;

// xp's large size, which the magnifier zooms to and the grid needs
export const LARGE_SIZE = 4;

const NEW_PAINT: PaintState = {
  tool: 'pencil',
  previousTool: 'pencil',
  colors: { foreground: '#000000', background: '#ffffff' },
  options: DEFAULT_OPTIONS,
  size: { width: 480, height: 320 },
  zoom: 1,
  view: { toolBox: true, colorBox: true, statusBar: true, grid: false },
  cursor: undefined,
  past: [],
  future: [],
};

function snapshot(picture: CanvasRenderingContext2D) {
  return picture.getImageData(0, 0, picture.canvas.width, picture.canvas.height);
}

function fill(picture: CanvasRenderingContext2D, color: string) {
  picture.fillStyle = color;
  picture.fillRect(0, 0, picture.canvas.width, picture.canvas.height);
}

export const usePaintStore = create<PaintStore>()((set, get) => {
  function withPicture<T>(edit: (picture: CanvasRenderingContext2D) => T) {
    const { picture } = get();
    return picture ? edit(picture) : undefined;
  }

  // keeps the picture from before a change so it can be undone
  function change<T>(edit: (picture: CanvasRenderingContext2D, before: ImageData) => T) {
    return withPicture((picture) => {
      const before = snapshot(picture);
      set((s) => ({ past: [...s.past, before].slice(-UNDO_LIMIT), future: [] }));
      return edit(picture, before);
    });
  }

  // puts back a picture from the history with its size, as an undone resize changes both
  function restore(
    picture: CanvasRenderingContext2D,
    image: ImageData,
    history: Pick<PaintState, 'past' | 'future'>,
  ) {
    flushSync(() => set({ ...history, size: { width: image.width, height: image.height } }));
    picture.putImageData(image, 0, 0);
  }

  return {
    ...NEW_PAINT,
    picture: null,
    workspace: null,
    actions: {
      // each paint window starts afresh on white paper as a canvas starts see through
      attachPicture: (canvas) => {
        const picture = canvas.getContext('2d', { willReadFrequently: true });
        if (!picture) return undefined;
        fill(picture, '#ffffff');
        set({ picture });
        // reset on close as a reset on open would resize the canvas after it was filled
        return () => set({ ...NEW_PAINT, picture: null });
      },
      attachWorkspace: (workspace) => {
        set({ workspace });
        return () => set({ workspace: null });
      },
      selectTool: (tool) =>
        set((s) => ({ tool, previousTool: ONE_CLICK_TOOLS.has(s.tool) ? s.previousTool : s.tool })),
      pickColor: (color, slot) => set((s) => ({ colors: { ...s.colors, [slot]: color } })),
      setOptions: (update) => set((s) => ({ options: { ...s.options, ...update } })),
      resize: (size) =>
        change((picture, before) => {
          // resizing wipes the canvas so the picture goes back over the background colour
          flushSync(() => set({ size }));
          fill(picture, get().colors.background);
          picture.putImageData(before, 0, 0);
        }),
      // the clicked point or the middle of the view stays in the middle after zooming
      zoomTo: (zoom, at) => {
        const { workspace, zoom: current } = get();
        if (!workspace) return;
        const { scrollLeft, scrollTop, clientWidth, clientHeight } = workspace;
        const middle = at ?? {
          x: (scrollLeft + clientWidth / 2) / current,
          y: (scrollTop + clientHeight / 2) / current,
        };
        // the picture has to be its new size before it can be scrolled
        flushSync(() => set({ zoom }));
        workspace.scrollTo(middle.x * zoom - clientWidth / 2, middle.y * zoom - clientHeight / 2);
      },
      toggleView: (part) => set((s) => ({ view: { ...s.view, [part]: !s.view[part] } })),
      setCursor: (cursor) => set({ cursor }),
      // a left press draws in the foreground colour and a right press in the background colour
      startStroke: (from, slot, preview) => {
        const { tool, previousTool, colors, options, zoom, actions } = get();
        const start = TOOLS[tool];
        if (!start) return undefined;
        const begin = (picture: CanvasRenderingContext2D) =>
          start(from, {
            picture,
            preview,
            options,
            primary: colors[slot],
            secondary: colors[slot === 'foreground' ? 'background' : 'foreground'],
            pickColor: (color) => actions.pickColor(color, slot),
            magnify: (at) => actions.zoomTo(zoom === 1 ? LARGE_SIZE : 1, at),
          });
        if (!ONE_CLICK_TOOLS.has(tool)) return change(begin);
        const stroke = withPicture(begin);
        set({ tool: previousTool });
        return stroke;
      },
      newPicture: () =>
        withPicture((picture) => {
          fill(picture, '#ffffff');
          set({ past: [], future: [] });
        }),
      save: () => withPicture(({ canvas }) => download(canvas.toDataURL(), 'untitled.png')),
      toDataUrl: () => withPicture(({ canvas }) => canvas.toDataURL()),
      setAsBackground: (layout) =>
        withPicture(({ canvas }) =>
          useWallpaperStore.getState().actions.setWallpaper(canvas.toDataURL(), layout),
        ),
      undo: () =>
        withPicture((picture) => {
          const { past, future } = get();
          const image = past.at(-1);
          if (!image) return;
          restore(picture, image, {
            past: past.slice(0, -1),
            future: [...future, snapshot(picture)],
          });
        }),
      redo: () =>
        withPicture((picture) => {
          const { past, future } = get();
          const image = future.at(-1);
          if (!image) return;
          restore(picture, image, {
            past: [...past, snapshot(picture)],
            future: future.slice(0, -1),
          });
        }),
      invertColors: () =>
        change((picture) => {
          // inverts a fresh copy as the picture from before is kept for undo
          const image = snapshot(picture);
          invert(image);
          picture.putImageData(image, 0, 0);
        }),
      clearImage: () => change((picture) => fill(picture, get().colors.background)),
    },
  };
});

export function usePaintActions() {
  return usePaintStore((s) => s.actions);
}
