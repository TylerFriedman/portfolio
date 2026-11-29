import { create } from 'zustand';
import bliss from '../../../assets/wallpaper.webp';

// stretched fills the screen, tiled repeats the picture and centred shows it once at its own size
export type WallpaperLayout = 'stretched' | 'tiled' | 'centred';

interface WallpaperStore {
  image: string;
  layout: WallpaperLayout;
  actions: {
    setWallpaper: (image: string, layout: WallpaperLayout) => void;
  };
}

export const useWallpaperStore = create<WallpaperStore>()((set) => ({
  image: bliss,
  layout: 'stretched',
  actions: {
    setWallpaper: (image, layout) => set({ image, layout }),
  },
}));

export function useWallpaperActions() {
  return useWallpaperStore((s) => s.actions);
}
