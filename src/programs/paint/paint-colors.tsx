import { PaintColorBox } from '../../organism/paint-color-box/paint-color-box';
import { usePaintActions, usePaintStore } from './store/paint-store';

export function PaintColors() {
  const colors = usePaintStore((s) => s.colors);
  const { pickColor } = usePaintActions();

  return (
    <PaintColorBox
      foreground={colors.foreground}
      background={colors.background}
      onPickColor={pickColor}
    />
  );
}
