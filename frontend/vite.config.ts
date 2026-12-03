import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // `npm run dev` talks to the edge of the Compose stack.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
});
