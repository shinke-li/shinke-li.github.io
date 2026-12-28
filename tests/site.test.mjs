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
  assert.match(home, /<h1[^>]*>LI Xinke <span class="profile-alias" lang="zh-CN"[^>]*>李欣科<\/span>/)
  assert.match(zh, /<h1[^>]*>李欣科 <span class="profile-alias" lang="en"[^>]*>LI Xinke<\/span>/)
  for (const text of ['20+ CCF-A papers', '12 as first or corresponding author', 'four oral presentations', 'ECCV']) {
    assert.ok(home.includes(text), text)
  }
  for (const text of ['CCF-A 类论文 20 余篇', '第一作者或通讯作者论文 12 篇', '4 篇为顶会口头报告', 'ECCV']) {
    assert.ok(zh.includes(text), text)
  }
})

test('home page layout: works cards, interest tags and counts', () => {
  for (const file of ['dist/index.html', 'dist/zh/index.html']) {
    const html = read(file)
    assert.equal(html.match(/class="work-card"/g).length, 3, file)
    assert.equal(html.match(/<div class="interests">.*?<\/ul>/s)[0].match(/<li>/g).length, 3, file)
    assert.deepEqual([...html.matchAll(/<dd>(.*?)<\/dd>/g)].map(match => match[1]), ['20+', '12', '4', String(papers.length)], file)
  }
})

test('the type families are bundled under the names the styles use', () => {
  const css = readdirSync(new URL('../dist/assets', import.meta.url)).filter(name => name.endsWith('.css')).map(name => read(`dist/assets/${name}`)).join('')
  const bundled = new Set([...css.matchAll(/@font-face\s*{[^}]*?font-family:\s*["']?([^;"'}]+)/g)].map(match => match[1]))
  const styles = read('src/styles/personal.css')
  for (const [token, first] of [['heading', 'Manrope'], ['body', 'Inter'], ['mono', 'JetBrains Mono']]) {
    const stack = styles.match(new RegExp(`--font-${token}: (.*);`))[1].split(',').map(name => name.trim().replaceAll("'", ''))
    assert.deepEqual(stack.slice(0, 2), [first, 'Noto Sans SC Variable'])
    for (const family of stack.slice(0, 2)) assert.ok(bundled.has(family), family)
  }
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
