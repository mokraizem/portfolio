import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
    server: process.env.WATCH_BY_POLLING ? { watch: { usePolling: true, interval: 300 } } : {},
  },
});
