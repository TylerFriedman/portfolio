import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropDownItem, DropDownMenu, DropDownMenuBar, DropDownSubMenu } from './drop-down-menu-bar';

describe('DropDownMenuBar', () => {
  it('opens a menu and runs the chosen item', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <DropDownMenuBar>
        <DropDownMenu title="File">
          <DropDownItem onSelect={onSave}>Save</DropDownItem>
        </DropDownMenu>
      </DropDownMenuBar>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    await user.click(screen.getByRole('menuitem', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledOnce();
  });

  it('does not run an item that is turned off', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(
      <DropDownMenuBar>
        <DropDownMenu title="Edit">
          <DropDownItem isDisabled onSelect={onUndo}>
            Undo
          </DropDownItem>
        </DropDownMenu>
      </DropDownMenuBar>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await user.click(screen.getByRole('menuitem', { name: 'Undo' }));

    expect(onUndo).not.toHaveBeenCalled();
  });

  it('ticks an item whose setting is on', async () => {
    const user = userEvent.setup();
    render(
      <DropDownMenuBar>
        <DropDownMenu title="View">
          <DropDownItem isChecked>Status Bar</DropDownItem>
        </DropDownMenu>
      </DropDownMenuBar>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'View' }));

    expect(screen.getByRole('menuitemcheckbox', { name: 'Status Bar' })).toBeChecked();
  });

  it('runs an item from a submenu', async () => {
    const user = userEvent.setup();
    const onZoom = vi.fn();
    render(
      <DropDownMenuBar>
        <DropDownMenu title="View">
          <DropDownSubMenu title="Zoom">
            <DropDownItem onSelect={onZoom}>Large Size</DropDownItem>
          </DropDownSubMenu>
        </DropDownMenu>
      </DropDownMenuBar>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'View' }));
    await user.click(screen.getByRole('menuitem', { name: 'Zoom' }));
    // pressed where it is as jsdom has no layout and moving the pointer would close the submenu
    await user.pointer({
      keys: '[MouseLeft]',
      target: screen.getByRole('menuitem', { name: 'Large Size' }),
    });

    expect(onZoom).toHaveBeenCalledOnce();
  });

  it('shows a menu with nothing in it as a label that does not open', () => {
    render(
      <DropDownMenuBar>
        <DropDownMenu title="Help" />
      </DropDownMenuBar>,
    );

    expect(screen.getByText('Help')).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Help' })).not.toBeInTheDocument();
  });
});
