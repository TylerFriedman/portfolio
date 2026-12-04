import {
  DropDownItem,
  DropDownMenu,
  DropDownMenuBar,
  DropDownSeparator,
} from '../../organism/drop-down-menu-bar/drop-down-menu-bar';
import { usePaintActions, usePaintStore } from './store/paint-store';

export function PaintMenuBar() {
  const view = usePaintStore((s) => s.view);
  const canUndo = usePaintStore((s) => s.past.length > 0);
  const canRedo = usePaintStore((s) => s.future.length > 0);
  const { newPicture, save, setAsBackground, undo, redo, toggleView, invertColors, clearImage } =
    usePaintActions();

  return (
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
      </DropDownMenu>
      <DropDownMenu title="Image">
        <DropDownItem onSelect={invertColors}>Invert Colors</DropDownItem>
        <DropDownItem onSelect={clearImage}>Clear Image</DropDownItem>
      </DropDownMenu>
      <DropDownMenu title="Colors" />
      <DropDownMenu title="Help" />
    </DropDownMenuBar>
  );
}
