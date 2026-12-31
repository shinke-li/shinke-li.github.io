#!/usr/bin/env node
// Writes the HTML files in site/ from data/. No packages needed: node scripts/build.mjs
// CSS, JavaScript, fonts and images in site/ are edited directly.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { buildDocument, legacyPapers } from './content.mjs'

const ORIGIN = 'https://shinke-li.github.io'
const SITE = new URL('../site/', import.meta.url).pathname
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Lucide and Bootstrap icons, the ones the template uses.
const LUCIDE = {
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  scholar: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  paper: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  code: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  project: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  dataset: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
  link: '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/>',
  video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  poster: '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
}
const BOOTSTRAP = {
  collapse: '<path fill-rule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13A.5.5 0 0 1 1 8m7-8a.5.5 0 0 1 .5.5v3.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L7.5 4.293V.5A.5.5 0 0 1 8 0m-.5 11.707-1.146 1.147a.5.5 0 0 1-.708-.708l2-2a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1-.708.708L8.5 11.707V15.5a.5.5 0 0 1-1 0z"/>',
  expand: '<path fill-rule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13A.5.5 0 0 1 1 8M7.646.146a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1-.708.708L8.5 1.707V5.5a.5.5 0 0 1-1 0V1.707L6.354 2.854a.5.5 0 1 1-.708-.708zM8 10a.5.5 0 0 1 .5.5v3.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 0 1 .708-.708L7.5 14.293V10.5A.5.5 0 0 1 8 10"/>',
}
const SPRITE = `<svg class="icon-sprite" aria-hidden="true">
  ${Object.entries(LUCIDE).map(([id, shape]) => `<symbol id="i-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${shape}</symbol>`).join('\n  ')}
  ${Object.entries(BOOTSTRAP).map(([id, shape]) => `<symbol id="i-${id}" viewBox="0 0 16 16" fill="currentColor">${shape}</symbol>`).join('\n  ')}
</svg>`

const escape = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const icon = (name, { size = 16, stroke = 1.75, className = '' } = {}) =>
  `<svg${className && ` class="${className}"`} width="${size}" height="${size}" stroke-width="${stroke}" aria-hidden="true"><use href="#i-${name}"/></svg>`
const GLOW = '<span class="nav-glow" aria-hidden="true"></span>'
const EXTERNAL = 'target="_blank" rel="noopener noreferrer"'
const indent = (html, depth) => html.replace(/\n(?=.)/g, `\n${' '.repeat(depth)}`)

// Width and height of a WebP file, so that nothing moves while pictures load.
function imageSize(file) {
  const data = readFileSync(path.join(SITE, file))
  const type = data.toString('latin1', 12, 16)
  if (type === 'VP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
  if (type === 'VP8 ') return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff]
  throw new Error(`${file}: not a lossy or extended WebP file`)
}

function renderPage(doc, base) {
  const { site, ui, tabs, lang } = doc
  const url = value => (/^https?:/.test(value) ? value : `${base}${value}`)

  const image = (src, alt) => {
    const [width, height] = imageSize(src)
    return `<img src="${url(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`
  }

  // "Named" links keep their label on phones, where the others are reduced to the icon.
  const actions = (items = []) => `<div class="paper-actions">${items.map(item => `
  <a class="paper-button${item.icon === 'link' ? ' paper-button--named' : ''}" href="${escape(url(item.url))}" title="${escape(item.label)}" ${EXTERNAL}>${icon(item.icon, { size: 14, className: 'paper-action-icon' })}<span>${escape(item.label)}</span></a>`).join('')}
</div>`

  const research = items => `<div class="research-list">
  ${items.map(item => indent(`<article class="research-card${item.image_url ? '' : ' research-card--without-image'}"${item.anchor ? ` id="${item.anchor}"` : ''}>
  <div class="research-row">${item.image_url ? `
    <div class="research-media">${[item.image_url, ...(item.more_images || [])].map(src => image(src, '')).join('')}</div>` : ''}
    <div class="research-body">
      <h5 class="card-title">${escape(item.title)}</h5>${item.authors ? `
      <div class="research-authors rich-text-output personal-rich-text">${item.authors}</div>` : ''}${item.venue ? `
      <p class="research-venue"><strong>${escape(item.venue)}${item.year && `, ${item.year}`}</strong>${item.badge && `<span class="paper-distinction">${item.badge}</span>`}</p>` : ''}${item.description_html ? `
      <div class="research-description rich-text-output personal-rich-text">${item.description_html}</div>` : ''}
      ${indent(actions(item.actions), 6)}
    </div>
  </div>
</article>`, 2)).join('\n  <hr>\n  ')}
</div>`

  // A row of a timeline: date, dot on the line, and what it is about. The date comes first in the text as well.
  const timelineRow = (item, tag) => `<${tag} class="timeline-row${item.current ? ' is-current' : ''}">${item.period ? `
  <p class="timeline-date">${escape(item.period)}</p>` : ''}
  <div class="timeline-body">
    <h5 class="card-title">${escape(item.title)}</h5>${item.subtitle ? `
    <p class="timeline-place">${escape(item.subtitle)}</p>` : ''}${item.content_html ? `
    <div class="timeline-content rich-text-output personal-rich-text">${item.content_html}</div>` : ''}${item.links ? `
    ${indent(actions(item.links), 4)}` : ''}
  </div>
</${tag}>`
  const timeline = items => `<ol class="timeline">
  ${items.map(item => indent(item.roles ? `<li class="timeline-group">
  <div class="timeline-row timeline-org">
    <div class="timeline-body"><h5 class="card-title">${escape(item.org)}</h5></div>
  </div>
  <ol>
    ${item.roles.map(role => indent(timelineRow(role, 'li'), 4)).join('\n    ')}
  </ol>
</li>` : timelineRow(item, 'li'), 2)).join('\n  ')}
</ol>`

  const roles = items => `<dl class="role-list">${items.map(item => `
  <div><dt>${escape(item.title)}</dt><dd>${escape(item.text)}</dd></div>`).join('')}
</dl>`

  const collapseButton = (title, controls, open) =>
    `<button class="collapse-button" type="button" aria-expanded="${open}" aria-controls="${controls}" aria-label="${open ? ui.collapse : ui.expand} ${escape(title)}" data-title="${escape(title)}">${icon(open ? 'collapse' : 'expand', { size: 13 })}</button>`

  const newsCard = (item) => {
    const month = Number(item.date.slice(5, 7))
    return `<article class="news-card">
  <div class="news-row">
    <div class="news-date"><h4>${item.date.slice(0, 4)}</h4><h5 class="news-date-month">${lang === 'zh' ? `${month}月` : MONTHS[month - 1]}</h5></div>
    <div class="news-content rich-text-output personal-rich-text">${item.content_html}</div>
  </div>
</article>`
  }
  const newsList = (items) => {
    const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date))
    const years = [...new Set(sorted.map(item => item.date.slice(0, 4)))]
    return `<div class="news-list">${years.map((year, index) => {
      const list = sorted.filter(item => item.date.startsWith(year)).map(item => indent(newsCard(item), 4)).join('\n    ')
      return index === 0 ? `
  <div class="news-year-content">
    ${list}
  </div>` : `
  <div class="section-heading news-year-heading"><h4 class="news-year">${year}</h4>${collapseButton(`${ui.news} ${year}`, `news-${year}`, false)}</div>
  <div class="news-collapse" id="news-${year}"><div class="news-collapse__content">
    ${list}
  </div></div>`
    }).join('')}
</div>`
  }

  // Sections that ask for it and, as in the template, every research section after the first.
  const collapsible = (section, index, sections) => section.collapsible
    || (section.type === 'research' && sections.slice(0, index).some(item => item.type === 'research'))
  const body = section => ({
    rich_text: () => `<div class="rich-text-output personal-rich-text">${section.content_html}</div>`,
    news: () => newsList(section.items),
    research: () => research(section.items),
    timeline: () => timeline(section.items),
    roles: () => roles(section.items),
  })[section.type]()

  const sections = tab => tab.sections.map((section, index) => `<section class="section-block" id="${section.id}">
  <header class="section-heading"><h4>${escape(section.title)}</h4>${collapsible(section, index, tab.sections) ? collapseButton(section.title, `${section.id}-panel`, true) : ''}</header>
  <div class="section-panel" id="${section.id}-panel"><div class="section-panel__content">
    ${indent(body(section), 4)}
  </div></div>
</section>`).join('\n')

  const hero = `<div class="info-banner">
  <div class="background-filter">
    <div class="personal-wrapper profile-wrapper">
      <div class="profile-copy">
        <h1>${site.name}</h1>
        <h4>${site.title}</h4>
        <h4>${site.institution}</h4>
        ${site.notes.map(note => `<p class="profile-note">${note}</p>`).join('\n        ')}
        <div class="profile-links-area" role="group" aria-label="${ui.profile_links}">
          <div class="profile-social-links">
            <a class="glass-panel glass-panel-logo profile-social-button" href="${site.social_links.github}" ${EXTERNAL} aria-label="GitHub" title="GitHub">${GLOW}${icon('github')}</a>
            <a class="glass-panel glass-panel-logo profile-social-button" href="${site.social_links.scholar}" ${EXTERNAL} aria-label="Google Scholar" title="Google Scholar">${GLOW}${icon('scholar', { size: 18, className: 'profile-line-icon' })}</a>
          </div>
          <div class="profile-contact-links">
            <a class="glass-panel glass-panel-logo profile-email-button" href="mailto:${site.email}" title="${site.email}">${GLOW}${icon('mail', { stroke: 2 })}<span class="profile-email-text">${site.email}</span></a>
            <button class="glass-panel glass-panel-logo profile-social-button profile-copy-button" type="button" aria-label="${ui.copy_label}" title="${ui.copy_label}" data-email="${site.email}" data-copied="${ui.copied}">${GLOW}${icon('copy', { stroke: 2 })}</button>
          </div>
        </div>
      </div>
      <button class="profile-avatar portrait-stage" type="button" aria-label="${lang === 'zh' ? '切换头像风格' : 'Show the next portrait style'}">
        ${['real', 'soft', 'film', 'minimal'].map((style, i) => `<img class="portrait-stage__img${i === 0 ? ' is-active' : ''}" ${i === 0 ? `src="${url('media/portrait-' + style + '.webp')}" fetchpriority="high"` : `data-src="${url('media/portrait-' + style + '.webp')}"`} alt="${i === 0 ? site.name : ''}" width="240" height="240" decoding="async">`).join('\n        ')}
      </button>
    </div>
  </div>
</div>`

  const footer = `<footer class="personal-footer">
  <div>${ui.footer}</div>
  <div class="personal-footer__links">
    <a href="https://lllab.org/privacy-policy">${ui.privacy}</a><span aria-hidden="true">·</span>
    <a href="https://lllab.org/terms-of-use">${ui.terms}</a><span aria-hidden="true">·</span>
    <a href="https://lllab.org/code-of-conduct">${ui.code}</a>
  </div>
</footer>`

  const main = tab => `<!-- ==================== ${tab.id} ==================== -->
<main class="personal-main ${tab.is_home ? 'home-page is-current' : 'without-info-banner'}" id="${tab.slug}" aria-label="${escape(tab.label)}">
  ${tab.is_home ? `${indent(hero, 2)}\n  ` : ''}<div class="personal-wrapper page-content">
    <div class="tab-content">
      ${indent(sections(tab), 6)}
    </div>
    ${indent(footer, 4)}
  </div>
</main>`

  const other = lang === 'zh' ? { href: '../', lang: 'en' } : { href: 'zh/', lang: 'zh-CN' }
  const nav = `<nav class="site-navbar" aria-label="${ui.open_menu}">
  <div class="nav-halo" aria-hidden="true"></div>
  <div class="nav-layout">
    <a class="glass-panel glass-panel-logo nav-logo" href="https://lllab.org" aria-label="LLLab">${GLOW}
      <span class="nav-logo__images">
        <img class="nav-logo__image nav-logo__image--light" src="${base}favicon-light.svg" alt="" width="32" height="32">
        <img class="nav-logo__image nav-logo__image--dark" src="${base}favicon-dark.svg" alt="" width="32" height="32">
      </span>
    </a>
    <div class="glass-panel nav-tabs-panel" id="site-tabs">${GLOW}
      <span class="active-tab-pill" aria-hidden="true"></span>
      <div class="navbar-nav">
        ${tabs.map(tab => `<a class="nav-link${tab.is_home ? ' active' : ''}" href="#${tab.slug}"${tab.is_home ? ' aria-current="page"' : ''}>${tab.label}</a>`).join('\n        ')}
        <a class="nav-link nav-language" href="${other.href}" hreflang="${other.lang}" lang="${other.lang}">${ui.language}</a>
      </div>
    </div>
  </div>
  <button class="glass-panel glass-panel-logo nav-mobile-trigger" type="button" aria-expanded="false" aria-controls="site-tabs" aria-label="${ui.open_menu}" data-close="${ui.close_menu}">${GLOW}
    <span class="nav-mobile-trigger-icons" aria-hidden="true">${icon('menu', { size: 20, className: 'nav-mobile-icon nav-mobile-icon-menu' })}${icon('close', { size: 20, className: 'nav-mobile-icon nav-mobile-icon-close' })}</span>
  </button>
</nav>`

  const address = lang === 'zh' ? `${ORIGIN}/zh/` : `${ORIGIN}/`
  return `<!DOCTYPE html>
<html lang="${ui.locale}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(site.browser_title)}</title>
  <meta name="description" content="${escape(site.meta_description)}">
  <link rel="canonical" href="${address}">
  <link rel="alternate" hreflang="en" href="${ORIGIN}/">
  <link rel="alternate" hreflang="zh-CN" href="${ORIGIN}/zh/">
  <link rel="alternate" hreflang="x-default" href="${ORIGIN}/">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${escape(site.browser_title)}">
  <meta property="og:description" content="${escape(site.meta_description)}">
  <meta property="og:url" content="${address}">
  <meta property="og:image" content="${ORIGIN}/media/portrait.jpg">
  <meta property="og:image:width" content="800">
  <meta property="og:image:height" content="800">
  <link rel="icon" media="(prefers-color-scheme: light)" href="${base}favicon-light.svg">
  <link rel="icon" media="(prefers-color-scheme: dark)" href="${base}favicon-dark.svg">
  ${['inter', 'quicksand', lang === 'zh' ? 'noto-sans-sc-site' : 'noto-sans-sc-core'].map(font => `<link rel="preload" as="font" type="font/woff2" href="${base}assets/fonts/${font}.woff2" crossorigin>`).join('\n  ')}
  <link rel="stylesheet" href="${base}assets/style.css">
  <script>document.documentElement.classList.add('js')</script>
  <script src="${base}assets/main.js" defer></script>
</head>
<body>
${SPRITE}
<div class="personal-site">
${nav}

${tabs.map(main).join('\n\n')}
</div>
</body>
</html>
`
}

function write(file, content) {
  const target = path.join(SITE, file)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, content)
}

write('index.html', renderPage(buildDocument('en'), ''))
write('zh/index.html', renderPage(buildDocument('zh'), '../'))

// Served by GitHub Pages at any depth, hence the absolute paths. The template's own "not found" screen.
write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 · Page not found</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="/favicon-light.svg">
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<div class="personal-site">
  <main class="personal-state-screen">
    <div>
      <h1>Page not found</h1>
      <p lang="zh-CN">页面未找到</p>
      <a href="/">LI Xinke</a>
    </div>
  </main>
</div>
</body>
</html>
`)

// Addresses of earlier versions of the site. A #paper-… at the end is carried over.
function redirect(file, home, hash = '') {
  const target = `${home}${hash && `#${hash}`}`
  write(file, `<!DOCTYPE html>
<meta charset="UTF-8">
<meta name="robots" content="noindex">
<title>LI Xinke</title>
<link rel="canonical" href="${ORIGIN}${home}">
<script>location.replace('${home}' + (location.hash || '${hash && `#${hash}`}'))</script>
<meta http-equiv="refresh" content="0; url=${target}">
<a href="${target}">${target}</a>
`)
}
for (const home of ['/', '/zh/']) {
  const prefix = home.slice(1)
  redirect(`${prefix}about.html`, home)
  redirect(`${prefix}about/index.html`, home)
  for (const tab of ['publications', 'projects', 'experience']) {
    redirect(`${prefix}${tab}.html`, home, tab)
    redirect(`${prefix}${tab}/index.html`, home, tab)
  }
}
for (const { name, anchor } of legacyPapers) {
  redirect(`publication/${name}.html`, '/', anchor)
  redirect(`publication/${name}/index.html`, '/', anchor)
}
console.log('Wrote index.html, zh/index.html, 404.html and the redirects to site/')
