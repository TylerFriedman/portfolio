import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BitmapView } from './bitmap-view';

const IMAGE = 'data:image/png;base64,';

describe('BitmapView', () => {
  it('closes on a click', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<BitmapView image={IMAGE} onClose={onClose} />);

    await user.click(screen.getByRole('img', { name: 'Your drawing' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes on any key, not only escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<BitmapView image={IMAGE} onClose={onClose} />);

    await user.keyboard('a');

    expect(onClose).toHaveBeenCalledOnce();
  });
});
