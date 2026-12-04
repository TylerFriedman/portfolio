import { PaintStatusBar } from '../../organism/paint-status-bar/paint-status-bar';
import { usePaintStore } from './store/paint-store';

// on its own so only the status bar redraws as the pointer moves
export function PaintStatus() {
  const cursor = usePaintStore((s) => s.cursor);

  return <PaintStatusBar cursor={cursor} />;
}
