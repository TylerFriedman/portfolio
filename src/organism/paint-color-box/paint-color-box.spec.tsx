import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PaintColorBox } from './paint-color-box';

describe('PaintColorBox', () => {
  it('picks the foreground with a left click and the background with a right click', async () => {
    const user = userEvent.setup();
    const onPickColor = vi.fn();
    render(<PaintColorBox foreground="#000000" background="#ffffff" onPickColor={onPickColor} />);

    await user.click(screen.getByRole('button', { name: 'Colour #ff0000' }));
    await user.pointer({
      keys: '[MouseRight]',
      target: screen.getByRole('button', { name: 'Colour #0000ff' }),
    });

    expect(onPickColor.mock.calls).toEqual([
      ['#ff0000', 'foreground'],
      ['#0000ff', 'background'],
    ]);
  });
});
