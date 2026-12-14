import { DesktopIcons } from './desktop-icons';
import { DesktopTaskbar } from './desktop-taskbar';
import { DesktopWallpaper } from './desktop-wallpaper';
import { DesktopWindows } from './desktop-windows';
import './desktop.css';

export function Desktop() {
  return (
    <main className="flex h-dvh flex-col">
      <div className="bg-desktop relative flex-1 overflow-hidden">
        <DesktopWallpaper />
        <DesktopIcons />
        <DesktopWindows />
      </div>
      <DesktopTaskbar />
    </main>
  );
}
