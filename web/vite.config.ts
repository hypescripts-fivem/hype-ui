import { fileURLToPath, URL } from 'url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    fs: {
      allow: [
        fileURLToPath(new URL('..', import.meta.url)),
      ],
    },
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
  },
  base: './',
})
