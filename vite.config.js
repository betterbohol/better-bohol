import { copyFile } from 'node:fs/promises'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Vercel answers unknown addresses with 404.html and a 404 status.
// It is a copy of the app, which then shows its own "Page not found" page.
const notFoundPage = {
  name: 'not-found-page',
  apply: 'build',
  closeBundle: () => copyFile('dist/index.html', 'dist/404.html'),
}

export default defineConfig(({ mode }) => {
  const { API_URL } = loadEnv(mode, import.meta.dirname, 'API_URL')
  // The API is in the better-bohol-backend repository. On Vercel, vercel.json
  // sends /api requests to it instead.
  const proxy = { '/api': { target: API_URL || 'http://localhost:4000', changeOrigin: true } }
  return {
    plugins: [react(), notFoundPage],
    // Vercel sets this to the commit it is building. The footer shows it. Everything listed
    // here is public, so never add a secret or the whole of process.env.
    define: { 'import.meta.env.COMMIT_SHA': JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA ?? '') },
    server: { port: 3000, proxy },
    preview: { port: 3000, proxy },
  }
})
