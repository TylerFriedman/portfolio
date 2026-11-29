import { Dialog as RadixDialog } from 'radix-ui';
import type { ReactNode } from 'react';

interface DialogProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

// a small xp window that stays in front and has to be closed before going back
export function Dialog({ title, isOpen, onClose, children }: Readonly<DialogProps>) {
  return (
    <RadixDialog.Root open={isOpen} onOpenChange={onClose}>
      <RadixDialog.Portal>
        <RadixDialog.Content
          // radix warns without a description so this tells it there is none on purpose
          aria-describedby={undefined}
          className="window font-xp fixed top-1/2 left-1/2 z-50 -translate-1/2"
          onInteractOutside={(event) => event.preventDefault()}
        >
          <div className="title-bar box-content">
            <RadixDialog.Title asChild>
              <div className="title-bar-text">{title}</div>
            </RadixDialog.Title>
            <div className="title-bar-controls">
              <RadixDialog.Close aria-label="Close" />
            </div>
          </div>
          <div className="window-body">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
