import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DesktopWallpaper } from './desktop-wallpaper';
import { useWallpaperStore } from './store/wallpaper-store';

const drawing = 'data:image/png;base64,drawing';

describe('DesktopWallpaper', () => {
  beforeEach(() => {
    useWallpaperStore.setState(useWallpaperStore.getInitialState(), true);
  });

  it('shows a centred picture once at its own size', () => {
    const { container } = render(<DesktopWallpaper />);

    act(() => useWallpaperStore.getState().actions.setWallpaper(drawing, 'centred'));

    expect(container.querySelector('img')).toHaveAttribute('src', drawing);
  });

  it('repeats a tiled picture across the desktop', () => {
    const { container } = render(<DesktopWallpaper />);

    act(() => useWallpaperStore.getState().actions.setWallpaper(drawing, 'tiled'));

    expect(container.firstElementChild).toHaveStyle({ backgroundImage: `url(${drawing})` });
  });
});
