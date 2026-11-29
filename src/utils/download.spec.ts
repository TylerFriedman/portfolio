import { afterEach, describe, expect, it, vi } from 'vitest';
import { download } from './download';

describe('download', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves the link as a file with the given name', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();

    download('data:image/png;base64,picture', 'untitled.png');

    expect(click.mock.contexts[0]).toHaveAttribute('href', 'data:image/png;base64,picture');
    expect(click.mock.contexts[0]).toHaveAttribute('download', 'untitled.png');
  });
});
