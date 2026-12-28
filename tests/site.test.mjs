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
