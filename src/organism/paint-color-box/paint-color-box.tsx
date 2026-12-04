export type ColorSlot = 'foreground' | 'background';

interface PaintColorBoxProps {
  foreground: string;
  background: string;
  onPickColor?: (color: string, slot: ColorSlot) => void;
}

// xp paint's 28 starting colours with the top row first
const PALETTE = [
  '#000000',
  '#808080',
  '#800000',
  '#808000',
  '#008000',
  '#008080',
  '#000080',
  '#800080',
  '#808040',
  '#004040',
  '#0080ff',
  '#004080',
  '#8000ff',
  '#804000',
  '#ffffff',
  '#c0c0c0',
  '#ff0000',
  '#ffff00',
  '#00ff00',
  '#00ffff',
  '#0000ff',
  '#ff00ff',
  '#ffff80',
  '#00ff80',
  '#80ffff',
  '#8080ff',
  '#ff0080',
  '#ff8040',
];

// a left click picks the foreground colour and a right click the background like in xp
export function PaintColorBox({
  foreground,
  background,
  onPickColor,
}: Readonly<PaintColorBoxProps>) {
  return (
    <div className="flex shrink-0 gap-1 p-0.75">
      <div aria-hidden className="border-sunken relative size-8 shrink-0 self-end bg-white">
        <span
          className="absolute right-1 bottom-1 size-3.5 border border-black/50"
          style={{ backgroundColor: background }}
        />
        <span
          className="absolute top-1 left-1 size-3.5 border border-white"
          style={{ backgroundColor: foreground }}
        />
      </div>
      <div className="grid grid-cols-14 gap-px">
        {PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Colour ${color}`}
            className="button-reset border-sunken size-4"
            style={{ backgroundColor: color }}
            onClick={() => onPickColor?.(color, 'foreground')}
            onContextMenu={(event) => {
              event.preventDefault();
              onPickColor?.(color, 'background');
            }}
          />
        ))}
      </div>
    </div>
  );
}
