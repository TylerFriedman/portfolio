import clsx from 'clsx';
import type { ReactNode } from 'react';

const LAYOUTS = {
  column: 'grid',
  grid: 'grid grid-cols-3',
  wrap: 'flex flex-wrap justify-center',
};

interface PaintOptionsProps<T> {
  label: string;
  layout?: keyof typeof LAYOUTS;
  options: T[];
  value: T;
  getLabel?: (option: T) => string;
  onChange: (value: T) => void;
  children?: (option: T) => ReactNode;
}

// an option shows its label unless children draw a picture for it
export function PaintOptions<T>({
  label,
  layout = 'column',
  options,
  value,
  getLabel = String,
  onChange,
  children,
}: Readonly<PaintOptionsProps<T>>) {
  return (
    <fieldset className={clsx('fieldset-reset', LAYOUTS[layout])}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const name = getLabel(option);
        return (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={name === getLabel(value)}
            className="button-reset aria-pressed:bg-highlight flex min-h-3 items-center justify-center py-0.5 leading-none aria-pressed:text-white"
            onClick={() => onChange(option)}
          >
            {children ? children(option) : name}
          </button>
        );
      })}
    </fieldset>
  );
}
