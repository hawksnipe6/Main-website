import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// three's DRACOLoader carries built-in decoder URLs, so Vite bundles about 1.2MB of decoder files
// for it. The 3D viewer sets its own decoder path (public/draco), so those copies are never
// fetched; this leaves them out of the build.
const dropUnusedDracoDefaults = {
  name: 'drop-unused-draco-defaults',
  generateBundle(_: unknown, bundle: Record<string, unknown>) {
    for (const file of Object.keys(bundle)) if (/(^|\/)draco_(decoder|wasm_wrapper)-/.test(file)) delete bundle[file]
  },
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), dropUnusedDracoDefaults],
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
