import type { Point } from '../../utils/pixels';

export function PaintStatusBar({ cursor }: Readonly<{ cursor?: Point }>) {
  return (
    <div className="status-bar">
      <p className="status-bar-field min-w-0 truncate">
        For Help, click Help Topics on the Help Menu.
      </p>
      <p className="status-bar-field w-20 flex-none">{cursor && `${cursor.x},${cursor.y}`}</p>
    </div>
  );
}
