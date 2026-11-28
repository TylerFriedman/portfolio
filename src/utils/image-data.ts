import type { Point } from './pixels';

export type Rgba = [number, number, number, number];

// a scanline fill of every pixel connected to the start that shares its colour
export function floodFill({ data, width, height }: ImageData, start: Point, color: Rgba) {
  const index = ({ x, y }: Point) => (y * width + x) * 4;
  const target = data.slice(index(start), index(start) + 4);
  const matches = (point: Point) =>
    point.x >= 0 &&
    point.y >= 0 &&
    point.x < width &&
    point.y < height &&
    target.every((value, channel) => data[index(point) + channel] === value);
  if (color.every((value, channel) => value === target[channel])) return;

  const stack = [start];
  for (let point = stack.pop(); point; point = stack.pop()) {
    if (!matches(point)) continue;
    let left = point.x;
    while (matches({ x: left - 1, y: point.y })) left--;
    let right = point.x;
    while (matches({ x: right + 1, y: point.y })) right++;
    for (let x = left; x <= right; x++) {
      data.set(color, index({ x, y: point.y }));
      stack.push({ x, y: point.y - 1 }, { x, y: point.y + 1 });
    }
  }
}

// every fourth value is alpha so it is left as it is
export function invert({ data }: ImageData) {
  for (let i = 0; i < data.length; i++) {
    if (i % 4 !== 3) data[i] = 255 - data[i];
  }
}

export function toRgba(hex: string): Rgba {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255, 255];
}

export function toHex([r, g, b]: Iterable<number>) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}
