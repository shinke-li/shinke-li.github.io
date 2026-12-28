import { createWebHistory } from 'vue-router'
// Self-hosted, so no third-party request is needed. Cormorant Garamond and Noto Serif SC
// carry names and titles, Inter and Noto Sans SC the text, JetBrains Mono dates and venues.
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/noto-serif-sc'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-sc'
import '@fontsource-variable/jetbrains-mono'
import './styles/site.css'
import { createSite } from './app.js'

if (window.location.pathname.endsWith('/index.html')) {
  const path = window.location.pathname.slice(0, -'index.html'.length)
  window.history.replaceState(window.history.state, '', path + window.location.search + window.location.hash)
}

const root = document.getElementById('app')
// Built pages arrive prerendered; the dev server starts from an empty root.
const { app, router } = createSite(createWebHistory(), { hydrate: Boolean(root.firstElementChild) })
router.isReady().then(() => app.mount(root))
