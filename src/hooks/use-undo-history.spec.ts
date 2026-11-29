import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useUndoHistory } from './use-undo-history';

describe('useUndoHistory', () => {
  it('undoes to the state before a change and redoes it again', () => {
    const { result } = renderHook(() => useUndoHistory<string>(3));

    act(() => result.current.record('before'));
    let undone: string | undefined;
    act(() => {
      undone = result.current.undo('after');
    });
    expect(undone).toBe('before');

    let redone: string | undefined;
    act(() => {
      redone = result.current.redo('before');
    });
    expect(redone).toBe('after');
  });

  it('only remembers as many changes as its limit', () => {
    const { result } = renderHook(() => useUndoHistory<number>(2));

    for (const state of [1, 2, 3]) act(() => result.current.record(state));
    act(() => void result.current.undo(4));
    act(() => void result.current.undo(3));

    expect(result.current.canUndo).toBe(false);
  });

  it('forgets what could be redone once a new change is made', () => {
    const { result } = renderHook(() => useUndoHistory<number>(3));

    act(() => result.current.record(1));
    act(() => void result.current.undo(2));
    act(() => result.current.record(3));

    expect(result.current.canRedo).toBe(false);
  });
});
