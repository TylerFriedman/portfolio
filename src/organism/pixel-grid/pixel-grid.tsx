import { useId } from 'react';

// xp draws a dark grey line along the top and left of every pixel with every other dot light grey
export function PixelGrid({ zoom }: Readonly<{ zoom: number }>) {
  const id = useId();
  const edges = `M0 .5H${zoom}M.5 0V${zoom}`;

  return (
    <svg aria-hidden shapeRendering="crispEdges" className="absolute inset-0 size-full">
      <pattern id={id} width={zoom} height={zoom} patternUnits="userSpaceOnUse">
        <path d={edges} className="stroke-paint-workspace" />
        <path d={edges} strokeDasharray={1} strokeDashoffset={1} className="stroke-white/50" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
