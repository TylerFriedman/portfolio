export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

// every shape and brush is drawn as runs of pixels along a row
export interface Span extends Point {
  width: number;
}

export type Shape = (rect: Rect) => Span[];

export type BrushShape = 'circle' | 'square' | 'slash' | 'backslash';

// the largest corner a rounded rectangle gets
const CORNER_RADIUS = 8;

const BRUSHES: Record<BrushShape, Shape> = {
  circle: ellipse,
  square: rectangle,
  slash: ({ x, y, width, height }) =>
    pointSpans(linePoints({ x, y: y + height - 1 }, { x: x + width - 1, y })),
  backslash: ({ x, y, width, height }) =>
    pointSpans(linePoints({ x, y }, { x: x + width - 1, y: y + height - 1 })),
};

// bresenham's line so a stroke is every pixel between two points with no gaps or blur
export function linePoints(from: Point, to: Point): Point[] {
  const dx = Math.abs(to.x - from.x);
  const dy = -Math.abs(to.y - from.y);
  const stepX = from.x < to.x ? 1 : -1;
  const stepY = from.y < to.y ? 1 : -1;
  const points = [from];
  let { x, y } = from;
  let error = dx + dy;
  while (x !== to.x || y !== to.y) {
    const doubled = error * 2;
    if (doubled >= dy) {
      error += dy;
      x += stepX;
    }
    if (doubled <= dx) {
      error += dx;
      y += stepY;
    }
    points.push({ x, y });
  }
  return points;
}

export function rectBetween(from: Point, to: Point): Rect {
  return {
    x: Math.min(from.x, to.x),
    y: Math.min(from.y, to.y),
    width: Math.abs(to.x - from.x) + 1,
    height: Math.abs(to.y - from.y) + 1,
  };
}

export function rectangle({ x, y, width, height }: Rect): Span[] {
  return Array.from({ length: height }, (_, row) => ({ x, y: y + row, width }));
}

export function ellipse(rect: Rect): Span[] {
  return curved(rect, (row) => curveInset(rect.width / 2, rect.height / 2, row));
}

export function roundedRectangle(rect: Rect): Span[] {
  const radius = Math.floor(Math.min(CORNER_RADIUS, rect.width / 2, rect.height / 2));
  return curved(rect, (row) => {
    const fromEdge = Math.min(row, rect.height - 1 - row);
    return fromEdge < radius ? curveInset(radius, radius, fromEdge) : 0;
  });
}

// an outline is the shape with a smaller copy of itself cut out of the middle
export function outline(shape: Shape, rect: Rect, thickness: number): Span[] {
  const inner = shape({
    x: rect.x + thickness,
    y: rect.y + thickness,
    width: rect.width - thickness * 2,
    height: rect.height - thickness * 2,
  });
  const holes = new Map(inner.map((span) => [span.y, span]));
  return shape(rect)
    .flatMap((span) => {
      const hole = holes.get(span.y);
      if (!hole) return [span];
      const holeEnd = hole.x + hole.width;
      return [
        { ...span, width: hole.x - span.x },
        { ...span, x: holeEnd, width: span.x + span.width - holeEnd },
      ];
    })
    .filter((span) => span.width > 0);
}

// a brush tip centred on 0,0 so it can be stamped at any point
export function brush(shape: BrushShape, size: number): Span[] {
  const start = -Math.floor(size / 2);
  return BRUSHES[shape]({ x: start, y: start, width: size, height: size });
}

// random pixels spread evenly inside a circle and a wider nozzle sprays more of them like xp
export function spray(centre: Point, size: number): Span[] {
  return pointSpans(
    Array.from({ length: size }, () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = (Math.sqrt(Math.random()) * size) / 2;
      return {
        x: Math.round(centre.x + Math.cos(angle) * distance),
        y: Math.round(centre.y + Math.sin(angle) * distance),
      };
    }),
  );
}

// rows of 1 for a pixel and . for none so a small icon reads like its picture
export function pixelArt(rows: string[]): Span[] {
  return rows.flatMap((row, y) =>
    Array.from(row.matchAll(/1+/g), (run) => ({ x: run.index, y, width: run[0].length })),
  );
}

// how far in from its side a curve with these radii is on a row
function curveInset(radiusX: number, radiusY: number, row: number) {
  const fromCentre = (row + 0.5 - radiusY) / radiusY;
  return Math.round(radiusX - radiusX * Math.sqrt(1 - fromCentre ** 2));
}

// a rect with each row pulled in from both sides by its inset
function curved(rect: Rect, insetAt: (row: number) => number): Span[] {
  return rectangle(rect)
    .map((span, row) => {
      const inset = insetAt(row);
      return { ...span, x: span.x + inset, width: span.width - inset * 2 };
    })
    .filter((span) => span.width > 0);
}

function pointSpans(points: Point[]): Span[] {
  return points.map((point) => ({ ...point, width: 1 }));
}
