import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://digitalbar.atlr.dev',
  vite: { plugins: [tailwindcss()] },
});
