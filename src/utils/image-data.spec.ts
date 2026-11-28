import { describe, expect, it } from 'vitest';
import { floodFill, invert, toHex, toRgba } from './image-data';

// pictures are written as rows of 1 for black and . for white so a test reads like the picture
function picture(rows: string[]) {
  const pixels = rows.flatMap((row) =>
    Array.from(row).flatMap((cell) => toRgba(cell === '1' ? '#000000' : '#ffffff')),
  );
  return new ImageData(new Uint8ClampedArray(pixels), rows[0].length);
}

function rows({ data, width, height }: ImageData) {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => (data[(y * width + x) * 4] === 0 ? '1' : '.')).join(''),
  );
}

describe('image data', () => {
  it('fills only the area connected to where it starts', () => {
    const image = picture(['...1..', '...1..', '1111..', '......']);

    floodFill(image, { x: 0, y: 0 }, toRgba('#000000'));

    expect(rows(image)).toEqual(['1111..', '1111..', '1111..', '......']);
  });

  it('inverts every colour', () => {
    const image = picture(['1.']);

    invert(image);

    expect(rows(image)).toEqual(['.1']);
  });

  it('converts between hex colours and pixel values', () => {
    expect(toRgba('#0080ff')).toEqual([0, 128, 255, 255]);
    expect(toHex([0, 128, 255, 255])).toBe('#0080ff');
  });
});
