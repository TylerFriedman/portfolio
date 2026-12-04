import clsx from 'clsx';
import type { ReactNode } from 'react';

interface PaintOptionsProps {
  label: string;
  isGrid?: boolean;
  children: ReactNode;
}

interface PaintOptionProps {
  label: string;
  isSelected: boolean;
  onSelect: () => void;
  children: ReactNode;
}

export function PaintOptions({ label, isGrid, children }: Readonly<PaintOptionsProps>) {
  return (
    <fieldset className={clsx('fieldset-reset grid', isGrid && 'grid-cols-3')}>
      <legend className="sr-only">{label}</legend>
      {children}
    </fieldset>
  );
}

export function PaintOption({ label, isSelected, onSelect, children }: Readonly<PaintOptionProps>) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      className="button-reset aria-pressed:bg-highlight flex min-h-3 items-center justify-center py-0.5 aria-pressed:text-white"
      onClick={onSelect}
    >
      {children}
    </button>
  );
}
