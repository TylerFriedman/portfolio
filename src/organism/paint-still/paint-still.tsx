import paintIcon from '../../assets/icons/paint.webp';
import { MenuBar } from '../menu-bar/menu-bar';
import { PaintColorBox } from '../paint-color-box/paint-color-box';
import { PaintStatusBar } from '../paint-status-bar/paint-status-bar';
import { PaintToolbox } from '../paint-toolbox/paint-toolbox';

interface PaintStillProps {
  name: string;
  image: string;
  alt: string;
}

// a still of paint so its chrome is for looks only
export function PaintStill({ name, image, alt }: Readonly<PaintStillProps>) {
  return (
    <div className="window font-xp w-full max-w-max">
      <div inert className="title-bar brightness-125 saturate-50">
        <div className="title-bar-text flex min-w-0 items-center gap-1">
          <img src={paintIcon} alt="" className="size-4" />
          <span className="truncate">{name} - Paint</span>
        </div>
        <div className="title-bar-controls">
          <button type="button" aria-label="Minimize" />
          <button type="button" aria-label="Maximize" />
          <button type="button" aria-label="Close" />
        </div>
      </div>
      <div className="mx-0.75">
        <MenuBar menus={['File', 'Edit', 'View', 'Image', 'Colors', 'Help']} />
        <div className="flex">
          <div inert>
            <PaintToolbox selectedTool="pencil" />
          </div>
          <div className="bg-paint-workspace border-sunken min-w-0 flex-1 p-0.75">
            <img src={image} alt={alt} className="block w-full" />
          </div>
        </div>
        <div inert className="overflow-hidden">
          <PaintColorBox foreground="#000000" background="#ffffff" />
        </div>
      </div>
      <div inert>
        <PaintStatusBar />
      </div>
    </div>
  );
}
