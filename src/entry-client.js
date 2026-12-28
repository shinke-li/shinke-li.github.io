import { createWebHistory } from 'vue-router'
import './styles/fonts.css'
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
