import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { mkdir, copyFile, readdir } from 'node:fs/promises';

// Keep the repository's existing diagrams as the single source for the lessons.
const source = new URL('../01-networking/assets/', import.meta.url);
const destination = new URL('./public/assets/networking/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const filename of await readdir(source)) {
  if (/\.(png|svg|jpe?g|webp)$/i.test(filename)) {
    await copyFile(new URL(filename, source), new URL(filename, destination));
  }
}

export default defineConfig({
  site: 'https://mmrjb.github.io',
  base: '/it-security-foundations/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
