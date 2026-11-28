import { describe, expect, it } from 'vitest';
import {
  brush,
  ellipse,
  linePoints,
  outline,
  pixelArt,
  rectangle,
  roundedRectangle,
  spray,
} from './pixels';

describe('pixels', () => {
  it('draws a line through every pixel with no gaps', () => {
    expect(linePoints({ x: 0, y: 0 }, { x: 3, y: 1 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ]);
  });

  it('cuts the inside out of a shape to leave its outline', () => {
    const box = { x: 0, y: 0, width: 4, height: 3 };

    expect(outline(rectangle, box, 1)).toEqual([
      { x: 0, y: 0, width: 4 },
      { x: 0, y: 1, width: 1 },
      { x: 3, y: 1, width: 1 },
      { x: 0, y: 2, width: 4 },
    ]);
  });

  it('keeps an ellipse inside its box and widest in the middle', () => {
    const spans = ellipse({ x: 0, y: 0, width: 9, height: 5 });

    expect(spans.every((span) => span.x >= 0 && span.x + span.width <= 9)).toBe(true);
    expect(spans[2]).toEqual({ x: 0, y: 2, width: 9 });
    expect(spans[0].width).toBeLessThan(9);
  });

  it('curves the corners of a rounded rectangle and keeps its sides straight', () => {
    const spans = roundedRectangle({ x: 0, y: 0, width: 20, height: 20 });

    expect(spans[0].x).toBeGreaterThan(0);
    expect(spans[10]).toEqual({ x: 0, y: 10, width: 20 });
  });

  it('centres a brush tip on the point it is stamped at', () => {
    expect(brush('backslash', 3)).toEqual([
      { x: -1, y: -1, width: 1 },
      { x: 0, y: 0, width: 1 },
      { x: 1, y: 1, width: 1 },
    ]);
  });

  it('sprays inside the airbrush circle', () => {
    const dots = spray({ x: 10, y: 10 }, 8);

    expect(dots.every(({ x, y }) => Math.hypot(x - 10, y - 10) <= 5)).toBe(true);
  });

  it('turns pixel art into a span for each run of pixels', () => {
    expect(pixelArt(['11.1', '.11.'])).toEqual([
      { x: 0, y: 0, width: 2 },
      { x: 3, y: 0, width: 1 },
      { x: 1, y: 1, width: 2 },
    ]);
  });
});
