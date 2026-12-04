import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
// jsdom has no canvas or image data so a mock stands in for both
import 'vitest-canvas-mock';

// testing library only cleans up on its own when vitest globals are on
afterEach(cleanup);

// jsdom has no pointer capture so every drag would throw without this
Element.prototype.setPointerCapture = () => {};

// jsdom does no layout so there is nothing to scroll
Element.prototype.scrollTo = () => {};

// jsdom has no media queries so every test runs on a desktop sized screen
window.matchMedia = (media) =>
  Object.assign(new EventTarget(), { matches: false, media }) as MediaQueryList;
