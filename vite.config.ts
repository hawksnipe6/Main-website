import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  // The server bundle only renders pages at build time; it must not carry a
  // second copy of public/ into dist/server, which Vercel would publish.
  // The client manifest tells the prerender which CSS each route needs; the
  // prerender deletes it afterwards.
  build: { copyPublicDir: !isSsrBuild, manifest: !isSsrBuild },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}))
