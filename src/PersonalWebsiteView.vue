<template>
  <div class="personal-site">
    <div v-if="notFound" class="personal-state-screen">
      <div>
        <h1>Page not found</h1>
        <p lang="zh-CN">页面未找到</p>
        <a href="/">Home</a> · <a href="/zh/" lang="zh-CN">中文主页</a>
      </div>
    </div>

    <template v-else>
      <nav
        ref="navRef"
        class="site-navbar"
        :class="{ 'nav-on-dark': navOnDarkBackground }"
        aria-label="Primary navigation"
      >
        <div class="nav-halo" aria-hidden="true"></div>

        <div class="nav-layout">
          <a
            class="glass-panel glass-panel-logo nav-logo"
            href="https://lllab.org"
            aria-label="Visit LLLab"
            @mousemove="updateGlow($event, 48)"
          >
            <span class="nav-glow" aria-hidden="true"></span>
            <span v-if="hasLogo" class="nav-logo__images">
              <img
                v-if="lightLogoUrl"
                :src="lightLogoUrl"
                class="nav-logo__image nav-logo__image--light"
                :class="navOnDarkBackground && darkLogoUrl ? 'is-hidden' : 'is-visible'"
                alt="LLLab logo"
              />
              <img
                v-if="darkLogoUrl"
                :src="darkLogoUrl"
                class="nav-logo__image nav-logo__image--dark"
                :class="navOnDarkBackground || !lightLogoUrl ? 'is-visible' : 'is-hidden'"
                alt=""
                aria-hidden="true"
              />
            </span>
            <span v-else class="nav-logo__fallback">LL</span>
          </a>

          <div
            ref="tabContainerRef"
            class="glass-panel nav-tabs-panel"
            :class="{ 'mobile-show': mobileOpen }"
            @mousemove="updateGlow($event, 74)"
          >
            <span class="nav-glow" aria-hidden="true"></span>
            <span
              v-if="activePillReady"
              class="active-tab-pill"
              :class="{
                'is-moving': isPillMoving,
                'is-moving-forward': isPillMoving && pillDirection === 'forward',
                'is-moving-backward': isPillMoving && pillDirection === 'backward',
              }"
              :style="activeIndicatorStyle"
              aria-hidden="true"
            ></span>
            <div class="navbar-nav">
              <a
                v-for="tab in enabledTabs"
                :key="tab.id"
                :href="tabHref(tab)"
                :class="['nav-link', { active: selectedTab?.id === tab.id }]"
                  :aria-current="selectedTab?.id === tab.id ? 'page' : undefined"
                @click="navigateTab($event, tab)"
              >
                <span>{{ tab.label }}</span>
              </a>
            </div>
          </div>

          <a
            class="glass-panel glass-panel-logo nav-language"
            :href="otherLanguageHref"
            :lang="otherLang === 'zh' ? 'zh-CN' : 'en'"
            :hreflang="otherLang === 'zh' ? 'zh-CN' : 'en'"
            @click="switchLanguage"
            @mousemove="updateGlow($event, 48)"
          >
            <span class="nav-glow" aria-hidden="true"></span>
            <span class="nav-language__text">{{ otherLang === 'zh' ? '中文' : 'EN' }}</span>
          </a>
        </div>

        <button
          class="glass-panel glass-panel-logo nav-mobile-trigger"
          :class="{ 'is-open': mobileOpen }"
          type="button"
          :aria-expanded="mobileOpen"
          :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
          @click.stop="mobileOpen = !mobileOpen"
          @mousemove="updateGlow($event, 48)"
        >
          <span class="nav-glow" aria-hidden="true"></span>
          <span class="nav-mobile-trigger-icons" aria-hidden="true">
            <Menu class="nav-mobile-icon nav-mobile-icon-menu" :size="20" :stroke-width="1.75" />
            <X class="nav-mobile-icon nav-mobile-icon-close" :size="20" :stroke-width="1.75" />
          </span>
        </button>
      </nav>

      <Transition name="page-fade" mode="out-in" @after-enter="scheduleNavToneUpdate">
        <main
          :key="`${lang}-${selectedTab?.id}`"
          class="personal-main"
          :class="{ 'without-info-banner': !selectedTab?.is_home, 'home-page': selectedTab?.is_home }"
        >
          <div
            v-if="selectedTab?.is_home"
            ref="infoBannerRef"
            class="info-banner"
            :style="heroBackgroundStyle"
          >
            <div class="background-filter" :class="{ 'hero-dark': heroIsDark }">
              <div class="personal-wrapper profile-wrapper">
                <div class="profile-copy">
                  <h1>{{ siteDocument.site.name }} <span class="profile-alias">{{ siteDocument.site.alias }}</span></h1>
                  <h4 v-if="profileTitle">{{ profileTitle }}</h4>
                  <h4 v-if="profileInstitution">{{ profileInstitution }}</h4>
                  <p class="profile-status">{{ siteDocument.site.department }}<br />{{ siteDocument.site.status }}</p>
                  <ProfileLinks :key="lang" :site="siteDocument.site" />
                </div>
                <img
                  v-if="siteDocument.site.avatar_url"
                  :src="siteDocument.site.avatar_url"
                  :alt="siteDocument.site.name"
                  class="profile-avatar"
                  width="640"
                  height="640"
                  fetchpriority="high"
                />
              </div>
            </div>
          </div>

          <div class="personal-wrapper page-content">
            <div class="tab-content">
              <section
                v-for="(section, sectionIndex) in selectedTab?.sections || []"
                :key="section.id"
                class="section-block"
              >
                <header class="section-heading">
                  <h4>{{ section.title }}</h4>
                  <button
                    v-if="isCollapsibleSection(section, sectionIndex)"
                    class="collapse-button"
                    type="button"
                    :aria-expanded="sectionIsOpen(section.id)"
                    :aria-label="`${sectionIsOpen(section.id) ? labels.collapse : labels.expand} ${section.title}`"
                    @click="toggleSection(section.id)"
                  >
                    <BIconArrowsCollapse v-if="sectionIsOpen(section.id)" aria-hidden="true" />
                    <BIconArrowsExpand v-else aria-hidden="true" />
                  </button>
                </header>

                <Transition name="section-collapse">
                  <div v-show="sectionIsOpen(section.id)" class="section-panel">
                    <div class="section-panel__content">
                      <div
                        v-if="section.type === 'rich_text'"
                        class="rich-text-output personal-rich-text"
                        v-html="safeHtml(section.content_html)"
                      ></div>
                      <NewsSection v-else-if="section.type === 'news'" :items="section.items" :locale="siteDocument.lang" />
                      <ResearchSection v-else-if="section.type === 'research'" :items="section.items" />
                      <CardsSection v-else :items="section.items" />
                    </div>
                  </div>
                </Transition>
              </section>
            </div>

            <footer class="personal-footer">
              <div>Website Designed by &copy; 2026 LLLab.</div>
              <div class="personal-footer__links" aria-label="Legal links">
                <a href="https://lllab.org/privacy-policy">Privacy</a>
                <span aria-hidden="true">·</span>
                <a href="https://lllab.org/terms-of-use">Terms</a>
                <span aria-hidden="true">·</span>
                <a href="https://lllab.org/code-of-conduct">Code</a>
              </div>
            </footer>
          </div>
        </main>
      </Transition>
    </template>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BIconArrowsCollapse, BIconArrowsExpand } from 'bootstrap-icons-vue'
import {
  Check, Code2, Copy, Database, ExternalLink, FileText, Github, GraduationCap,
  Link2, Linkedin, Mail, Menu, ScrollText, Video, X,
} from 'lucide-vue-next'
import { documents, tabPath } from './document.js'

defineOptions({ name: 'PersonalWebsiteView' })

const route = useRoute()
const router = useRouter()
const mobileOpen = ref(false)
const closedSections = ref(new Set())
const navRef = ref(null)
const tabContainerRef = ref(null)
const infoBannerRef = ref(null)
const heroIsDark = ref(false)
const navOnDarkBackground = ref(false)
const isPillMoving = ref(false)
const pillDirection = ref('none')
const activePillReady = ref(false)
const activeIndicatorStyle = ref({ width: '0px', opacity: 0, transform: 'translate3d(0, 0, 0)' })
const mounted = ref(false)
const notFound = computed(() => !route.meta.lang)
const lang = computed(() => route.meta.lang || 'en')
const siteDocument = computed(() => documents[lang.value])
const otherLang = computed(() => lang.value === 'en' ? 'zh' : 'en')
const labels = computed(() => lang.value === 'zh'
  ? { collapse: '收起', expand: '展开', copy: '复制邮箱地址', copied: '已复制邮箱地址', email: '发送邮件至' }
  : { collapse: 'Collapse', expand: 'Expand', copy: 'Copy email address', copied: 'Email copied', email: 'Email' })
const profileTitle = computed(() => siteDocument.value.site.title)
const profileInstitution = computed(() => siteDocument.value.site.institution)
const enabledTabs = computed(() => siteDocument.value.tabs)
const selectedTab = computed(() => enabledTabs.value.find(tab => tab.id === route.meta.tab) || enabledTabs.value[0])
const otherLanguageHref = computed(() => tabPath(otherLang.value, documents[otherLang.value].tabs.find(tab => tab.id === selectedTab.value.id)))
const lightLogoUrl = '/media/lllab-logo-light.png'
const darkLogoUrl = '/media/lllab-logo-dark.png'
const hasLogo = true
const heroImageSource = computed(() => siteDocument.value.site.hero_background_url || siteDocument.value.site.avatar_url || '')
const heroBackgroundStyle = computed(() => heroImageSource.value ? {
  '--personal-hero-image': `url("${heroImageSource.value}")`,
} : {})

let lastPillX = null
let hasMeasuredPill = false
let pillAnimationTimer
let heroToneRequest = 0
let navToneFrame = null
let navToneImage = null
let navToneImageSource = ''
let navToneCanvas = null
let emailMeasureCanvas = null

// All rich text comes from this repository's own data files.
const safeHtml = (value) => value || ''

function linearColorChannel(value) {
  const channel = value / 255
  return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
}

function loadToneImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const absoluteUrl = new URL(source, window.location.origin)
    if (absoluteUrl.origin !== window.location.origin) {
      image.crossOrigin = 'anonymous'
      image.referrerPolicy = 'no-referrer'
    }
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Hero image could not be inspected'))
    image.src = absoluteUrl.href
  })
}

function getSrgbLuminance(red, green, blue) {
  return red * .299 + green * .587 + blue * .114
}

function sampleHeroBackground(x, y) {
  const image = navToneImage
  const bounds = infoBannerRef.value?.getBoundingClientRect()
  if (
    !selectedTab.value?.is_home
    || !image
    || !bounds?.width
    || !bounds?.height
    || x < bounds.left
    || x > bounds.right
    || y < bounds.top
    || y > bounds.bottom
  ) return null

  const scale = Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight)
  const renderedWidth = image.naturalWidth * scale
  const renderedHeight = image.naturalHeight * scale
  const sourceX = (x - bounds.left + (renderedWidth - bounds.width) / 2) / scale
  const sourceY = (y - bounds.top + (renderedHeight - bounds.height) / 2) / scale
  const sourceRadius = 30 / scale
  const sourceLeft = Math.max(0, sourceX - sourceRadius)
  const sourceTop = Math.max(0, sourceY - sourceRadius)
  const sourceRight = Math.min(image.naturalWidth, sourceX + sourceRadius)
  const sourceBottom = Math.min(image.naturalHeight, sourceY + sourceRadius)

  try {
    navToneCanvas ||= document.createElement('canvas')
    navToneCanvas.width = 10
    navToneCanvas.height = 10
    const context = navToneCanvas.getContext('2d', { willReadFrequently: true })
    if (!context || sourceRight <= sourceLeft || sourceBottom <= sourceTop) return null
    context.clearRect(0, 0, navToneCanvas.width, navToneCanvas.height)
    context.drawImage(
      image,
      sourceLeft,
      sourceTop,
      sourceRight - sourceLeft,
      sourceBottom - sourceTop,
      0,
      0,
      navToneCanvas.width,
      navToneCanvas.height,
    )
    const pixels = context.getImageData(0, 0, navToneCanvas.width, navToneCanvas.height).data
    let red = 0
    let green = 0
    let blue = 0
    let weight = 0
    for (let index = 0; index < pixels.length; index += 4) {
      const alpha = pixels[index + 3] / 255
      if (!alpha) continue
      red += (pixels[index] * alpha + 255 * (1 - alpha))
      green += (pixels[index + 1] * alpha + 255 * (1 - alpha))
      blue += (pixels[index + 2] * alpha + 255 * (1 - alpha))
      weight += 1
    }
    if (!weight) return 255

    // Match the white veil. Sampling a surrounding source area also approximates
    // the avatar fallback's blur without softening custom background images.
    const overlayAlpha = .28
    red = (red / weight) * (1 - overlayAlpha) + 255 * overlayAlpha
    green = (green / weight) * (1 - overlayAlpha) + 255 * overlayAlpha
    blue = (blue / weight) * (1 - overlayAlpha) + 255 * overlayAlpha
    return getSrgbLuminance(red, green, blue)
  } catch {
    return null
  }
}

function parseBackgroundColor(value) {
  const match = value?.match(/rgba?\(([^)]+)\)/)
  if (!match) return null
  const channels = match[1]
    .replace(/\//g, ' ')
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((channel, index) => {
      const parsed = Number.parseFloat(channel)
      if (Number.isNaN(parsed)) return Number.NaN
      if (channel.includes('%')) return index === 3 ? parsed / 100 : parsed * 2.55
      return parsed
    })
  const [red, green, blue, alpha = 1] = channels
  if ([red, green, blue].some(channel => Number.isNaN(channel))) return null
  return { red, green, blue, alpha: Math.min(1, alpha) }
}

function sampleMediaBackground(element, x, y) {
  const bounds = element.getBoundingClientRect()
  const sourceWidth = element instanceof HTMLVideoElement ? element.videoWidth : element.naturalWidth
  const sourceHeight = element instanceof HTMLVideoElement ? element.videoHeight : element.naturalHeight
  if (!bounds.width || !bounds.height || !sourceWidth || !sourceHeight) return null

  const localX = x - bounds.left
  const localY = y - bounds.top
  let sourceX = (localX / bounds.width) * sourceWidth
  let sourceY = (localY / bounds.height) * sourceHeight
  if (window.getComputedStyle(element).objectFit === 'cover') {
    const scale = Math.max(bounds.width / sourceWidth, bounds.height / sourceHeight)
    sourceX = (localX + (sourceWidth * scale - bounds.width) / 2) / scale
    sourceY = (localY + (sourceHeight * scale - bounds.height) / 2) / scale
  }
  sourceX = Math.max(0, Math.min(sourceWidth - 1, sourceX))
  sourceY = Math.max(0, Math.min(sourceHeight - 1, sourceY))

  try {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return null
    context.drawImage(element, Math.floor(sourceX), Math.floor(sourceY), 1, 1, 0, 0, 1, 1)
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
    return alpha < 24 ? null : getSrgbLuminance(red, green, blue)
  } catch {
    return null
  }
}

function samplePageBackground(x, y) {
  const heroSample = sampleHeroBackground(x, y)
  if (heroSample !== null) return heroSample

  for (const element of document.elementsFromPoint(x, y)) {
    if (navRef.value?.contains(element) || element === document.documentElement) continue
    if (element instanceof HTMLImageElement || element instanceof HTMLVideoElement) {
      const mediaSample = sampleMediaBackground(element, x, y)
      if (mediaSample !== null) return mediaSample
    }
    const background = parseBackgroundColor(window.getComputedStyle(element).backgroundColor)
    if (background?.alpha >= .12) {
      const luminance = getSrgbLuminance(background.red, background.green, background.blue)
      return luminance * background.alpha + 255 * (1 - background.alpha)
    }
  }
  return 255
}

async function updateHeroTone() {
  const requestId = ++heroToneRequest
  const source = heroImageSource.value
  if (!source) {
    navToneImage = null
    navToneImageSource = ''
    heroIsDark.value = false
    scheduleNavToneUpdate()
    return
  }
  try {
    if (navToneImageSource !== source) {
      navToneImage = null
      navToneImageSource = source
    }
    const image = navToneImage || await loadToneImage(source)
    if (requestId !== heroToneRequest) return
    navToneImage = image
    const bounds = infoBannerRef.value?.getBoundingClientRect()
    const targetRatio = bounds?.width && bounds?.height ? bounds.width / bounds.height : 16 / 5
    const sourceRatio = image.naturalWidth / image.naturalHeight
    let sourceX = 0
    let sourceY = 0
    let sourceWidth = image.naturalWidth
    let sourceHeight = image.naturalHeight
    if (sourceRatio > targetRatio) {
      sourceWidth = image.naturalHeight * targetRatio
      sourceX = (image.naturalWidth - sourceWidth) / 2
    } else {
      sourceHeight = image.naturalWidth / targetRatio
      sourceY = (image.naturalHeight - sourceHeight) / 2
    }
    const canvas = document.createElement('canvas')
    canvas.width = 48
    canvas.height = 48
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    )
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    let luminance = 0
    let weight = 0
    for (let index = 0; index < pixels.length; index += 4) {
      const alpha = pixels[index + 3] / 255
      if (!alpha) continue
      luminance += (
        .2126 * linearColorChannel(pixels[index])
        + .7152 * linearColorChannel(pixels[index + 1])
        + .0722 * linearColorChannel(pixels[index + 2])
      ) * alpha
      weight += alpha
    }
    const imageLuminance = weight ? luminance / weight : 1
    const filteredLuminance = imageLuminance * .72 + .28
    if (requestId === heroToneRequest) {
      heroIsDark.value = filteredLuminance < .56
      scheduleNavToneUpdate()
    }
  } catch {
    if (requestId === heroToneRequest) {
      navToneImage = null
      heroIsDark.value = false
      scheduleNavToneUpdate()
    }
  }
}

function updateNavTone() {
  navToneFrame = null
  const controls = window.matchMedia('(max-width: 640px)').matches
    ? [navRef.value?.querySelector('.nav-logo'), navRef.value?.querySelector('.nav-mobile-trigger')]
    : [navRef.value?.querySelector('.nav-logo'), tabContainerRef.value]
  const samplePoints = controls
    .filter(Boolean)
    .flatMap((element) => {
      const bounds = element.getBoundingClientRect()
      return [.25, .5, .75].map(horizontalPosition => [
        bounds.left + bounds.width * horizontalPosition,
        bounds.top + bounds.height * .5,
      ])
    })
  const samples = samplePoints.map(([x, y]) => samplePageBackground(x, y))
  if (!samples.length) {
    navOnDarkBackground.value = false
    return
  }
  const darkSamples = samples.filter(luminance => luminance < 126).length
  const averageLuminance = samples.reduce((sum, luminance) => sum + luminance, 0) / samples.length
  navOnDarkBackground.value = darkSamples >= Math.ceil(samples.length * .45) || averageLuminance < 136
}

function scheduleNavToneUpdate() {
  if (navToneFrame !== null) return
  navToneFrame = window.requestAnimationFrame(updateNavTone)
}

function emailTextStyle(value) {
  const email = String(value || '')
  if (!email) return {}
  try {
    emailMeasureCanvas ||= document.createElement('canvas')
    const context = emailMeasureCanvas.getContext('2d')
    if (!context) return {}
    const baseSize = 14
    context.font = `500 ${baseSize}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
    const measuredWidth = context.measureText(email).width
    const fittedSize = Math.max(8, Math.min(baseSize, baseSize * 138 / measuredWidth))
    return {
      fontSize: `${fittedSize.toFixed(2)}px`,
      letterSpacing: fittedSize < 10 ? '-0.015em' : undefined,
    }
  } catch {
    return { fontSize: email.length > 18 ? '12px' : '14px' }
  }
}

const tabHref = (tab) => tabPath(lang.value, tab)
function navigate(event, href) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  mobileOpen.value = false
  router.push(href)
}
const navigateTab = (event, tab) => navigate(event, tabHref(tab))
const switchLanguage = (event) => navigate(event, otherLanguageHref.value)

// Links written inside rich text stay within the single-page app.
function handleRichTextLink(event) {
  const link = event.target.closest?.('.rich-text-output a[href^="/"]')
  if (link) navigate(event, link.getAttribute('href'))
}

function updateGlow(event, size) {
  const panel = event.currentTarget
  const rect = panel.getBoundingClientRect()
  panel.style.setProperty('--glow-size', `${size}px`)
  panel.style.setProperty('--glow-x', `${event.clientX - rect.left}px`)
  panel.style.setProperty('--glow-y', `${event.clientY - rect.top}px`)
}

function updateActivePill(animate = true) {
  const container = tabContainerRef.value
  if (!container || window.matchMedia('(max-width: 640px)').matches) return
  const activeTab = container.querySelector('.nav-link.active')
  if (!activeTab) {
    activePillReady.value = false
    activeIndicatorStyle.value = { width: '0px', opacity: 0, transform: 'translate3d(0, 0, 0)' }
    return
  }
  const tabRect = activeTab.getBoundingClientRect()
  const containerRect = container.getBoundingClientRect()
  if (tabRect.width <= 0 || containerRect.width <= 0) return
  const nextPillX = tabRect.left - containerRect.left
  if (lastPillX !== null && nextPillX !== lastPillX) pillDirection.value = nextPillX > lastPillX ? 'forward' : 'backward'
  activeIndicatorStyle.value = {
    width: `${tabRect.width}px`,
    opacity: 1,
    transform: `translate3d(${nextPillX}px, 0, 0)`,
  }
  activePillReady.value = true
  if (animate && hasMeasuredPill && lastPillX !== nextPillX) {
    isPillMoving.value = false
    clearTimeout(pillAnimationTimer)
    requestAnimationFrame(() => {
      isPillMoving.value = true
      pillAnimationTimer = window.setTimeout(() => { isPillMoving.value = false }, 620)
    })
  }
  hasMeasuredPill = true
  lastPillX = nextPillX
}

function handleDocumentPointer(event) {
  if (mobileOpen.value && !navRef.value?.contains(event.target)) mobileOpen.value = false
}
function handleKeydown(event) { if (event.key === 'Escape') mobileOpen.value = false }
function handleResize() {
  if (!window.matchMedia('(max-width: 640px)').matches) mobileOpen.value = false
  updateActivePill(false)
  scheduleNavToneUpdate()
  if (selectedTab.value?.is_home) updateHeroTone()
}

function isCollapsibleSection(section, index) {
  if (section.type === 'cards') return section.style === 'experience'
  if (section.type !== 'research') return false
  return (selectedTab.value?.sections || []).slice(0, index).some(item => item.type === 'research')
}
function sectionIsOpen(id) { return !closedSections.value.has(id) }
function toggleSection(id) {
  const next = new Set(closedSections.value)
  next.has(id) ? next.delete(id) : next.add(id)
  closedSections.value = next
}

function applyMetadata() {
  if (notFound.value) return
  const { site, lang: locale } = siteDocument.value
  window.document.documentElement.lang = locale
  window.document.title = selectedTab.value.is_home ? site.browser_title : `${selectedTab.value.label} · ${site.browser_title}`
  const meta = window.document.head.querySelector('meta[name="description"]')
  if (meta) meta.content = site.meta_description
}

const ProfileLinks = defineComponent({
  props: { site: { type: Object, required: true } },
  setup(props) {
    const copied = ref(false)
    let timer
    const platforms = [
      ['linkedin', Linkedin, 'LinkedIn'],
      ['github', Github, 'GitHub'],
      ['scholar', GraduationCap, 'Google Scholar'],
    ]
    const entries = computed(() => platforms.filter(([key]) => props.site.social_links?.[key]))
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(props.site.email)
      } catch {
        const textarea = document.createElement('textarea')
        textarea.value = props.site.email
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        textarea.remove()
      }
      copied.value = true
      clearTimeout(timer)
      timer = window.setTimeout(() => { copied.value = false }, 1600)
    }
    onBeforeUnmount(() => clearTimeout(timer))
    return () => h('div', { class: 'profile-links-area', role: 'group', 'aria-label': 'Profile links and email' }, [
      h('div', { class: 'profile-social-links' }, entries.value.map(([key, icon, label]) => h('a', {
          class: `glass-panel glass-panel-logo profile-social-button profile-slot-${key}`,
          href: props.site.social_links[key],
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': label,
          onMousemove: event => updateGlow(event, 48),
        }, [h('span', { class: 'nav-glow', 'aria-hidden': 'true' }),
          h(icon, { class: key === 'linkedin' || key === 'scholar' ? 'profile-line-icon' : '', size: key === 'github' ? 16 : 18, 'stroke-width': 1.75, 'aria-hidden': 'true' })]))),
      props.site.email ? h('div', { class: 'profile-contact-links' }, [h('a', {
        class: 'glass-panel glass-panel-logo profile-email-button profile-slot-email',
        href: `mailto:${props.site.email}`,
        'aria-label': `${labels.value.email} ${props.site.email}`,
        title: props.site.email,
        onMousemove: event => updateGlow(event, 74),
      }, [
        h('span', { class: 'nav-glow', 'aria-hidden': 'true' }),
        h(Mail, { size: 16, 'aria-hidden': 'true' }),
        h('span', {
          class: 'profile-email-text',
          style: mounted.value ? emailTextStyle(props.site.email) : undefined,
        }, props.site.email),
      ]), h('button', {
        class: 'glass-panel glass-panel-logo profile-social-button profile-copy-button profile-slot-copy',
        type: 'button',
        'aria-label': copied.value ? labels.value.copied : labels.value.copy,
        title: copied.value ? labels.value.copied : labels.value.copy,
        onClick: copy,
        onMousemove: event => updateGlow(event, 48),
      }, [h('span', { class: 'nav-glow', 'aria-hidden': 'true' }), h(copied.value ? Check : Copy, { size: 16, 'aria-hidden': 'true' })]),
      ]) : null,
    ])
  },
})

const NewsSection = defineComponent({
  props: { items: { type: Array, default: () => [] }, locale: { type: String, default: 'en' } },
  setup(props) {
    const openYears = ref(new Set())
    const groups = computed(() => Object.entries(
      [...props.items]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .reduce((acc, item) => {
          const year = String(item.date || '').slice(0, 4) || 'Other'
          ;(acc[year] ||= []).push(item)
          return acc
        }, {}),
    ).sort(([a], [b]) => b.localeCompare(a)))
    const toggle = (year) => {
      const next = new Set(openYears.value)
      next.has(year) ? next.delete(year) : next.add(year)
      openYears.value = next
    }
    const newsCard = (item) => {
      const itemDate = new Date(`${item.date}T12:00:00`)
      return h('article', { class: 'news-card' }, [
        h('div', { class: 'news-row' }, [
          h('div', { class: 'news-date' }, [
            h('h4', itemDate.getFullYear()),
            h('h5', { class: 'news-date-month' }, itemDate.toLocaleDateString(props.locale, { month: props.locale === 'zh-CN' ? 'numeric' : 'long' })),
          ]),
          h('div', { class: 'news-content rich-text-output personal-rich-text', innerHTML: safeHtml(item.content_html) }),
        ]),
      ])
    }
    return () => h('div', { class: 'news-list' }, groups.value.length
      ? groups.value.flatMap(([year, items], index) => {
        if (index === 0) return [h('div', { class: 'news-year-content' }, items.map(newsCard))]
        const isOpen = openYears.value.has(year)
        return [
          h('div', { class: 'section-heading news-year-heading', key: `heading-${year}` }, [
            h('h4', { class: 'news-year' }, year),
            h('button', { class: 'collapse-button', type: 'button', 'aria-expanded': isOpen, 'aria-label': `${isOpen ? labels.value.collapse : labels.value.expand} ${year}`, onClick: () => toggle(year) }, [h(isOpen ? BIconArrowsCollapse : BIconArrowsExpand)]),
          ]),
          h('div', { class: ['news-collapse', { 'is-open': isOpen }], key: `news-${year}`, inert: !isOpen }, [h('div', { class: 'news-collapse__content' }, items.map(newsCard))]),
        ]
      })
      : h('p', { class: 'empty-copy' }, 'No news yet.'))
  },
})

const actionIcons = {
  link: Link2,
  paper: FileText,
  code: Code2,
  video: Video,
  project: ExternalLink,
  poster: ScrollText,
  dataset: Database,
}
const ActionLinks = defineComponent({
  props: { items: { type: Array, default: () => [] } },
  setup(props) {
    return () => h('div', { class: 'paper-actions' }, props.items.filter(item => item.url).map(item => h('a', {
      class: 'paper-button',
      href: item.url,
      target: '_blank',
      rel: 'noopener noreferrer',
    }, [h(actionIcons[item.icon] || Link2, { class: 'paper-action-icon', size: 14, 'stroke-width': 1.75 }), h('span', item.label)])))
  },
})

const ResearchSection = defineComponent({
  props: { items: { type: Array, default: () => [] } },
  setup(props) {
    return () => h('div', { class: 'research-list' }, props.items.length
      ? props.items.flatMap((item, index) => [
        h('article', { id: item.anchor, class: ['research-card', { 'research-card--without-image': !item.image_url }] }, [
          h('div', { class: 'research-row' }, [
            item.image_url ? h('div', { class: 'research-media' }, [item.image_url, ...(item.extra_images || [])].map(src => h('img', { src, alt: item.title, loading: 'lazy' }))) : null,
            h('div', { class: 'research-body' }, [
              h('h5', { class: 'card-title' }, item.title),
              item.authors ? h('div', { class: 'research-authors rich-text-output personal-rich-text', innerHTML: safeHtml(item.authors) }) : null,
              (item.venue || item.year || item.badge) ? h('p', { class: 'research-venue' }, [
                (item.venue || item.year) ? h('strong', [item.venue, item.venue && item.year ? ', ' : '', item.year]) : null,
                item.badge ? h('span', { class: 'paper-distinction' }, item.badge) : null,
              ]) : null,
              item.description_html ? h('div', { class: 'research-description rich-text-output personal-rich-text', innerHTML: safeHtml(item.description_html) }) : null,
              h(ActionLinks, { items: item.actions }),
            ]),
          ]),
        ]),
        index < props.items.length - 1 ? h('hr') : null,
      ])
      : h('p', { class: 'empty-copy' }, 'No research entries yet.'))
  },
})

const CardsSection = defineComponent({
  props: { items: { type: Array, default: () => [] } },
  setup(props) {
    return () => h('div', { class: 'card-list' }, props.items.length
      ? props.items.map(item => h('article', { class: 'detail-card' }, [
        h('div', { class: 'detail-card__body' }, [
          h('h5', { class: 'card-title' }, item.title),
          (item.period || item.subtitle || item.location) ? h('p', { class: 'card-meta' }, [
            item.period ? h('small', item.period) : null,
            item.subtitle ? h('small', `${item.period ? ' · ' : ''}${item.subtitle}`) : null,
            item.location ? h('small', `${item.period || item.subtitle ? ' · ' : ''}${item.location}`) : null,
          ]) : null,
          item.content_html ? h('div', { class: 'card-content rich-text-output personal-rich-text', innerHTML: safeHtml(item.content_html) }) : null,
          h(ActionLinks, { items: item.links }),
          item.image_url ? h('img', { class: 'school-logo', src: item.image_url, alt: `${item.title} logo` }) : null,
        ]),
      ]))
      : h('p', { class: 'empty-copy' }, 'No entries yet.'))
  },
})

watch([lang, () => selectedTab.value?.id], () => {
  applyMetadata()
  lastPillX = null
  nextTick(() => {
    updateActivePill(false)
    scheduleNavToneUpdate()
  })
})

onMounted(() => {
  mounted.value = true
  document.documentElement.style.scrollbarGutter = 'auto'
  document.body.style.overflowY = 'auto'
  applyMetadata()
  updateActivePill(false)
  updateHeroTone()
  document.fonts?.ready.then(() => updateActivePill(false))
  window.addEventListener('resize', handleResize)
  window.addEventListener('scroll', scheduleNavToneUpdate, { passive: true })
  document.addEventListener('click', handleRichTextLink)
  document.addEventListener('pointerdown', handleDocumentPointer)
  document.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => {
  heroToneRequest += 1
  clearTimeout(pillAnimationTimer)
  if (navToneFrame !== null) window.cancelAnimationFrame(navToneFrame)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('scroll', scheduleNavToneUpdate)
  document.removeEventListener('click', handleRichTextLink)
  document.removeEventListener('pointerdown', handleDocumentPointer)
  document.removeEventListener('keydown', handleKeydown)
})
</script>
