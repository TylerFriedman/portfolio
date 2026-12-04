import type { PaintToolId } from '../../organism/paint-toolbox/paint-toolbox';
import { floodFill, toHex, toRgba } from '../../utils/image-data';
import {
  brush,
  ellipse,
  linePoints,
  outline,
  rectangle,
  rectBetween,
  roundedRectangle,
  spray,
  type BrushShape,
  type Point,
  type Shape,
  type Span,
} from '../../utils/pixels';

export type FillStyle = 'outline' | 'outline-fill' | 'fill';

export interface ToolOptions {
  brush: { shape: BrushShape; size: number };
  eraserSize: number;
  airbrushSize: number;
  lineWidth: number;
  fillStyle: FillStyle;
}

export const DEFAULT_OPTIONS: ToolOptions = {
  brush: { shape: 'circle', size: 4 },
  eraserSize: 8,
  airbrushSize: 9,
  lineWidth: 1,
  fillStyle: 'outline',
};

export interface StrokeContext {
  picture: CanvasRenderingContext2D;
  preview: CanvasRenderingContext2D;
  primary: string;
  secondary: string;
  options: ToolOptions;
  pickColor: (color: string) => void;
  magnify: (at: Point) => void;
}

export interface Stroke {
  move?: (to: Point) => void;
  end?: () => void;
}

type Tool = (from: Point, context: StrokeContext) => Stroke;

type Draw = (ctx: CanvasRenderingContext2D, from: Point, to: Point, context: StrokeContext) => void;

// these leave the picture as it is and hand back to the tool used before them after one click
export const ONE_CLICK_TOOLS = new Set<PaintToolId>(['pick-color', 'magnifier']);

const ORIGIN: Point = { x: 0, y: 0 };

function fillSpans(ctx: CanvasRenderingContext2D, spans: Span[], color: string, at = ORIGIN) {
  ctx.fillStyle = color;
  for (const { x, y, width } of spans) ctx.fillRect(at.x + x, at.y + y, width, 1);
}

// stamps the tip on every pixel between pointer moves so a fast stroke leaves no gaps
function freehandTool(tip: (context: StrokeContext) => { spans: Span[]; color: string }): Tool {
  return (from, context) => {
    const { spans, color } = tip(context);
    let last = from;
    fillSpans(context.picture, spans, color, from);
    return {
      move(to) {
        for (const point of linePoints(last, to)) fillSpans(context.picture, spans, color, point);
        last = to;
      },
    };
  };
}

function dragTool(draw: Draw): Tool {
  return (from, context) => {
    const { picture, preview } = context;
    const clearPreview = () => preview.clearRect(0, 0, preview.canvas.width, preview.canvas.height);
    let to = from;
    return {
      move(point) {
        to = point;
        clearPreview();
        draw(preview, from, to, context);
      },
      end() {
        clearPreview();
        draw(picture, from, to, context);
      },
    };
  };
}

// outlined in the pressed colour and filled with the other or just filled with the pressed one
function shapeTool(shape: Shape): Tool {
  return dragTool((ctx, from, to, { primary, secondary, options }) => {
    const rect = rectBetween(from, to);
    if (options.fillStyle !== 'outline') {
      fillSpans(ctx, shape(rect), options.fillStyle === 'fill' ? primary : secondary);
    }
    if (options.fillStyle !== 'fill') {
      fillSpans(ctx, outline(shape, rect, options.lineWidth), primary);
    }
  });
}

export const TOOLS: Partial<Record<PaintToolId, Tool>> = {
  // a left drag rubs out to the background colour
  eraser: freehandTool(({ secondary, options }) => ({
    spans: brush('square', options.eraserSize),
    color: secondary,
  })),
  fill: (from, { picture, primary }) => {
    const image = picture.getImageData(0, 0, picture.canvas.width, picture.canvas.height);
    floodFill(image, from, toRgba(primary));
    picture.putImageData(image, 0, 0);
    return {};
  },
  'pick-color': (from, { picture, pickColor }) => {
    pickColor(toHex(picture.getImageData(from.x, from.y, 1, 1).data));
    return {};
  },
  magnifier: (from, { magnify }) => {
    magnify(from);
    return {};
  },
  pencil: freehandTool(({ primary }) => ({ spans: brush('square', 1), color: primary })),
  brush: freehandTool(({ primary, options }) => ({
    spans: brush(options.brush.shape, options.brush.size),
    color: primary,
  })),
  airbrush: (from, { picture, primary, options }) => {
    let at = from;
    const puff = () => fillSpans(picture, spray(at, options.airbrushSize), primary);
    puff();
    const timer = setInterval(puff, 50);
    return {
      move(to) {
        at = to;
        puff();
      },
      end() {
        clearInterval(timer);
      },
    };
  },
  line: dragTool((ctx, from, to, { primary, options }) => {
    const tip = brush('square', options.lineWidth);
    for (const point of linePoints(from, to)) fillSpans(ctx, tip, primary, point);
  }),
  rectangle: shapeTool(rectangle),
  ellipse: shapeTool(ellipse),
  'rounded-rectangle': shapeTool(roundedRectangle),
};
