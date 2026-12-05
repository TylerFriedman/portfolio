import clsx from 'clsx';
import { useState, type PointerEvent } from 'react';
import type { Size } from '../../utils/pixels';
import { trackDrag } from '../../utils/track-drag';

interface PictureHandlesProps {
  size: Size;
  zoom: number;
  onResize: (size: Size) => void;
}

// xp only grows the picture to the right and down so the top and left handles are only drawn
const DRAWN_HANDLES = [
  { edge: 'top-left', className: '-top-0.75 -left-0.75' },
  { edge: 'top', className: '-top-0.75 left-1/2 -translate-x-1/2' },
  { edge: 'top-right', className: '-top-0.75 left-full' },
  { edge: 'left', className: 'top-1/2 -left-0.75 -translate-y-1/2' },
  { edge: 'bottom-left', className: 'top-full -left-0.75' },
];

const RESIZE_HANDLES = [
  { edge: 'right', x: 1, y: 0, className: 'top-1/2 left-full -translate-y-1/2 cursor-ew-resize' },
  { edge: 'bottom', x: 0, y: 1, className: 'top-full left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { edge: 'bottom-right', x: 1, y: 1, className: 'top-full left-full cursor-nwse-resize' },
] as const;

export function PictureHandles({ size, zoom, onResize }: Readonly<PictureHandlesProps>) {
  const [outline, setOutline] = useState<Size>();

  function handlePointerDown(event: PointerEvent<HTMLElement>, x: number, y: number) {
    // each zoomed pixel the pointer moves is one picture pixel
    const sizeAt = (dx: number, dy: number) => ({
      width: Math.max(1, size.width + x * Math.round(dx / zoom)),
      height: Math.max(1, size.height + y * Math.round(dy / zoom)),
    });
    trackDrag(
      event,
      (dx, dy) => setOutline(sizeAt(dx, dy)),
      (dx, dy) => {
        setOutline(undefined);
        const next = sizeAt(dx, dy);
        // a handle let go where it started is not a change to undo
        if (next.width !== size.width || next.height !== size.height) onResize(next);
      },
    );
  }

  return (
    <>
      {DRAWN_HANDLES.map((handle) => (
        <div
          key={handle.edge}
          className={clsx(
            'border-highlight absolute size-0.75 border-t border-l bg-white',
            handle.className,
          )}
        />
      ))}
      {RESIZE_HANDLES.map((handle) => (
        <div
          key={handle.edge}
          data-testid={`resize-${handle.edge}`}
          // the grab area reaches past the tiny square so a mouse can catch it
          className={clsx(
            'bg-highlight absolute size-0.75 touch-none before:absolute before:-inset-1',
            handle.className,
          )}
          onPointerDown={(event) => handlePointerDown(event, handle.x, handle.y)}
        />
      ))}
      {outline && (
        <div
          className="pointer-events-none absolute top-0 left-0 border border-dotted border-black"
          style={{ width: outline.width * zoom, height: outline.height * zoom }}
        />
      )}
    </>
  );
}
