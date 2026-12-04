import clsx from 'clsx';
import airbrushLargeIcon from '../../assets/paint/airbrush-large.png';
import airbrushMediumIcon from '../../assets/paint/airbrush-medium.png';
import airbrushSmallIcon from '../../assets/paint/airbrush-small.png';
import { PaintOptions } from '../../organism/paint-options/paint-options';
import type { PaintToolId } from '../../organism/paint-toolbox/paint-toolbox';
import { PixelIcon } from '../../organism/pixel-icon/pixel-icon';
import { brush, rectangle } from '../../utils/pixels';
import type { FillStyle, ToolOptions } from './tools';

interface PaintToolOptionsProps {
  tool: PaintToolId;
  options: ToolOptions;
  zoom: number;
  onChange: (change: Partial<ToolOptions>) => void;
  onZoom: (zoom: number) => void;
}

// xp's round brushes are a little smaller than its square and slanted ones
const BRUSHES = (['circle', 'square', 'slash', 'backslash'] as const).flatMap((shape) =>
  (shape === 'circle' ? [7, 4, 1] : [8, 5, 2]).map((size) => ({ shape, size })),
);

const SPRAY_ICONS: Record<number, string> = {
  9: airbrushSmallIcon,
  16: airbrushMediumIcon,
  24: airbrushLargeIcon,
};

export function PaintToolOptions({
  tool,
  options,
  zoom,
  onChange,
  onZoom,
}: Readonly<PaintToolOptionsProps>) {
  switch (tool) {
    case 'eraser':
      return (
        <PaintOptions
          label="Eraser size"
          options={[4, 6, 8, 10]}
          value={options.eraserSize}
          onChange={(eraserSize) => onChange({ eraserSize })}
        >
          {(size) => <PixelIcon spans={brush('square', size)} />}
        </PaintOptions>
      );
    case 'magnifier':
      return (
        <PaintOptions
          label="Magnification"
          options={[1, 2, 6, 8]}
          value={zoom}
          getLabel={(level) => `${level}x`}
          onChange={onZoom}
        />
      );
    case 'brush':
      return (
        <PaintOptions
          label="Brush shape"
          layout="grid"
          options={BRUSHES}
          value={options.brush}
          getLabel={({ shape, size }) => `${shape} ${size}`}
          onChange={(tip) => onChange({ brush: tip })}
        >
          {({ shape, size }) => <PixelIcon spans={brush(shape, size)} />}
        </PaintOptions>
      );
    case 'airbrush':
      return (
        <PaintOptions
          label="Spray size"
          layout="wrap"
          options={[9, 16, 24]}
          value={options.airbrushSize}
          onChange={(airbrushSize) => onChange({ airbrushSize })}
        >
          {(size) => <img src={SPRAY_ICONS[size]} alt="" />}
        </PaintOptions>
      );
    case 'line':
      return (
        <PaintOptions
          label="Line width"
          options={[1, 2, 3, 4, 5]}
          value={options.lineWidth}
          onChange={(lineWidth) => onChange({ lineWidth })}
        >
          {(width) => <PixelIcon spans={rectangle({ x: 0, y: 0, width: 28, height: width })} />}
        </PaintOptions>
      );
    case 'rectangle':
    case 'ellipse':
    case 'rounded-rectangle':
      return (
        <PaintOptions<FillStyle>
          label="Fill style"
          options={['outline', 'outline-fill', 'fill']}
          value={options.fillStyle}
          onChange={(fillStyle) => onChange({ fillStyle })}
        >
          {(style) => (
            <span
              className={clsx(
                'block h-3 w-7',
                style !== 'fill' && 'border border-current',
                style !== 'outline' && 'bg-paint-workspace',
              )}
            />
          )}
        </PaintOptions>
      );
    default:
      return null;
  }
}
