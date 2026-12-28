import { createWebHistory } from 'vue-router'
// Self-hosted, so no third-party request is needed: Manrope (name, headings, figures), Inter (text),
// JetBrains Mono (dates, venues) and Noto Sans SC (all Chinese).
import '@fontsource-variable/manrope'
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
