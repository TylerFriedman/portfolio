import { useState } from 'react';
import { BitmapView } from '../../organism/bitmap-view/bitmap-view';
import { CustomZoomDialog } from '../../organism/custom-zoom-dialog/custom-zoom-dialog';
import {
  DropDownItem,
  DropDownMenu,
  DropDownMenuBar,
  DropDownSeparator,
  DropDownSubMenu,
} from '../../organism/drop-down-menu-bar/drop-down-menu-bar';
import { LARGE_SIZE, usePaintActions, usePaintStore } from './store/paint-store';

export function PaintMenuBar() {
  const [isCustomZoomOpen, setIsCustomZoomOpen] = useState(false);
  const [bitmap, setBitmap] = useState<string>();
  const view = usePaintStore((s) => s.view);
  const zoom = usePaintStore((s) => s.zoom);
  const canUndo = usePaintStore((s) => s.past.length > 0);
  const canRedo = usePaintStore((s) => s.future.length > 0);
  const {
    newPicture,
    save,
    toDataUrl,
    setAsBackground,
    undo,
    redo,
    toggleView,
    zoomTo,
    invertColors,
    clearImage,
  } = usePaintActions();

  return (
    <>
      <DropDownMenuBar>
        <DropDownMenu title="File">
          <DropDownItem onSelect={newPicture}>New</DropDownItem>
          <DropDownItem onSelect={save}>Save</DropDownItem>
          <DropDownSeparator />
          <DropDownItem onSelect={() => setAsBackground('tiled')}>
            Set As Background (Tiled)
          </DropDownItem>
          <DropDownItem onSelect={() => setAsBackground('centred')}>
            Set As Background (Centered)
          </DropDownItem>
        </DropDownMenu>
        <DropDownMenu title="Edit">
          <DropDownItem isDisabled={!canUndo} onSelect={undo}>
            Undo
          </DropDownItem>
          <DropDownItem isDisabled={!canRedo} onSelect={redo}>
            Repeat
          </DropDownItem>
        </DropDownMenu>
        <DropDownMenu title="View">
          <DropDownItem isChecked={view.toolBox} onSelect={() => toggleView('toolBox')}>
            Tool Box
          </DropDownItem>
          <DropDownItem isChecked={view.colorBox} onSelect={() => toggleView('colorBox')}>
            Color Box
          </DropDownItem>
          <DropDownItem isChecked={view.statusBar} onSelect={() => toggleView('statusBar')}>
            Status Bar
          </DropDownItem>
          <DropDownItem isDisabled>Text Toolbar</DropDownItem>
          <DropDownSeparator />
          <DropDownSubMenu title="Zoom">
            <DropDownItem isDisabled={zoom === 1} onSelect={() => zoomTo(1)}>
              Normal Size
            </DropDownItem>
            <DropDownItem isDisabled={zoom === LARGE_SIZE} onSelect={() => zoomTo(LARGE_SIZE)}>
              Large Size
            </DropDownItem>
            <DropDownItem onSelect={() => setIsCustomZoomOpen(true)}>Custom...</DropDownItem>
            <DropDownSeparator />
            <DropDownItem
              isChecked={view.grid}
              isDisabled={zoom < LARGE_SIZE}
              onSelect={() => toggleView('grid')}
            >
              Show Grid
            </DropDownItem>
            <DropDownItem isDisabled>Show Thumbnail</DropDownItem>
          </DropDownSubMenu>
          <DropDownItem onSelect={() => setBitmap(toDataUrl())}>View Bitmap</DropDownItem>
        </DropDownMenu>
        <DropDownMenu title="Image">
          <DropDownItem onSelect={invertColors}>Invert Colors</DropDownItem>
          <DropDownItem onSelect={clearImage}>Clear Image</DropDownItem>
        </DropDownMenu>
        <DropDownMenu title="Colors" />
        <DropDownMenu title="Help" />
      </DropDownMenuBar>
      <CustomZoomDialog
        zoom={zoom}
        isOpen={isCustomZoomOpen}
        onZoom={zoomTo}
        onClose={() => setIsCustomZoomOpen(false)}
      />
      <BitmapView image={bitmap} onClose={() => setBitmap(undefined)} />
    </>
  );
}
