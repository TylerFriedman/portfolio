import type { ReactNode } from 'react';
import airbrushIcon from '../../assets/paint/airbrush.png';
import brushIcon from '../../assets/paint/brush.png';
import curveIcon from '../../assets/paint/curve.png';
import ellipseIcon from '../../assets/paint/ellipse.png';
import eraserIcon from '../../assets/paint/eraser.png';
import fillIcon from '../../assets/paint/fill.png';
import freeFormSelectIcon from '../../assets/paint/free-form-select.png';
import lineIcon from '../../assets/paint/line.png';
import magnifierIcon from '../../assets/paint/magnifier.png';
import pencilIcon from '../../assets/paint/pencil.png';
import pickColorIcon from '../../assets/paint/pick-color.png';
import polygonIcon from '../../assets/paint/polygon.png';
import rectangleIcon from '../../assets/paint/rectangle.png';
import roundedRectangleIcon from '../../assets/paint/rounded-rectangle.png';
import selectIcon from '../../assets/paint/select.png';
import textIcon from '../../assets/paint/text.png';

const TOOLS = [
  { id: 'free-form-select', name: 'Free-Form Select', icon: freeFormSelectIcon },
  { id: 'select', name: 'Select', icon: selectIcon },
  { id: 'eraser', name: 'Eraser', icon: eraserIcon },
  { id: 'fill', name: 'Fill With Color', icon: fillIcon },
  { id: 'pick-color', name: 'Pick Color', icon: pickColorIcon },
  { id: 'magnifier', name: 'Magnifier', icon: magnifierIcon },
  { id: 'pencil', name: 'Pencil', icon: pencilIcon },
  { id: 'brush', name: 'Brush', icon: brushIcon },
  { id: 'airbrush', name: 'Airbrush', icon: airbrushIcon },
  { id: 'text', name: 'Text', icon: textIcon },
  { id: 'line', name: 'Line', icon: lineIcon },
  { id: 'curve', name: 'Curve', icon: curveIcon },
  { id: 'rectangle', name: 'Rectangle', icon: rectangleIcon },
  { id: 'polygon', name: 'Polygon', icon: polygonIcon },
  { id: 'ellipse', name: 'Ellipse', icon: ellipseIcon },
  { id: 'rounded-rectangle', name: 'Rounded Rectangle', icon: roundedRectangleIcon },
] as const;

export type PaintToolId = (typeof TOOLS)[number]['id'];

interface PaintToolboxProps {
  selectedTool: PaintToolId;
  isToolEnabled?: (tool: PaintToolId) => boolean;
  onSelectTool?: (tool: PaintToolId) => void;
  children?: ReactNode;
}

export function PaintToolbox({
  selectedTool,
  isToolEnabled = () => true,
  onSelectTool,
  children,
}: Readonly<PaintToolboxProps>) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2 p-0.75">
      <fieldset className="fieldset-reset grid grid-cols-2">
        <legend className="sr-only">Tools</legend>
        {TOOLS.map(({ id, name, icon }) => (
          <button
            key={id}
            type="button"
            title={name}
            aria-pressed={id === selectedTool}
            disabled={!isToolEnabled(id)}
            className="button-reset aria-pressed:border-sunken not-aria-pressed:enabled:hover:border-raised flex size-6.25 items-center justify-center border border-transparent disabled:opacity-40 aria-pressed:bg-white"
            onClick={() => onSelectTool?.(id)}
          >
            <img src={icon} alt="" className="size-4" />
          </button>
        ))}
      </fieldset>
      <div className="border-sunken flex h-16.5 w-10.5 flex-col justify-center">{children}</div>
    </div>
  );
}
