import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PaintToolbox } from './paint-toolbox';

describe('PaintToolbox', () => {
  it('shows the chosen tool pressed in and picks the one clicked', async () => {
    const user = userEvent.setup();
    const onSelectTool = vi.fn();
    render(<PaintToolbox selectedTool="pencil" onSelectTool={onSelectTool} />);

    await user.click(screen.getByRole('button', { name: 'Brush' }));

    expect(screen.getByRole('button', { name: 'Pencil' })).toBePressed();
    expect(onSelectTool).toHaveBeenCalledWith('brush');
  });

  it('greys out a tool that is turned off', () => {
    render(<PaintToolbox selectedTool="pencil" isToolEnabled={(tool) => tool !== 'text'} />);

    expect(screen.getByRole('button', { name: 'Text' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Line' })).toBeEnabled();
  });
});
