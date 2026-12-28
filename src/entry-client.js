import { createWebHistory } from 'vue-router'
// Self-hosted, so no third-party request is needed. LLLab's families set the system: Manrope
// (headings), Inter (text), JetBrains Mono (dates, venues) and Montserrat 100 (the hero letters).
// Cormorant Garamond and Noto Serif SC set the personal voice: name, vision, page titles, figures.
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/noto-serif-sc'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-sc'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/montserrat/latin-100.css'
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
