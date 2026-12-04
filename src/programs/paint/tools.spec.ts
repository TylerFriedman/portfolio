import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PaintToolId } from '../../organism/paint-toolbox/paint-toolbox';
import type { Point } from '../../utils/pixels';
import { DEFAULT_OPTIONS, TOOLS, type ToolOptions } from './tools';

// keeps the colour each pixel was last filled with so a test can read back what was drawn
function pixelCanvas() {
  const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
  const pixels = new Map<string, string>();
  const fillRect = vi.spyOn(ctx, 'fillRect').mockImplementation((x, y, width) => {
    for (let i = 0; i < width; i++) pixels.set(`${x + i},${y}`, ctx.fillStyle as string);
  });
  vi.spyOn(ctx, 'clearRect').mockImplementation(() => pixels.clear());
  return { ctx, pixels, fillRect };
}

// presses with the left button at the first point and moves through the rest
function drag(tool: PaintToolId, [from, ...moves]: Point[], options?: Partial<ToolOptions>) {
  const picture = pixelCanvas();
  const preview = pixelCanvas();
  const stroke = TOOLS[tool]?.(from, {
    picture: picture.ctx,
    preview: preview.ctx,
    primary: '#000000',
    secondary: '#ffffff',
    options: { ...DEFAULT_OPTIONS, ...options },
    pickColor: vi.fn(),
    magnify: vi.fn(),
  });
  for (const to of moves) stroke?.move?.(to);
  return { picture, preview, release: () => stroke?.end?.() };
}

describe('paint tools', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('fills every pixel between two far apart points so a fast stroke has no gaps', () => {
    const { picture } = drag('pencil', [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
    ]);

    expect([...picture.pixels.keys()]).toEqual(['0,0', '1,0', '2,0', '3,0', '4,0', '5,0']);
  });

  it('rubs out to the background colour', () => {
    const { picture } = drag('eraser', [{ x: 10, y: 10 }]);

    expect(new Set(picture.pixels.values())).toEqual(new Set(['#ffffff']));
  });

  it('keeps a dragged shape on the preview until it is let go', () => {
    const { picture, preview, release } = drag('rectangle', [
      { x: 0, y: 0 },
      { x: 3, y: 3 },
      { x: 1, y: 1 },
    ]);

    expect(picture.pixels.size).toBe(0);
    expect([...preview.pixels.keys()]).toEqual(['0,0', '1,0', '0,1', '1,1']);

    release();

    expect(preview.pixels.size).toBe(0);
    expect([...picture.pixels.keys()]).toEqual(['0,0', '1,0', '0,1', '1,1']);
  });

  it('outlines a shape in the pressed colour and fills it with the other', () => {
    const { picture, release } = drag(
      'rectangle',
      [
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ],
      { fillStyle: 'outline-fill' },
    );

    release();

    expect(picture.pixels.get('0,0')).toBe('#000000');
    expect(picture.pixels.get('1,1')).toBe('#ffffff');
  });

  it('keeps spraying while the airbrush is held still and stops when let go', () => {
    vi.useFakeTimers();
    const { picture, release } = drag('airbrush', [{ x: 20, y: 20 }]);
    const sprayed = () => picture.fillRect.mock.calls.length;
    const pressed = sprayed();

    vi.advanceTimersByTime(200);
    const held = sprayed();
    release();
    vi.advanceTimersByTime(200);

    expect(held).toBeGreaterThan(pressed);
    expect(sprayed()).toBe(held);
  });
});
