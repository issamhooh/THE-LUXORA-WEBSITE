import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base keeps assets working from any GitHub Pages path (project page or custom domain).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022'
  },
  server: {
    port: 5180,
    strictPort: true
  },
  preview: {
    port: 4180,
    strictPort: true
  }
})
