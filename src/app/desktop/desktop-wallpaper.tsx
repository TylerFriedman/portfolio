import clsx from 'clsx';
import { useWallpaperStore } from './store/wallpaper-store';

export function DesktopWallpaper() {
  const image = useWallpaperStore((s) => s.image);
  const layout = useWallpaperStore((s) => s.layout);

  if (layout === 'tiled') {
    return <div className="absolute inset-0" style={{ backgroundImage: `url(${image})` }} />;
  }
  return (
    <img
      src={image}
      alt=""
      fetchPriority="high"
      className={clsx(
        'absolute inset-0 size-full',
        layout === 'stretched' ? 'object-cover' : 'object-none',
      )}
    />
  );
}
