import type { Span } from '../../utils/pixels';

// draws spans pixel for pixel so a tick or a brush tip looks exactly as xp drew it
export function PixelIcon({ spans }: Readonly<{ spans: Span[] }>) {
  const left = Math.min(...spans.map((span) => span.x));
  const top = Math.min(...spans.map((span) => span.y));
  const width = Math.max(...spans.map((span) => span.x + span.width)) - left;
  const height = Math.max(...spans.map((span) => span.y)) + 1 - top;

  return (
    <svg
      aria-hidden
      viewBox={`${left} ${top} ${width} ${height}`}
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className="fill-current"
    >
      <path d={spans.map(({ x, y, width }) => `M${x} ${y}h${width}v1h${-width}z`).join('')} />
    </svg>
  );
}
