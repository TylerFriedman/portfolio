import { fireEvent, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWallpaperStore } from '../../app/desktop/store/wallpaper-store';
import { Paint } from './paint';

// the picture is the bottom canvas and strokes are drawn on the one laid over it
function canvases() {
  const [picture, overlay] = screen
    .getByRole('region', { name: 'Picture' })
    .querySelectorAll('canvas');
  return { picture: picture.getContext('2d') as CanvasRenderingContext2D, overlay };
}

function drawStroke() {
  const { overlay } = canvases();
  fireEvent.pointerDown(overlay, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(overlay, { clientX: 20, clientY: 15 });
  fireEvent.pointerUp(overlay);
}

// presses each item where it is as jsdom has no layout and moving the pointer would close a submenu
async function choose(user: UserEvent, ...path: string[]) {
  for (const name of path) {
    await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('menuitem', { name }) });
  }
}

describe('Paint', () => {
  beforeEach(() => {
    useWallpaperStore.setState(useWallpaperStore.getInitialState(), true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the options of the selected tool', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await user.click(screen.getByRole('button', { name: 'Brush' }));

    expect(screen.getByRole('button', { name: 'Brush' })).toBePressed();
    expect(screen.getByRole('group', { name: 'Brush shape' })).toBeInTheDocument();
  });

  it('keeps the tools that are still to come turned off', () => {
    render(<Paint />);

    expect(screen.getByRole('button', { name: 'Text' })).toBeDisabled();
  });

  it('draws in the colour picked with a left click', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await user.click(screen.getByRole('button', { name: 'Colour #ff0000' }));
    drawStroke();

    expect(canvases().picture.fillStyle).toBe('#ff0000');
  });

  it('erases with the colour picked with a right click', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    fireEvent.contextMenu(screen.getByRole('button', { name: 'Colour #0000ff' }));
    await user.click(screen.getByRole('button', { name: 'Eraser' }));
    drawStroke();

    expect(canvases().picture.fillStyle).toBe('#0000ff');
  });

  it('puts back the picture from before the last change on undo', async () => {
    const user = userEvent.setup();
    render(<Paint />);
    const { picture } = canvases();
    const before = new ImageData(1, 1);
    vi.spyOn(picture, 'getImageData').mockReturnValueOnce(before);
    const putImageData = vi.spyOn(picture, 'putImageData');

    drawStroke();
    await choose(user, 'Edit', 'Undo');

    expect(putImageData).toHaveBeenCalledWith(before, 0, 0);
  });

  it('forgets what could be repeated once a new change is made', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    drawStroke();
    await choose(user, 'Edit', 'Undo');
    drawStroke();

    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    const repeat = screen.getByRole('menuitem', { name: 'Repeat' });
    expect(repeat).toHaveAttribute('aria-disabled', 'true');
  });

  it('undoes no more than the last three changes, as in xp', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    for (let stroke = 0; stroke < 4; stroke++) drawStroke();
    for (let undo = 0; undo < 3; undo++) await choose(user, 'Edit', 'Undo');

    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('menuitem', { name: 'Undo' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Repeat' })).not.toHaveAttribute('aria-disabled');
  });

  it('hides the tool box from the view menu', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'View');
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Tool Box' }));

    expect(screen.queryByRole('group', { name: 'Tools' })).not.toBeInTheDocument();
  });

  it('zooms in with the magnifier and hands back to the tool used before it', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await user.click(screen.getByRole('button', { name: 'Magnifier' }));
    fireEvent.pointerDown(canvases().overlay, { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(canvases().overlay, { clientX: 40, clientY: 20 });

    expect(screen.getByRole('button', { name: 'Pencil' })).toBePressed();
    expect(screen.getByText('10,5')).toBeInTheDocument();
  });

  it('sets the picture as the desktop background', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'File', 'Set As Background (Centered)');

    expect(useWallpaperStore.getState()).toMatchObject({
      image: expect.stringMatching(/^data:image\/png/),
      layout: 'centred',
    });
  });

  it('saves the picture as untitled.png', async () => {
    const user = userEvent.setup();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();
    render(<Paint />);

    await choose(user, 'File', 'Save');

    const [link] = click.mock.contexts;
    expect(link).toHaveAttribute('href', expect.stringMatching(/^data:image\/png/));
    expect(link).toHaveAttribute('download', 'untitled.png');
  });
});
