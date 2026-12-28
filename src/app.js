import { createApp, createSSRApp } from 'vue'
import { createRouter } from 'vue-router'
import App from './App.vue'
import { documents, tabPath } from './document.js'

export const pages = Object.entries(documents).flatMap(([lang, siteDocument]) =>
  siteDocument.tabs.map(tab => ({ lang, tab: tab.id, path: tabPath(lang, tab) })))

export function createSite(history, { hydrate = false } = {}) {
  const app = (hydrate ? createSSRApp : createApp)(App)
  // App.vue picks the page from the route's meta, so the routes need no view of their own.
  const component = { render: () => null }
  const router = createRouter({
    history,
    routes: [
      ...pages.map(({ path, lang, tab }) => ({ path, component, meta: { lang, tab } })),
      { path: '/:pathMatch(.*)*', component },
    ],
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) return { el: to.hash, top: 100 }
      return { top: 0 }
    },
  })
  app.use(router)
  return { app, router }
}
