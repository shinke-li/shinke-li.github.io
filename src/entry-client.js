import { createWebHistory } from 'vue-router'
// Self-hosted, so no third-party request is needed: Manrope for headings, Inter and
// Noto Sans SC for text, JetBrains Mono for venue, year and label metadata.
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource-variable/noto-sans-sc'
import './styles/main.css'
import './styles/personal.css'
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
