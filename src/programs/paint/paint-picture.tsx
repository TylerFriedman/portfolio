import { useRef, type PointerEvent } from 'react';
import { PictureHandles } from '../../organism/picture-handles/picture-handles';
import { PixelGrid } from '../../organism/pixel-grid/pixel-grid';
import type { Point } from '../../utils/pixels';
import { LARGE_SIZE, usePaintActions, usePaintStore } from './store/paint-store';
import type { Stroke } from './tools';

// a screen point is scaled down by the zoom to the picture pixel under it
function pointOn(
  canvas: HTMLCanvasElement,
  { clientX, clientY }: Pick<MouseEvent, 'clientX' | 'clientY'>,
  zoom: number,
): Point {
  const { left, top } = canvas.getBoundingClientRect();
  return { x: Math.floor((clientX - left) / zoom), y: Math.floor((clientY - top) / zoom) };
}

export function PaintPicture() {
  const strokeRef = useRef<Stroke>(undefined);
  const size = usePaintStore((s) => s.size);
  const zoom = usePaintStore((s) => s.zoom);
  const grid = usePaintStore((s) => s.view.grid);
  const { attachPicture, attachWorkspace, startStroke, setCursor, resize } = usePaintActions();

  // strokes are drawn on the canvas laid over the picture so a dragged shape can be shown first
  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    const preview = event.currentTarget.getContext('2d');
    if (!preview) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const slot = event.button === 2 ? 'background' : 'foreground';
    strokeRef.current = startStroke(pointOn(event.currentTarget, event, zoom), slot, preview);
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    setCursor(pointOn(canvas, event, zoom));
    // a fast pointer sends several moves in one event and each is a point on the stroke
    const moves = event.nativeEvent.getCoalescedEvents?.() ?? [event.nativeEvent];
    for (const move of moves) strokeRef.current?.move?.(pointOn(canvas, move, zoom));
  }

  function endStroke() {
    strokeRef.current?.end?.();
    strokeRef.current = undefined;
  }

  return (
    <section
      ref={attachWorkspace}
      aria-label="Picture"
      className="bg-paint-workspace border-sunken min-w-0 flex-1 overflow-auto p-0.75"
    >
      <div className="relative w-fit">
        {/* the picture keeps its real pixels and is only drawn bigger when zoomed */}
        <canvas
          ref={attachPicture}
          {...size}
          className="rendering-pixelated block"
          style={{ width: size.width * zoom }}
        />
        {grid && zoom >= LARGE_SIZE && <PixelGrid zoom={zoom} />}
        <canvas
          {...size}
          className="rendering-pixelated absolute inset-0 size-full cursor-crosshair touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={() => setCursor()}
          onContextMenu={(event) => event.preventDefault()}
        />
        <PictureHandles size={size} zoom={zoom} onResize={resize} />
      </div>
    </section>
  );
}
