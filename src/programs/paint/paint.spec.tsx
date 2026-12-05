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

function resizeFromCorner(dx: number, dy: number) {
  const corner = screen.getByTestId('resize-bottom-right');
  fireEvent.pointerDown(corner, { clientX: 0, clientY: 0 });
  fireEvent.pointerMove(corner, { clientX: dx, clientY: dy });
  fireEvent.pointerUp(corner, { clientX: dx, clientY: dy });
}

// the grid is decoration with no role so it is found like the canvases
function grid() {
  return screen.getByRole('region', { name: 'Picture' }).querySelector('svg');
}

// presses each item where it is as jsdom has no layout and moving the pointer would close a submenu
async function choose(user: UserEvent, ...path: string[]) {
  for (const name of path) {
    const item =
      screen.queryByRole('menuitem', { name }) ?? screen.getByRole('menuitemcheckbox', { name });
    await user.pointer({ keys: '[MouseLeft]', target: item });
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

    await choose(user, 'View', 'Tool Box');

    expect(screen.queryByRole('group', { name: 'Tools' })).not.toBeInTheDocument();
  });

  it('makes the picture bigger from its corner with the background colour in the new space', () => {
    render(<Paint />);

    fireEvent.contextMenu(screen.getByRole('button', { name: 'Colour #0000ff' }));
    resizeFromCorner(20, 10);

    const { picture, overlay } = canvases();
    expect([picture.canvas.width, picture.canvas.height]).toEqual([500, 330]);
    expect([overlay.width, overlay.height]).toEqual([500, 330]);
    expect(picture.fillStyle).toBe('#0000ff');
  });

  it('keeps the picture in the top left when it is made bigger', () => {
    render(<Paint />);
    const { picture } = canvases();
    const before = new ImageData(480, 320);
    vi.spyOn(picture, 'getImageData').mockReturnValue(before);
    const putImageData = vi.spyOn(picture, 'putImageData');

    resizeFromCorner(20, 10);

    expect(putImageData).toHaveBeenCalledWith(before, 0, 0);
  });

  it('puts back the old size on undo and the new one on repeat', async () => {
    const user = userEvent.setup();
    render(<Paint />);
    const { picture } = canvases();

    resizeFromCorner(20, 10);
    await choose(user, 'Edit', 'Undo');
    expect([picture.canvas.width, picture.canvas.height]).toEqual([480, 320]);

    await choose(user, 'Edit', 'Repeat');
    expect([picture.canvas.width, picture.canvas.height]).toEqual([500, 330]);
  });

  it('opens at the starting size again after a bigger picture is closed', () => {
    const { unmount } = render(<Paint />);
    resizeFromCorner(20, 10);
    unmount();

    render(<Paint />);

    const { picture } = canvases();
    expect([picture.canvas.width, picture.canvas.height]).toEqual([480, 320]);
  });

  it('zooms to large size from the view menu', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'View', 'Zoom', 'Large Size');
    fireEvent.pointerMove(canvases().overlay, { clientX: 40, clientY: 20 });

    expect(screen.getByText('10,5')).toBeInTheDocument();
  });

  it('turns off the size it is already at, as in xp', async () => {
    const user = userEvent.setup();
    render(<Paint />);
    const size = (name: string) => screen.getByRole('menuitem', { name });

    await choose(user, 'View', 'Zoom');
    expect(size('Normal Size')).toHaveAttribute('aria-disabled', 'true');

    await choose(user, 'Large Size');
    await choose(user, 'View', 'Zoom');
    expect(size('Large Size')).toHaveAttribute('aria-disabled', 'true');
    expect(size('Normal Size')).not.toHaveAttribute('aria-disabled');
  });

  it('shows the grid only from large size up, as in xp', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'View', 'Zoom');
    const showGrid = screen.getByRole('menuitemcheckbox', { name: 'Show Grid' });
    expect(showGrid).toHaveAttribute('aria-disabled', 'true');

    await choose(user, 'Large Size');
    await choose(user, 'View', 'Zoom', 'Show Grid');
    expect(grid()).toBeInTheDocument();

    await choose(user, 'View', 'Zoom', 'Normal Size');
    expect(grid()).not.toBeInTheDocument();
  });

  it('zooms to the size picked in the custom zoom dialog', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'View', 'Zoom', 'Custom...');
    await user.click(screen.getByRole('radio', { name: '800%' }));
    await user.click(screen.getByRole('button', { name: 'OK' }));
    fireEvent.pointerMove(canvases().overlay, { clientX: 80, clientY: 40 });

    expect(screen.queryByRole('dialog', { name: 'Custom Zoom' })).not.toBeInTheDocument();
    expect(screen.getByText('10,5')).toBeInTheDocument();
  });

  it('shows the picture on its own with view bitmap', async () => {
    const user = userEvent.setup();
    render(<Paint />);

    await choose(user, 'View', 'View Bitmap');

    const drawing = screen.getByRole('img', { name: 'Your drawing' });
    expect(drawing).toHaveAttribute('src', expect.stringMatching(/^data:image\/png/));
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
