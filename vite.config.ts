import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/data/sql/')) return 'data-sql';
          if (id.includes('/src/data/python/')) return 'data-python';
          if (id.includes('/src/data/tutorials/')) return 'data-tutorials';
          if (id.includes('/src/data/')) return 'data-core';
          if (id.includes('node_modules')) return 'vendor';
          return undefined;
        },
      },
    },
  },
});
