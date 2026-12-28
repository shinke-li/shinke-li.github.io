// Run after `npm run build`: checks the verified facts and the Pages artifact.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const json = file => JSON.parse(read(file))
const papers = json('data/publications.json')
const paper = prefix => papers.find(item => item.title.startsWith(prefix))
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

test('name, titles and About facts', () => {
  const home = read('dist/index.html')
  const zh = read('dist/zh/index.html')
  assert.ok(home.includes('<title>LI Xinke · City University of Hong Kong</title>'))
  assert.ok(zh.includes('<title>李欣科 · LI Xinke · 香港城市大学</title>'))
  assert.match(home, /<h1[^>]*>LI Xinke <span class="hero__alias" lang="zh-CN"[^>]*>李欣科<\/span>/)
  assert.match(zh, /<h1[^>]*>李欣科 <span class="hero__alias" lang="en"[^>]*>LI Xinke<\/span>/)
  for (const text of ['20+ CCF-A papers', '12 as first or corresponding author', 'four oral presentations', 'ECCV']) {
    assert.ok(home.includes(text), text)
  }
  for (const text of ['CCF-A 类论文 20 余篇', '第一作者或通讯作者论文 12 篇', '4 篇为顶会口头报告', 'ECCV']) {
    assert.ok(zh.includes(text), text)
  }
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

test('Latest Works: three full-bleed cards led by LLScenes, with every link', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const works = html.split('<article class="work-card').slice(1).map(part => part.split('</article>')[0])
    const names = ['LLScenes', 'Scene-to-Scene', 'OmniRoam']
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

test('mission card: About label, biography and the four counts', () => {
  for (const [file, lang] of homes) {
    const card = read(file).match(/<article class="mission-card".*?<\/article>/s)[0]
    const text = json(`data/${lang}.json`)
    assert.ok(card.includes('class="mission-card__canvas"') && card.includes('class="mission-card__shine"'), file)
    assert.equal(card.match(/<h2 id="about"[^>]*>([^<]*)</)[1], lang === 'en' ? 'About' : '关于我', file)
    for (const key of ['bio', 'adjunct', 'background', 'record']) assert.ok(card.includes(text[key]), `${file} ${key}`)
    assert.deepEqual([...card.matchAll(/<dd[^>]*>(.*?)<\/dd>/g)].map(match => match[1]), ['20+', '12', '4', String(papers.length)], file)
  }
})

test('no slogans: the hero goes from the name to the role, the card from its label to the counts', () => {
  for (const [file, lang] of homes) {
    const html = read(file)
    const text = json(`data/${lang}.json`)
    for (const key of ['statement', 'vision', 'vision_label']) assert.ok(!(key in text), key)
    const plain = html.replace(/<(script|style).*?<\/\1>/gs, '').replace(/<!--.*?-->/gs, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    assert.ok(plain.includes(`${text.name} ${text.alias} ${text.role} ${text.grap_place} ${text.visit}`), file)
    assert.ok(plain.includes(`${text.about} ${text.stats[0][1]} ${text.stats[0][0]}`), file)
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
    assert.deepEqual(shown.map(items => items.length), [4, 4, 3], file)
    // BreathAI is a project; everything else must be one of the verified publications.
    assert.equal(shown[2].shift().title, 'BreathAI')
    for (const { url, title } of shown.flat()) assert.equal(papers.find(item => item.title === title)?.links.Paper, url, title)
  }
})

test('all external links are still there', () => {
  const urls = new Set(readdirSync(new URL('../dist', import.meta.url), { recursive: true }).filter(name => name.endsWith('.html'))
    .flatMap(name => [...read(`dist/${name}`).matchAll(/<a[^>]*href=["'](https?:\/\/[^"']+)["']/g)].map(match => match[1])))
  assert.equal(urls.size, 78)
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
      assert.equal((row.match(/‡<\/sup>/g) || []).length, item.shared.length, item.title)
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
    ['mono', ['JetBrains Mono Variable', 'Noto Sans SC Variable']],
  ]) {
    const stack = styles.match(new RegExp(`--font-${token}: (.*);`))[1].split(',').map(name => name.trim().replaceAll("'", ''))
    assert.deepEqual(stack.slice(0, 2), families)
  }
  assert.deepEqual([...bundled].sort(), ['Inter Variable', 'JetBrains Mono Variable', 'Manrope Variable', 'Noto Sans SC Variable'])
  assert.ok(!/(?<!sans-)serif|cormorant|songti|simsun/i.test(styles))
  assert.ok(!/cormorant|noto-serif|montserrat/i.test(read('package.json') + read('package-lock.json')))
  for (const face of faces) assert.ok(!/url\(["']?https?:/.test(face), face)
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
