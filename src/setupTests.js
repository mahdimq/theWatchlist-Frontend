import '@testing-library/jest-dom/vitest';
import { beforeEach, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import WatchlistAPI from './WatchlistAPI';

beforeEach(() => {
  // Legacy rendering tests only check the initial screen; no live API requests.
  vi.spyOn(WatchlistAPI, 'getPopular').mockImplementation(() => new Promise(() => {}));
});
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
