import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PictureHandles } from './picture-handles';

const SIZE = { width: 480, height: 320 };

function drag(edge: string, dx: number, dy: number) {
  const handle = screen.getByTestId(`resize-${edge}`);
  fireEvent.pointerDown(handle, { clientX: 0, clientY: 0 });
  fireEvent.pointerMove(handle, { clientX: dx, clientY: dy });
  fireEvent.pointerUp(handle, { clientX: dx, clientY: dy });
}

describe('PictureHandles', () => {
  it('grows the picture from its corner by the distance dragged', () => {
    const onResize = vi.fn();
    render(<PictureHandles size={SIZE} zoom={1} onResize={onResize} />);

    drag('bottom-right', 20, 10);

    expect(onResize).toHaveBeenCalledWith({ width: 500, height: 330 });
  });

  it('grows the picture only the way its edge faces', () => {
    const onResize = vi.fn();
    render(<PictureHandles size={SIZE} zoom={1} onResize={onResize} />);

    drag('right', 20, 10);
    drag('bottom', 20, 10);

    expect(onResize.mock.calls).toEqual([
      [{ width: 500, height: 320 }],
      [{ width: 480, height: 330 }],
    ]);
  });

  it('counts each zoomed pixel dragged as one picture pixel', () => {
    const onResize = vi.fn();
    render(<PictureHandles size={SIZE} zoom={4} onResize={onResize} />);

    drag('bottom-right', 40, 20);

    expect(onResize).toHaveBeenCalledWith({ width: 490, height: 325 });
  });

  it('keeps the picture at least one pixel big', () => {
    const onResize = vi.fn();
    render(<PictureHandles size={SIZE} zoom={1} onResize={onResize} />);

    drag('bottom-right', -1000, -1000);

    expect(onResize).toHaveBeenCalledWith({ width: 1, height: 1 });
  });

  it('leaves the picture alone when a handle is let go where it started', () => {
    const onResize = vi.fn();
    render(<PictureHandles size={SIZE} zoom={1} onResize={onResize} />);

    drag('bottom-right', 0, 0);

    expect(onResize).not.toHaveBeenCalled();
  });
});
