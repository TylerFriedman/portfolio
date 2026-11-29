import { useState } from 'react';

// keeps the last few states so a change can be undone and then redone
export function useUndoHistory<State>(limit: number) {
  const [{ past, future }, setHistory] = useState<{ past: State[]; future: State[] }>({
    past: [],
    future: [],
  });

  function record(state: State) {
    setHistory({ past: [...past, state].slice(-limit), future: [] });
  }

  // a step hands back the state to show and keeps the current one so it can be stepped back to
  function undo(current: State) {
    const previous = past.at(-1);
    if (previous !== undefined) {
      setHistory({ past: past.slice(0, -1), future: [...future, current] });
    }
    return previous;
  }

  function redo(current: State) {
    const next = future.at(-1);
    if (next !== undefined) {
      setHistory({ past: [...past, current], future: future.slice(0, -1) });
    }
    return next;
  }

  return {
    record,
    undo,
    redo,
    clear: () => setHistory({ past: [], future: [] }),
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
