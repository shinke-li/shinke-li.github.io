import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages answers unknown URLs with 404.html; make the local preview do the same.
const notFoundPage = {
  name: 'preview-404',
  configurePreviewServer(server) {
    // Runs after Vite has mapped folder URLs to their index.html and before it sends them.
    return () => server.middlewares.use((request, response, next) => {
      const { pathname } = new URL(request.url, 'http://localhost')
      if (!request.headers.accept?.includes('text/html') || existsSync(new URL(`./dist${pathname}`, import.meta.url))) return next()
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      response.end(readFileSync(new URL('./dist/404.html', import.meta.url)))
    })
  },
}

export default defineConfig(({ isPreview }) => ({
  plugins: [vue(), notFoundPage],
  // Preview serves the prerendered files as GitHub Pages does; dev needs the history fallback.
  appType: isPreview ? 'mpa' : 'spa',
  // Fonts stay files, so that each page downloads only the ones it needs.
  build: { assetsInlineLimit: 0 },
}))
