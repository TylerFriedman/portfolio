import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DesktopIcons } from './desktop-icons';
import { useIconStore } from './store/icon-store';
import { useWindowStore } from './store/window-store';

const openIds = () => useWindowStore.getState().windows.map((w) => w.id);
const icon = (name: string) => screen.getByRole('button', { name });
const selectedNames = () =>
  screen.queryAllByRole('button', { pressed: true }).map((button) => button.textContent);

// jsdom has no layout, so the desktop is given a 600x390 size
function renderIcons() {
  render(<DesktopIcons />);
  const desktop = screen.getByRole('list', { name: 'Desktop' });
  vi.spyOn(desktop, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 600,
    height: 390,
  } as DOMRect);
  return desktop;
}

describe('DesktopIcons', () => {
  beforeEach(() => {
    useWindowStore.setState(useWindowStore.getInitialState(), true);
    useIconStore.setState(useIconStore.getInitialState(), true);
  });

  it('drags an icon to a new spot on the grid', () => {
    renderIcons();

    fireEvent.pointerDown(icon('Notepad'), { button: 0, clientX: 20, clientY: 20 });
    fireEvent.pointerMove(icon('Notepad'), { clientX: 20 + 92 * 2, clientY: 20 + 84 * 5 });
    fireEvent.pointerUp(icon('Notepad'), { clientX: 20 + 92 * 2, clientY: 20 + 84 * 5 });

    expect(useIconStore.getState().cells.notepad).toEqual({ col: 2, row: 5 });
  });

  it('narrows a selection down to the icon that is clicked', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{Control>}a{/Control}');
    await user.click(icon('Resume'));
    await user.keyboard('{Enter}');

    expect(openIds()).toEqual(['resume']);
  });

  it('opens what a drag rectangle selects with enter', async () => {
    const user = userEvent.setup();
    const desktop = renderIcons();

    await user.pointer([
      { keys: '[MouseLeft>]', target: desktop, coords: { clientX: 200, clientY: 10 } },
      { target: desktop, coords: { clientX: 50, clientY: 150 } },
      { keys: '[/MouseLeft]', target: desktop },
    ]);
    await user.keyboard('{Enter}');

    expect(openIds()).toEqual(['notepad', 'resume']);
  });

  it('keeps the drag rectangle inside the desktop so it never covers the taskbar', () => {
    const desktop = renderIcons();

    fireEvent.pointerDown(desktop, { button: 0, clientX: 400, clientY: 300 });
    fireEvent.pointerMove(desktop, { clientX: 250, clientY: 450 });

    expect(screen.getByTestId('marquee')).toHaveStyle({ top: '300px', height: '90px' });
  });

  it('adds to the selection with ctrl+click', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{Control>}');
    await user.click(icon('Contact'));
    await user.keyboard('{/Control}{Enter}');

    expect(openIds()).toEqual(['notepad', 'contact']);
  });

  it('selects every icon with ctrl+a', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{Control>}a{/Control}{Enter}');

    expect(openIds()).toEqual(['notepad', 'resume', 'projects', 'contact', 'paint']);
  });

  it('opens only the icon that is double-clicked', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.dblClick(icon('Projects'));

    expect(openIds()).toEqual(['projects']);
  });

  it('opens an icon with a single tap of a finger and never drags it', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.pointer([
      { keys: '[TouchA>]', target: icon('Projects'), coords: { clientX: 20, clientY: 20 } },
      { pointerName: 'TouchA', target: icon('Projects'), coords: { clientX: 23, clientY: 21 } },
      { keys: '[/TouchA]', target: icon('Projects') },
    ]);

    expect(openIds()).toEqual(['projects']);
    expect(useIconStore.getState().cells).toEqual(useIconStore.getInitialState().cells);
  });

  it('is a single tab stop', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.tab();
    expect(icon('Notepad')).toHaveFocus();

    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('moves the selection and focus with the arrow keys', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');

    expect(selectedNames()).toEqual(['Resume']);
    expect(icon('Resume')).toHaveFocus();
  });

  it('stays put when there is no icon in the arrow direction', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{ArrowUp}{ArrowLeft}');

    expect(selectedNames()).toEqual(['Notepad']);
    expect(icon('Notepad')).toHaveFocus();
  });

  it('picks icons one by one with ctrl+arrow and space', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{Control>}{ArrowDown}{ArrowDown}[Space]{/Control}');

    expect(selectedNames()).toEqual(['Notepad', 'Projects']);
    expect(icon('Projects')).toHaveFocus();
  });

  it('extends the selection with shift+arrow', async () => {
    const user = userEvent.setup();
    renderIcons();

    await user.click(icon('Notepad'));
    await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}');

    expect(selectedNames()).toEqual(['Notepad', 'Resume', 'Projects']);
  });
});
