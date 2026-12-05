import { Dialog } from 'radix-ui';

interface BitmapViewProps {
  // the picture as an image url and the view is closed without one
  image?: string;
  onClose: () => void;
}

// xp shows only the picture on the desktop colour until a click or key
export function BitmapView({ image, onClose }: Readonly<BitmapViewProps>) {
  return (
    <Dialog.Root open={image !== undefined}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="bg-desktop fixed inset-0 z-50 flex items-center justify-center outline-none"
          onClick={onClose}
          onKeyDown={onClose}
        >
          <Dialog.Title className="sr-only">View Bitmap</Dialog.Title>
          <img src={image} alt="Your drawing" />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
