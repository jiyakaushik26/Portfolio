import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './', // relative paths: works on Vercel, Netlify, GitHub Pages or any sub-folder
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200 },
})
