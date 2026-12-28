import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { createSite, pages } from './app.js'
import { documents, paperAnchor } from './document.js'
import publications from '../data/publications.json'

export { documents, pages }
export const legacyPapers = publications.filter(paper => paper.legacy).map(paper => ({ name: paper.legacy, anchor: paperAnchor(paper) }))

export async function render(path) {
  const { app, router } = createSite(createMemoryHistory(), { hydrate: true })
  await router.push(path)
  await router.isReady()
  return renderToString(app)
}
