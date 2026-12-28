// Turns the client build into one real HTML file per page, plus 404.html,
// .nojekyll and redirects for the URLs of the previous Jekyll site.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { documents, legacyPapers, pages, render } from '../.ssr/entry-server.js'

const ORIGIN = 'https://shinke-li.github.io'
const dist = new URL('../dist/', import.meta.url).pathname
const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const escape = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// The fonts a first screen needs, fetched before the stylesheet asks for them.
const fonts = await readdir(path.join(dist, 'assets'))
const preloads = (...names) => names
  .map(name => fonts.find(file => file.startsWith(`${name}-`) && file.endsWith('.woff2')))
  .map(file => `<link rel="preload" as="font" type="font/woff2" href="/assets/${file}" crossorigin />`)

async function write(file, content) {
  const target = path.join(dist, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content)
}

function fill(lang, head, html) {
  return template
    .replace('<html lang="en">', () => `<html lang="${lang}">`)
    .replace('<!--app-head-->', () => head)
    .replace('<!--app-html-->', () => html)
}

for (const page of pages) {
  const document = documents[page.lang]
  const { share_image: share } = document.site
  const tab = document.tabs.find(item => item.id === page.tab)
  const title = tab.is_home ? document.site.browser_title : `${tab.label} · ${document.site.browser_title}`
  const alternate = lang => `${ORIGIN}${pages.find(item => item.lang === lang && item.tab === page.tab).path}`
  const head = [
    ...preloads('manrope', 'inter', 'noto-sans-sc-core', ...(page.lang === 'zh' ? ['noto-sans-sc-site'] : [])),
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(document.site.meta_description)}" />`,
    `<link rel="canonical" href="${ORIGIN}${page.path}" />`,
    `<link rel="alternate" hreflang="en" href="${alternate('en')}" />`,
    `<link rel="alternate" hreflang="zh-CN" href="${alternate('zh')}" />`,
    `<link rel="alternate" hreflang="x-default" href="${alternate('en')}" />`,
    '<meta property="og:type" content="profile" />',
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(document.site.meta_description)}" />`,
    `<meta property="og:url" content="${ORIGIN}${page.path}" />`,
    `<meta property="og:image" content="${ORIGIN}${share.url}" />`,
    `<meta property="og:image:width" content="${share.width}" />`,
    `<meta property="og:image:height" content="${share.height}" />`,
  ].join('\n    ')
  await write(`${page.path.slice(1)}index.html`, fill(document.lang, head, await render(page.path)))
}

await write('404.html', fill('en', '<title>404 · Page not found</title>\n    <meta name="robots" content="noindex" />', await render('/404')))
await write('.nojekyll', '')

function redirect(file, destination) {
  return write(file, `<!DOCTYPE html>
<meta charset="UTF-8">
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon-light.svg">
<meta http-equiv="refresh" content="0; url=${destination}">
<link rel="canonical" href="${ORIGIN}${destination.split('#')[0]}">
<title>LI Xinke</title>
<a href="${destination}">${destination}</a>
`)
}

for (const prefix of ['', 'zh/']) {
  await redirect(`${prefix}about/index.html`, `/${prefix}`)
  await redirect(`${prefix}about.html`, `/${prefix}`)
  for (const tab of ['publications', 'projects', 'experience']) await redirect(`${prefix}${tab}.html`, `/${prefix}${tab}/`)
}
for (const { name, anchor } of legacyPapers) {
  await redirect(`publication/${name}/index.html`, `/publications/#${anchor}`)
  await redirect(`publication/${name}.html`, `/publications/#${anchor}`)
}

await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true })
console.log(`Prerendered ${pages.length} pages, 404.html and .nojekyll into dist/`)
