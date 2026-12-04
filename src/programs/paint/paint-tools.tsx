import { PaintToolbox } from '../../organism/paint-toolbox/paint-toolbox';
import { PaintToolOptions } from './paint-tool-options';
import { usePaintActions, usePaintStore } from './store/paint-store';
import { TOOLS } from './tools';

export function PaintTools() {
  const tool = usePaintStore((s) => s.tool);
  const options = usePaintStore((s) => s.options);
  const zoom = usePaintStore((s) => s.zoom);
  const { selectTool, setOptions, zoomTo } = usePaintActions();

  return (
    <PaintToolbox selectedTool={tool} isToolEnabled={(id) => id in TOOLS} onSelectTool={selectTool}>
      <PaintToolOptions
        tool={tool}
        options={options}
        zoom={zoom}
        onChange={setOptions}
        onZoom={zoomTo}
      />
    </PaintToolbox>
  );
}
