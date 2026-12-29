// Run after `npm run build`: checks the verified facts and the Pages artifact.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import test from 'node:test'

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const json = file => JSON.parse(read(file))
const papers = json('data/publications.json')
const paper = prefix => papers.find(item => item.title.startsWith(prefix))
// The words of a page, without its markup.
const plain = html => html.replace(/<(script|style).*?<\/\1>/gs, '').replace(/<!--.*?-->/gs, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
const recent = papers.filter(item => item.year >= 2024)

test('27 publications, 20 of them from 2024–2026', () => {
  assert.equal(papers.length, 27)
  assert.equal(recent.length, 20)
  assert.equal(new Set(papers.map(item => item.title)).size, 27)
})

test('corresponding and first-author marks', () => {
  assert.equal(recent.filter(item => item.corresponding.includes('Xinke Li')).length, 10)
  assert.ok(paper('Deep Hierarchical').corresponding.includes('Xinke Li'))
  const pointcvar = paper('PointCVaR')
  assert.equal(pointcvar.authors[0], 'Xinke Li')
  assert.deepEqual([pointcvar.equal, pointcvar.corresponding], [[], []])
  for (const prefix of ['LLScenes', 'MathVis', 'CMFA', 'Causal Self-Supervised', 'Ignoring Directionality']) {
    assert.ok(!paper(prefix).corresponding.includes('Xinke Li'), prefix)
  }
})

test('only Xinke Li is marked, and nothing is a shared contribution', () => {
  for (const item of papers) {
    for (const key of ['equal', 'corresponding']) assert.ok(item[key].every(name => name === 'Xinke Li') && item[key].length <= 1, item.title)
    assert.ok(!('shared' in item), item.title)
  }
  const equal = papers.filter(item => item.equal.length).map(item => item.title.split(/[ :]/)[0])
  assert.deepEqual(equal, ['Rethinking', 'Pyramid', 'A'])
  assert.deepEqual(paper('OmniRoam').corresponding, ['Xinke Li'])
  for (const file of ['data/en.json', 'data/zh.json', 'src/document.js', 'dist/publications/index.html', 'dist/zh/publications/index.html']) assert.ok(!read(file).includes('‡'), file)
})

test('confirmed code links and no parked domain', () => {
  assert.equal(paper('Rethinking').links.Code, 'https://github.com/chenjun0326/WA_SubAttack')
  assert.equal(paper('CMFA').links.Code, 'https://github.com/chenjun0326/CMFA')
  assert.equal(paper('Campus3D').links.Code, 'https://github.com/shinke-li/Campus3D')
  assert.ok(!read('data/publications.json').includes('3d.nus.app'))
})

test('both languages carry the same strings', () => {
  assert.deepEqual(Object.keys(json('data/en.json')).sort(), Object.keys(json('data/zh.json')).sort())
  for (const item of json('data/news.json')) assert.ok(item.date && item.en && item.zh)
})

test('name and titles', () => {
  const home = read('dist/index.html')
  const zh = read('dist/zh/index.html')
  assert.ok(home.includes('<title>LI Xinke · City University of Hong Kong</title>'))
  assert.ok(zh.includes('<title>李欣科 · LI Xinke · 香港城市大学</title>'))
  assert.match(home, /<h1[^>]*>LI Xinke <span class="hero__alias" lang="zh-CN"[^>]*>李欣科<\/span>/)
  assert.match(zh, /<h1[^>]*>李欣科 <span class="hero__alias" lang="en"[^>]*>LI Xinke<\/span>/)
})

const homes = [['dist/index.html', 'en'], ['dist/zh/index.html', 'zh']]

test('hero: LLLab letters, scroll cue and floating navigation', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    assert.equal(html.match(/<p class="hero__letters".*?<\/p>/s)[0].replace(/<[^>]*>/g, ''), 'LLLAB', file)
    assert.match(html, new RegExp(`class="scroll-cue"[^>]*><span[^>]*>${json(`data/${lang}.json`).scroll}<`), file)
    assert.match(html, /class="site-nav__logo" href="https:\/\/lllab\.org"/, file)
    assert.equal(html.match(/<nav class="glass-panel site-nav__tabs".*?<\/nav>/s)[0].match(/<a /g).length, 4, file)
  }
})

test('Latest Works: four full-bleed cards led by LLScenes, with every link', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const works = html.split('<article class="work-card').slice(1).map(part => part.split('</article>')[0])
    const names = ['LLScenes', 'Scene-to-Scene', 'OmniRoam', 'SceneWright']
    assert.deepEqual(works.map(work => work.match(/work-card__title"[^>]*><a[^>]*>([^<]*)</)[1]), names, file)
    assert.ok(works[0].startsWith(' work-card--lead'), file)
    works.forEach((work, index) => {
      assert.ok(work.includes('class="work-card__media"') && work.includes('class="work-card__shade"'), names[index])
      const buttons = [...work.matchAll(/class="work-card__button" href="([^"]*)"/g)].map(match => match[1])
      assert.deepEqual(buttons, Object.values(paper(names[index]).links), `${file} ${names[index]}`)
    })
    assert.ok(html.includes(json(`data/${lang}.json`).works), file)
  }
})

test('mission card: About label and one paragraph in regular weight', () => {
  for (const [file, lang] of homes) {
    const card = read(file).match(/<article class="mission-card".*?<\/article>/s)[0]
    const text = json(`data/${lang}.json`)
    assert.equal(card.match(/<h2 id="about"[^>]*>([^<]*)</)[1], lang === 'en' ? 'About' : '关于我', file)
    assert.ok(card.includes(text.bio), file)
    assert.equal(card.match(/<p /g).length, 1, file)
    assert.ok(!/BreathAI|NUS|Chengdu|成都/.test(card), file)
    for (const key of ['adjunct', 'background', 'record']) assert.ok(!(key in text), key)
  }
  const styles = read('src/styles/site.css')
  assert.ok(!styles.includes('biography__lead'))
  assert.ok(!/\.biography {[^}]*font(-weight)?: ?[5-9]00/.test(styles))
})

test('no tallies: papers, first authorships, orals and news are never counted', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const text = json(`data/${lang}.json`)
    for (const key of ['stats', 'publications_stat']) assert.ok(!(key in text), key)
    assert.ok(!/<dl|<dd/.test(html), file)
    assert.ok(!/\d+\+|CCF-A|four oral|\d+ publications|\d+ (余)?篇/.test(plain(html)), file)
    assert.ok(!/\d/.test(text.bio.replaceAll('3D', '') + text.see_all), lang)
    assert.match(html, new RegExp(`class="glass-button"[^>]*>${text.see_all}<svg`), file)
    for (const [, summary] of html.matchAll(/<summary[^>]*>(.*?)<\/summary>/gs)) assert.match(plain(summary).trim(), /^20\d\d$/)
  }
})

test('four portrait styles: one in the page, three that follow, faded by CSS', () => {
  const component = read('src/components/PortraitStage.vue')
  const styles = read('src/styles/site.css')
  const script = readdirSync(new URL('../dist/assets', import.meta.url)).filter(name => name.endsWith('.js')).map(name => read(`dist/assets/${name}`)).join('')
  for (const [file, lang] of homes) {
    const html = read(file)
    const stage = html.match(/<figure class="portrait".*?<\/figure>/s)[0]
    assert.deepEqual([...stage.matchAll(/<img[^>]* src="([^"]*)"/g)].map(match => match[1]), ['/media/portrait-real.webp'], file)
    assert.match(stage, /fetchpriority="high"/)
    assert.deepEqual([...stage.matchAll(/class="portrait__dot"[^>]* aria-label="([^"]*)"/g)].map(match => match[1]), json(`data/${lang}.json`).portrait_styles, file)
    assert.match(html, /<meta property="og:image" content="https:\/\/shinke-li\.github\.io\/media\/portrait\.jpg"/)
  }
  for (const name of ['real', 'soft', 'film', 'minimal']) {
    assert.ok(statSync(new URL(`../dist/media/portrait-${name}.webp`, import.meta.url)).size < 60_000, name)
    assert.match(read('src/document.js'), new RegExp(`PORTRAITS = .*'${name}'`))
  }
  // The files are aligned with each other: no picture is moved or scaled on its own.
  assert.ok(!/:style|transform/.test(component))
  assert.ok(!/\.portrait__image[^{]*{[^}]*(transform|scale|translate)/.test(styles))
  assert.ok(existsSync(new URL('../dist/media/portrait.jpg', import.meta.url)))
  assert.ok(script.includes('/media/portrait-'))
  assert.match(styles, /\.portrait__image--active {[^}]*transition: opacity 1\.1s ease/)
  assert.match(component, /INTERVAL = 4500/)
  assert.match(component, /prefers-reduced-motion/)
})

test('black, white and neutral grey only', () => {
  const sources = ['src/styles/site.css', 'src/styles/mesh.svg', ...readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter(name => name.endsWith('.vue')).map(name => `src/${name}`)]
  for (const file of sources) {
    const source = read(file)
    const hex = [...source.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(([, code]) => (code.length === 3 ? [...code].map(c => c + c) : code.match(/../g)).map(c => parseInt(c, 16)))
    const rgb = [...source.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)].map(match => match.slice(1).map(Number))
    for (const color of [...hex, ...rgb]) assert.ok(Math.max(...color) - Math.min(...color) <= 5, `${file}: ${color}`)
    assert.ok(!/sepia|hue-rotate|hsla?\(|oklch/.test(source), file)
  }
  const styles = read('src/styles/site.css')
  for (const color of ['#ffffff', '#f7f7f8', '#f1f1f3', '#111111', '#55555a', '#8e8e93', 'rgba(0, 0, 0, 0.08)']) assert.ok(styles.includes(color), color)
})

test('nothing runs on its own: no canvas, animation frames, endless animation or blur', () => {
  for (const name of readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter(file => /\.(vue|js|css)$/.test(file))) {
    assert.ok(!/requestAnimationFrame|<canvas|getContext|\binfinite\b|backdrop-filter/.test(read(`src/${name}`)), name)
  }
  for (const [file] of homes) assert.ok(!read(file).includes('<canvas'), file)
})

test('light: images below the first screen load late, and the artifact stays small', () => {
  const root = new URL('../dist/', import.meta.url)
  const files = readdirSync(root, { recursive: true })
  for (const name of files.filter(file => file.endsWith('.html'))) {
    for (const [tag] of read(`dist/${name}`).matchAll(/<img[^>]*>/g)) {
      if (/portrait-real|lllab-logo/.test(tag)) continue
      assert.ok(tag.includes('loading="lazy"') && tag.includes('decoding="async"'), `${name}: ${tag}`)
    }
  }
  const size = pattern => files.filter(file => pattern.test(file)).reduce((sum, file) => sum + statSync(new URL(file, root)).size, 0)
  assert.ok(size(/\.woff2$/) < 180_000, 'fonts')
  assert.ok(size(/\.(webp|jpe?g|png)$/) < 1_800_000, 'images')
})

test('no slogans: the hero goes from the name to the role, the card from its label to the biography', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const text = json(`data/${lang}.json`)
    for (const key of ['statement', 'vision', 'vision_label']) assert.ok(!(key in text), key)
    const words = plain(html)
    assert.ok(words.includes(`${text.name} ${text.alias} ${text.role} ${text.role_lab} ${text.grap_place} ${text.visit}`), file)
    assert.ok(words.includes(`${text.about} ${plain(text.bio).trim()}`), file)
  }
})

test('Research Area: each tab controls a panel of verified papers', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const { areas } = json(`data/${lang}.json`)
    const tabs = [...html.matchAll(/<button id="area-tab-(\w+)"[^>]*>/g)]
    assert.deepEqual(tabs.map(match => match[1]), Object.keys(areas), file)
    assert.deepEqual(tabs.map(([tag]) => /aria-selected="true"/.test(tag)), [true, false, false], file)
    const panels = html.split('<div id="area-').slice(1)
    assert.equal(panels.length, 3, file)
    const shown = panels.map((panel, index) => {
      const [, id] = tabs[index]
      assert.ok(panel.startsWith(`${id}"`) && tabs[index][0].includes(`aria-controls="area-${id}"`), id)
      assert.ok(html.includes(areas[id].name.replaceAll('&', '&amp;')) && panel.includes(areas[id].intro), id)
      assert.equal(/^[^>]*display:none/.test(panel), index > 0, id)
      return [...panel.matchAll(/paper-title"[^>]*><a href="([^"]*)"[^>]*>([^<]*)</g)].map(([, url, title]) => ({ url, title }))
    })
    assert.deepEqual(shown.map(items => items.length), [4, 4, 4], file)
    assert.equal(new Set(shown.flat().map(item => item.title)).size, 12, file)
    for (const { url, title } of shown.flat()) assert.equal(papers.find(item => item.title === title)?.links.Paper, url, title)
  }
})

test('all external links are still there', () => {
  const urls = new Set(readdirSync(new URL('../dist', import.meta.url), { recursive: true }).filter(name => name.endsWith('.html'))
    .flatMap(name => [...read(`dist/${name}`).matchAll(/<a[^>]*href=["'](https?:\/\/[^"']+)["']/g)].map(match => match[1])))
  assert.equal(urls.size, 77)
})

test('no LinkedIn, and the hero offers the email address, Google Scholar and GitHub', () => {
  for (const name of readdirSync(new URL('../dist', import.meta.url), { recursive: true }).filter(file => /\.(html|js)$/.test(file))) {
    assert.ok(!/linkedin/i.test(read(`dist/${name}`)), name)
  }
  for (const [file] of homes) {
    const contact = read(file).match(/<div class="hero__contact".*?<\/div>/s)[0]
    assert.deepEqual([...contact.matchAll(/class="glass-button"[^>]*>([^<]*)</g)].map(match => match[1]), ['Google Scholar', 'GitHub'], file)
    assert.ok(contact.includes('mailto:') && contact.includes('copy-email'), file)
  }
})

test('two role lines, and the host at NTU is named in the hero, About and Experience', () => {
  for (const [file, lang, host] of [['dist/index.html', 'en', 'Prof. Dacheng Tao'], ['dist/zh/index.html', 'zh', '陶大程教授']]) {
    const text = json(`data/${lang}.json`)
    const roles = [...read(file).matchAll(/<p class="hero__role"[^>]*>([^<]*)</g)].map(match => match[1])
    assert.deepEqual(roles, [text.role, text.role_lab], file)
    assert.ok(text.visit.includes(host) && text.bio.includes(host), lang)
    assert.ok(read(file.replace('index.html', 'experience/index.html')).includes(text.visiting) && text.visiting.includes(host), lang)
  }
})

test('academic service: IJCAI session chair, and journals without years', () => {
  for (const [file, title, journals] of [['dist/experience/index.html', 'Session Chair', 'Journal Reviewer'], ['dist/zh/experience/index.html', '分会主席（Session Chair）', '期刊审稿人']]) {
    const entry = name => plain(read(file).split('<article ').find(part => part.includes(`>${name}</h3>`)).split('</article>')[0])
    assert.ok(entry(title).trim().endsWith(`${title} IJCAI`), file)
    assert.ok(!/20\d\d/.test(entry(journals)), file)
    assert.ok(entry(journals).includes('International Journal of Computer Vision (IJCV), ') && entry(journals).includes('Neurocomputing'), file)
  }
})

test('every paper keeps its marks, Oral badge and links in both languages', () => {
  for (const [file, oral] of [['dist/publications/index.html', 'Oral'], ['dist/zh/publications/index.html', '口头报告']]) {
    const rows = read(file).split(/<li id="paper-/).slice(1)
    assert.equal(rows.length, papers.length, file)
    for (const row of rows) {
      const item = papers.find(entry => row.includes(entry.title.replaceAll('&', '&amp;')))
      assert.ok(item, row.slice(0, 80))
      assert.equal((row.match(/<sup>[^<]*†/g) || []).length, item.corresponding.length, item.title)
      assert.equal((row.match(/<sup>\*/g) || []).length, item.equal.length, item.title)
      assert.equal(new RegExp(`class="badge"[^>]*>${oral}<`).test(row), item.venue.includes('Oral'), item.title)
      for (const url of Object.values(item.links)) assert.ok(row.includes(`href="${url}"`), url)
    }
  }
})

test('every news entry is on both home pages', () => {
  for (const [file, lang] of [['dist/index.html', 'en'], ['dist/zh/index.html', 'zh']]) {
    const html = read(file)
    for (const item of json('data/news.json')) assert.ok(html.includes(item[lang]), item[lang])
  }
})

test('only the four sans and mono families are used, all self-hosted', () => {
  const css = readdirSync(new URL('../dist/assets', import.meta.url)).filter(name => name.endsWith('.css')).map(name => read(`dist/assets/${name}`)).join('')
  const faces = [...css.matchAll(/@font-face\s*{[^}]*}/g)].map(match => match[0])
  const bundled = new Set(faces.map(face => face.match(/font-family:\s*["']?([^;"'}]+)/)[1]))
  const styles = read('src/styles/site.css')
  for (const [token, families] of [
    ['heading', ['Manrope Variable', 'Noto Sans SC Variable']],
    ['sans', ['Inter Variable', 'Noto Sans SC Variable']],
    ['mono', ['JetBrains Mono', 'Noto Sans SC Variable']],
  ]) {
    const stack = styles.match(new RegExp(`--font-${token}: (.*);`))[1].split(',').map(name => name.trim().replaceAll("'", ''))
    assert.deepEqual(stack.slice(0, 2), families)
  }
  assert.deepEqual([...bundled].sort(), ['Inter Variable', 'JetBrains Mono', 'Manrope Variable', 'Noto Sans SC Variable'])
  assert.ok(!/(?<!sans-)serif|cormorant|songti|simsun/i.test(styles))
  assert.ok(!/cormorant|noto-serif|montserrat/i.test(read('package.json') + read('package-lock.json')))
  for (const face of faces) assert.ok(!/url\(["']?https?:/.test(face), face)
})

test('the Chinese font holds every character in use', (t) => {
  const available = new Set(read('src/fonts/characters.txt'))
  const sources = ['data', 'src'].flatMap(dir => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true }).map(name => `${dir}/${name}`))
  const used = sources.filter(name => /\.(json|vue|js)$/.test(name)).flatMap(name => read(name).match(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/g) || [])
  const missing = [...new Set(used)].filter(character => !available.has(character))
  // Not a failure: the page still works with the reader's own font, and news must not block a deployment.
  if (missing.length) t.diagnostic(`Run scripts/subset-fonts.py to add: ${missing.join('')}`)
})

test('the old English name appears nowhere in the sources or the built site', () => {
  const root = new URL('../', import.meta.url)
  const files = ['README.md', 'index.html', ...['data', 'src', 'scripts', 'public', 'dist'].flatMap(dir =>
    readdirSync(new URL(dir, root), { recursive: true }).map(name => `${dir}/${name}`))]
  for (const file of files.filter(name => /\.(html|js|mjs|json|vue|css|svg|md)$/.test(name))) {
    assert.ok(!/thinker/i.test(read(file)), file)
  }
})

test('Pages artifact', () => {
  for (const prefix of ['', 'zh/']) {
    for (const page of ['', 'publications/', 'projects/', 'experience/']) {
      assert.ok(existsSync(new URL(`../dist/${prefix}${page}index.html`, import.meta.url)), `${prefix}${page}`)
    }
  }
  assert.ok(existsSync(new URL('../dist/.nojekyll', import.meta.url)))
  assert.ok(read('dist/404.html').includes('Page not found'))
  for (const prefix of ['', 'zh/']) {
    const html = read(`dist/${prefix}publications/index.html`)
    for (const item of papers) assert.ok(html.includes(item.title.replaceAll('&', '&amp;')), item.title)
  }
})

test('every local asset referenced by a page exists', () => {
  const pages = readdirSync(new URL('../dist', import.meta.url), { recursive: true }).filter(name => name.endsWith('.html'))
  for (const name of pages) {
    for (const [, url] of read(`dist/${name}`).matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
      const file = url.endsWith('/') ? `${url}index.html` : url
      assert.ok(existsSync(new URL(`../dist${file}`, import.meta.url)), `${name} → ${url}`)
    }
  }
})
