import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

// The original application uses JSX in .js files. Keep those file paths
// compatible with existing tests and imports during the migration from CRA.
export default defineConfig({
  plugins: [
    {
      name: 'watchlist-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!/\/src\/.*\.js$/.test(id)) return null;
        return transformWithEsbuild(code, id, { loader: 'jsx', jsx: 'automatic' });
      }
    },
    react()
  ],
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
    snapshotFormat: { escapeString: true, printBasicPrototype: true }
  }
});
