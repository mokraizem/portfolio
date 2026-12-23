import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// The address the site is published at. Vercel gives it to every build.
const { VERCEL_PROJECT_PRODUCTION_URL: host } = process.env;

export default defineConfig({
  site: host && `https://${host}`,
  vite: {
    plugins: [tailwindcss()],
    server: process.env.WATCH_BY_POLLING ? { watch: { usePolling: true, interval: 300 } } : {},
  },
});
