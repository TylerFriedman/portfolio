import { PaintColors } from './paint-colors';
import { PaintMenuBar } from './paint-menu-bar';
import { PaintPicture } from './paint-picture';
import { PaintStatus } from './paint-status';
import { PaintTools } from './paint-tools';
import { usePaintStore } from './store/paint-store';

export function Paint() {
  const view = usePaintStore((s) => s.view);

  return (
    <div className="font-xp text-xp flex min-h-0 flex-1 flex-col">
      <PaintMenuBar />
      <div className="flex min-h-0 flex-1">
        {view.toolBox && <PaintTools />}
        <PaintPicture />
      </div>
      {view.colorBox && <PaintColors />}
      {view.statusBar && <PaintStatus />}
    </div>
  );
}
