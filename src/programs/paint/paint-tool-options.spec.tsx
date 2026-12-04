import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PaintToolOptions } from './paint-tool-options';
import { DEFAULT_OPTIONS } from './tools';

describe('PaintToolOptions', () => {
  it('shows the chosen brush pressed in and picks the one clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <PaintToolOptions
        tool="brush"
        options={DEFAULT_OPTIONS}
        zoom={1}
        onChange={onChange}
        onZoom={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'square 8' }));

    expect(screen.getByRole('button', { name: 'circle 4' })).toBePressed();
    expect(onChange).toHaveBeenCalledWith({ brush: { shape: 'square', size: 8 } });
  });

  it('zooms to the magnification picked', async () => {
    const user = userEvent.setup();
    const onZoom = vi.fn();
    render(
      <PaintToolOptions
        tool="magnifier"
        options={DEFAULT_OPTIONS}
        zoom={1}
        onChange={vi.fn()}
        onZoom={onZoom}
      />,
    );

    await user.click(screen.getByRole('button', { name: '6x' }));

    expect(screen.getByRole('button', { name: '1x' })).toBePressed();
    expect(onZoom).toHaveBeenCalledWith(6);
  });
});
