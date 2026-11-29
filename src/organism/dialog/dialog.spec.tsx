import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './dialog';

describe('Dialog', () => {
  it('closes from its close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Dialog title="Custom Zoom" isOpen onClose={onClose}>
        Zoom to
      </Dialog>,
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('stays open when the page behind it is clicked, as in xp', async () => {
    const onClose = vi.fn();
    render(
      <Dialog title="Custom Zoom" isOpen onClose={onClose}>
        Zoom to
      </Dialog>,
    );

    // radix only listens for clicks outside a moment after the dialog opens
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    fireEvent.pointerDown(document.body);
    fireEvent.click(document.body);

    expect(onClose).not.toHaveBeenCalled();
  });
});
