import { useId, type SubmitEvent } from 'react';
import { Dialog } from '../dialog/dialog';

interface CustomZoomDialogProps {
  zoom: number;
  isOpen: boolean;
  onZoom: (zoom: number) => void;
  onClose: () => void;
}

export function CustomZoomDialog({
  zoom,
  isOpen,
  onZoom,
  onClose,
}: Readonly<CustomZoomDialogProps>) {
  const id = useId();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onZoom(Number(new FormData(event.currentTarget).get('zoom')));
    onClose();
  }

  return (
    <Dialog title="Custom Zoom" isOpen={isOpen} onClose={onClose}>
      <form className="flex gap-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <p>Current zoom: {zoom * 100}%</p>
          {/* xp fills each column of two before starting the next */}
          <fieldset className="grid grid-flow-col grid-rows-2 gap-x-4 gap-y-2">
            <legend>Zoom to</legend>
            {[1, 2, 4, 6, 8].map((level) => (
              <div key={level} className="field-row">
                <input
                  id={`${id}-${level}`}
                  type="radio"
                  name="zoom"
                  value={level}
                  defaultChecked={level === zoom}
                />
                <label htmlFor={`${id}-${level}`}>{level * 100}%</label>
              </div>
            ))}
          </fieldset>
        </div>
        <div className="flex flex-col gap-1.5">
          <button type="submit">OK</button>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
