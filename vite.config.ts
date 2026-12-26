import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' ensures the compiled dist/ folder works on any subpath
// (GitHub Pages, Netlify Drop, Vercel, or local static hosting).
export default defineConfig({
  base: './',
  plugins: [react()],
})
