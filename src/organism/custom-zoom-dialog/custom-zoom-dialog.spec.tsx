import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CustomZoomDialog } from './custom-zoom-dialog';

describe('CustomZoomDialog', () => {
  it('starts on the current zoom', () => {
    render(<CustomZoomDialog zoom={6} isOpen onZoom={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByText('Current zoom: 600%')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '600%' })).toBeChecked();
  });

  it('closes without zooming when cancelled', async () => {
    const user = userEvent.setup();
    const onZoom = vi.fn();
    const onClose = vi.fn();
    render(<CustomZoomDialog zoom={1} isOpen onZoom={onZoom} onClose={onClose} />);

    await user.click(screen.getByRole('radio', { name: '800%' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onZoom).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
