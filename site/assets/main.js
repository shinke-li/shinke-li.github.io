// The interactions of the LLLab member homepage template (PersonalWebsiteView.vue), without Vue:
// tabs with a gliding pill, the phone menu, collapsible sections, the copy button, the glow under the pointer,
// and navigation and hero text that turn light over dark pictures. Everything runs on events only.
const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
const phone = matchMedia('(max-width: 640px)')

const nav = $('.site-navbar')
const tabsPanel = $('.nav-tabs-panel')
const pill = $('.active-tab-pill')
const trigger = $('.nav-mobile-trigger')
const language = $('.nav-language')
const links = $$('.nav-link[href^="#"]')
const pages = $$('.personal-main')
const heroFilter = $('.background-filter')
// The blurred hero background (a CityU campus photo), loaded once more so its colours can be sampled.
const avatar = new Image()
avatar.src = new URL('../media/cityu-campus.webp', $('link[href*="style.css"]').href).href

/* ---------- Tabs ---------- */
let pillX = null
let pillTimer

function movePill(animate) {
  if (phone.matches) return
  const active = $('.nav-link.active')
  const x = active.offsetLeft + active.offsetParent.offsetLeft
  const moved = animate && pillX !== null && x !== pillX
  pill.classList.remove('is-moving', 'is-moving-forward', 'is-moving-backward')
  if (moved) {
    const direction = x > pillX ? 'is-moving-forward' : 'is-moving-backward'
    clearTimeout(pillTimer)
    requestAnimationFrame(() => pill.classList.add('is-moving', direction))
    pillTimer = setTimeout(() => pill.classList.remove('is-moving', direction), 620)
  }
  pill.style.width = `${active.getBoundingClientRect().width}px`
  pill.style.transform = `translate3d(${x}px, 0, 0)`
  pill.style.opacity = 1
  pillX = x
}

function showPage(page) {
  for (const item of pages) {
    item.classList.toggle('is-current', item === page)
    item.classList.remove('is-faded')
  }
  scheduleTone()
}

let fadeTimer

// Shows the page that the address names: a tab, or the one holding a #paper-… entry.
function open({ fade = false } = {}) {
  let target = null
  try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))) } catch { /* not a valid address */ }
  const page = target?.closest('.personal-main') || pages[0]
  const current = $('.personal-main.is-current')

  for (const link of links) {
    const active = link.hash === `#${page.id}`
    link.classList.toggle('active', active)
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  language.hash = page === pages[0] ? '' : page.id
  movePill(fade)

  clearTimeout(fadeTimer)
  if (fade && page !== current) {
    current.classList.add('is-faded')
    fadeTimer = setTimeout(() => {
      showPage(page)
      scrollTo(0, 0)
      page.classList.add('is-faded')
      void page.offsetWidth
      page.classList.remove('is-faded')
    }, 220)
    return
  }
  showPage(page)
  if (target && target !== page) {
    const panel = target.closest('.section-panel')
    if (panel?.classList.contains('is-closed')) toggle($(`[aria-controls="${panel.id}"]`))
    target.scrollIntoView()
  }
}

for (const link of links) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setMenu(false)
    if (link.classList.contains('active')) return scrollTo(0, 0)
    history.pushState(null, '', link.hash === '#home' ? location.pathname + location.search : link.hash)
    open({ fade: true })
  })
}
addEventListener('popstate', () => open())
// Folders have no index page when the site is opened from disk.
if (location.protocol === 'file:') language.pathname += 'index.html'

/* ---------- Phone menu ---------- */
const menuLabels = { true: trigger.dataset.close, false: trigger.getAttribute('aria-label') }

function setMenu(isOpen) {
  tabsPanel.classList.toggle('mobile-show', isOpen)
  trigger.classList.toggle('is-open', isOpen)
  trigger.setAttribute('aria-expanded', isOpen)
  trigger.setAttribute('aria-label', menuLabels[isOpen])
}
trigger.addEventListener('click', () => setMenu(!trigger.classList.contains('is-open')))
document.addEventListener('pointerdown', (event) => { if (!nav.contains(event.target)) setMenu(false) })
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false) })

/* ---------- Collapsible sections and news years ---------- */
const [collapseWord, expandWord] = document.documentElement.lang === 'en' ? ['Collapse', 'Expand'] : ['收起', '展开']

function toggle(button) {
  const isOpen = button.getAttribute('aria-expanded') !== 'true'
  const panel = document.getElementById(button.getAttribute('aria-controls'))
  panel.classList.toggle(panel.classList.contains('news-collapse') ? 'is-open' : 'is-closed')
  button.setAttribute('aria-expanded', isOpen)
  button.setAttribute('aria-label', `${isOpen ? collapseWord : expandWord} ${button.dataset.title}`)
  $('use', button).setAttribute('href', isOpen ? '#i-collapse' : '#i-expand')
}
for (const button of $$('.collapse-button')) button.addEventListener('click', () => toggle(button))

/* ---------- Copy the email address ---------- */
const copyButton = $('.profile-copy-button')
const copyLabel = copyButton.title
let copyTimer

function showCopied(done) {
  $('use', copyButton).setAttribute('href', done ? '#i-check' : '#i-copy')
  copyButton.title = done ? copyButton.dataset.copied : copyLabel
  copyButton.setAttribute('aria-label', copyButton.title)
}
copyButton.addEventListener('click', async () => {
  const { email } = copyButton.dataset
  try {
    await navigator.clipboard.writeText(email)
  } catch {
    const field = Object.assign(document.createElement('textarea'), { value: email })
    field.style.cssText = 'position:fixed;opacity:0'
    document.body.append(field)
    field.select()
    document.execCommand('copy')
    field.remove()
  }
  showCopied(true)
  clearTimeout(copyTimer)
  copyTimer = setTimeout(showCopied, 1600, false)
})

/* ---------- Glow under the pointer ---------- */
for (const panel of $$('.glass-panel')) {
  const size = panel.matches('.nav-tabs-panel, .profile-email-button') ? 74 : 48
  panel.style.setProperty('--glow-size', `${size}px`)
  panel.addEventListener('mousemove', (event) => {
    const box = panel.getBoundingClientRect()
    panel.style.setProperty('--glow-x', `${event.clientX - box.left}px`)
    panel.style.setProperty('--glow-y', `${event.clientY - box.top}px`)
  })
}

/* ---------- Light text over dark pictures ---------- */
const canvas = document.createElement('canvas')
const context = canvas.getContext('2d', { willReadFrequently: true })
// Opacity of the white layer over the hero picture, from the stylesheet.
const veil = () => Number(getComputedStyle(heroFilter).backgroundColor.match(/[\d.]+/g)[3])

// Average of `measure` over part of a picture, transparent pixels counted as white; null if it cannot be read (file://).
function averageOf(measure, image, x, y, width, height) {
  try {
    canvas.width = canvas.height = 24
    context.fillStyle = '#fff'
    context.fillRect(0, 0, 24, 24)
    context.drawImage(image, x, y, width, height, 0, 0, 24, 24)
    const { data } = context.getImageData(0, 0, 24, 24)
    let sum = 0
    for (let index = 0; index < data.length; index += 4) sum += measure(data[index], data[index + 1], data[index + 2])
    return sum / 576
  } catch {
    return null
  }
}
const brightness = (red, green, blue) => red * .299 + green * .587 + blue * .114
const linear = value => (value <= 10.31 ? value / 3294.6 : ((value / 255 + .055) / 1.055) ** 2.4)
const luminance = (red, green, blue) => linear(red) * .2126 + linear(green) * .7152 + linear(blue) * .0722

// The part of an object-fit: cover picture around a point of its box.
function coveredArea(image, box, x, y, radius) {
  const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight)
  const centerX = (x - box.left + (image.naturalWidth * scale - box.width) / 2) / scale
  const centerY = (y - box.top + (image.naturalHeight * scale - box.height) / 2) / scale
  const left = Math.max(0, centerX - radius / scale)
  const top = Math.max(0, centerY - radius / scale)
  return [left, top,
    Math.max(1, Math.min(image.naturalWidth, centerX + radius / scale) - left),
    Math.max(1, Math.min(image.naturalHeight, centerY + radius / scale) - top)]
}

function brightnessAt(x, y) {
  const heroBox = heroFilter.getBoundingClientRect()
  if (heroBox.width && y >= heroBox.top && y <= heroBox.bottom) {
    const value = averageOf(brightness, avatar, ...coveredArea(avatar, heroBox, x, y, 30))
    if (value !== null) return value * (1 - veil()) + 255 * veil()
  }
  for (const element of document.elementsFromPoint(x, y)) {
    if (nav.contains(element)) continue
    if (element instanceof HTMLImageElement && element.complete && element.naturalWidth) {
      const value = averageOf(brightness, element, ...coveredArea(element, element.getBoundingClientRect(), x, y, 1))
      if (value !== null) return value
    }
    const [red, green, blue, alpha = 1] = (getComputedStyle(element).backgroundColor.match(/[\d.]+/g) || []).map(Number)
    if (alpha >= .12 && blue !== undefined) return brightness(red, green, blue) * alpha + 255 * (1 - alpha)
  }
  return 255
}

let toneFrame = null

function updateTone() {
  toneFrame = null
  const samples = [$('.nav-logo'), phone.matches ? trigger : tabsPanel].flatMap((element) => {
    const box = element.getBoundingClientRect()
    return [.25, .5, .75].map(part => brightnessAt(box.left + box.width * part, box.top + box.height / 2))
  })
  const dark = samples.filter(value => value < 126).length
  const average = samples.reduce((sum, value) => sum + value, 0) / samples.length
  nav.classList.toggle('nav-on-dark', dark >= Math.ceil(samples.length * .45) || average < 136)
}
function scheduleTone() {
  toneFrame ??= requestAnimationFrame(updateTone)
}

function updateHeroTone() {
  const box = heroFilter.getBoundingClientRect()
  if (!box.width || !avatar.naturalWidth) return
  const scale = Math.max(box.width / avatar.naturalWidth, box.height / avatar.naturalHeight)
  const width = box.width / scale
  const height = box.height / scale
  const value = averageOf(luminance, avatar, (avatar.naturalWidth - width) / 2, (avatar.naturalHeight - height) / 2, width, height)
  if (value !== null) heroFilter.classList.toggle('hero-dark', value * (1 - veil()) + veil() < .56)
}

/* ---------- Start ---------- */
open()
document.fonts.ready.then(() => movePill(false))
avatar.decode().then(() => {
  updateHeroTone()
  scheduleTone()
}, () => {})
addEventListener('scroll', scheduleTone, { passive: true })
addEventListener('resize', () => {
  if (!phone.matches) setMenu(false)
  movePill(false)
  updateHeroTone()
  scheduleTone()
})

// Portrait styles: the first image loads with the page, the other three after it, then fade every 4.5 s.
;(() => {
  const stage = document.querySelector('.portrait-stage')
  if (!stage) return
  const imgs = [...stage.querySelectorAll('.portrait-stage__img')]
  let index = 0
  let timer = null
  const show = next => {
    imgs[index].classList.remove('is-active')
    index = next % imgs.length
    imgs[index].classList.add('is-active')
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = () => { if (!still && !timer) timer = setInterval(() => show(index + 1), 4500) }
  const stop = () => { clearInterval(timer); timer = null }
  addEventListener('load', () => {
    imgs.forEach(img => { if (img.dataset.src) img.src = img.dataset.src })
    start()
  })
  stage.addEventListener('click', () => { stop(); show(index + 1); start() })
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()))
})()
