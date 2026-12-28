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
      <nav ref="navRef" class="site-navbar" aria-label="Primary navigation">
        <div class="personal-wrapper nav-layout">
          <div class="nav-brand">
            <a class="nav-logo" href="https://lllab.org" aria-label="Visit LLLab">
              <img src="/media/lllab-logo-light.png" alt="LLLab logo" width="128" height="128" />
            </a>
            <a class="nav-name" :href="tabHref(enabledTabs[0])" @click="navigateTab($event, enabledTabs[0])">{{ siteDocument.site.name }}</a>
          </div>

          <div class="nav-links" :class="{ 'mobile-show': mobileOpen }">
            <a
              v-for="tab in enabledTabs"
              :key="tab.id"
              :href="tabHref(tab)"
              :class="['nav-link', { active: selectedTab?.id === tab.id }]"
              :aria-current="selectedTab?.id === tab.id ? 'page' : undefined"
              @click="navigateTab($event, tab)"
            >{{ tab.label }}</a>
          </div>

          <a
            class="nav-language"
            :href="otherLanguageHref"
            :lang="otherLang === 'zh' ? 'zh-CN' : 'en'"
            :hreflang="otherLang === 'zh' ? 'zh-CN' : 'en'"
            @click="switchLanguage"
          >{{ otherLang === 'zh' ? '中文' : 'EN' }}</a>

          <button
            class="nav-mobile-trigger"
            :class="{ 'is-open': mobileOpen }"
            type="button"
            :aria-expanded="mobileOpen"
            :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
            @click.stop="mobileOpen = !mobileOpen"
          >
            <span class="nav-mobile-trigger-icons" aria-hidden="true">
              <Menu class="nav-mobile-icon nav-mobile-icon-menu" :size="20" :stroke-width="1.75" />
              <X class="nav-mobile-icon nav-mobile-icon-close" :size="20" :stroke-width="1.75" />
            </span>
          </button>
        </div>
      </nav>

      <Transition name="page-fade" mode="out-in">
        <main
          :key="`${lang}-${selectedTab?.id}`"
          class="personal-main"
          :class="{ 'home-page': selectedTab?.is_home }"
        >
          <div v-if="selectedTab?.is_home" class="info-banner">
            <div class="personal-wrapper profile-wrapper">
              <div class="profile-copy">
                <h1>{{ siteDocument.site.name }} <span class="profile-alias" :lang="otherLang === 'zh' ? 'zh-CN' : 'en'">{{ siteDocument.site.alias }}</span></h1>
                <p class="profile-role">{{ siteDocument.site.title }}</p>
                <p class="profile-affiliation">{{ siteDocument.site.affiliation }}</p>
                <p class="profile-status">{{ siteDocument.site.status }}</p>
                <ProfileLinks :key="lang" :site="siteDocument.site" />
              </div>
              <img
                v-if="siteDocument.site.avatar_url"
                :src="siteDocument.site.avatar_url"
                :alt="siteDocument.site.name"
                class="profile-avatar"
                width="1249"
                height="1249"
                fetchpriority="high"
              />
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
                  <h2>{{ section.title }}</h2>
                  <a
                    v-if="section.more"
                    class="section-more"
                    :href="section.more.url"
                    @click="navigate($event, section.more.url)"
                  >{{ section.more.label }}</a>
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
                      <WorksSection v-else-if="section.type === 'works'" :items="section.items" />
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
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
const notFound = computed(() => !route.meta.lang)
const lang = computed(() => route.meta.lang || 'en')
const siteDocument = computed(() => documents[lang.value])
const otherLang = computed(() => lang.value === 'en' ? 'zh' : 'en')
const labels = computed(() => lang.value === 'zh'
  ? { collapse: '收起', expand: '展开', copy: '复制邮箱地址', copied: '已复制邮箱地址', email: '发送邮件至' }
  : { collapse: 'Collapse', expand: 'Expand', copy: 'Copy email address', copied: 'Email copied', email: 'Email' })
const enabledTabs = computed(() => siteDocument.value.tabs)
const selectedTab = computed(() => enabledTabs.value.find(tab => tab.id === route.meta.tab) || enabledTabs.value[0])
const otherLanguageHref = computed(() => tabPath(otherLang.value, documents[otherLang.value].tabs.find(tab => tab.id === selectedTab.value.id)))
// All rich text comes from this repository's own data files.
const safeHtml = (value) => value || ''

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

function handleDocumentPointer(event) {
  if (mobileOpen.value && !navRef.value?.contains(event.target)) mobileOpen.value = false
}
function handleKeydown(event) { if (event.key === 'Escape') mobileOpen.value = false }
function handleResize() {
  if (!window.matchMedia('(max-width: 720px)').matches) mobileOpen.value = false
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
        class: `profile-social-button profile-slot-${key}`,
        href: props.site.social_links[key],
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': label,
        title: label,
      }, [h(icon, { size: 18, 'stroke-width': 1.75, 'aria-hidden': 'true' })]))),
      props.site.email ? h('div', { class: 'profile-contact-links' }, [h('a', {
        class: 'profile-email-button profile-slot-email',
        href: `mailto:${props.site.email}`,
        'aria-label': `${labels.value.email} ${props.site.email}`,
        title: props.site.email,
      }, [
        h(Mail, { size: 18, 'stroke-width': 1.75, 'aria-hidden': 'true' }),
        h('span', { class: 'profile-email-text' }, props.site.email),
      ]), h('button', {
        class: 'profile-social-button profile-copy-button profile-slot-copy',
        type: 'button',
        'aria-label': copied.value ? labels.value.copied : labels.value.copy,
        title: copied.value ? labels.value.copied : labels.value.copy,
        onClick: copy,
      }, [h(copied.value ? Check : Copy, { size: 18, 'stroke-width': 1.75, 'aria-hidden': 'true' })]),
      ]) : null,
    ])
  },
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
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
    const newsDate = (date) => {
      const [year, month] = date.split('-')
      return props.locale === 'zh-CN' ? `${year}.${month}` : `${MONTHS[month - 1]} ${year}`
    }
    const newsCard = item => h('article', { class: 'news-card' }, [
      h('time', { class: 'news-date meta-text', datetime: item.date.slice(0, 7) }, newsDate(item.date)),
      h('div', { class: 'news-content rich-text-output personal-rich-text', innerHTML: safeHtml(item.content_html) }),
    ])
    return () => h('div', { class: 'news-list' }, groups.value.length
      ? groups.value.flatMap(([year, items], index) => {
        if (index === 0) return [h('div', { class: 'news-year-content' }, items.map(newsCard))]
        const isOpen = openYears.value.has(year)
        return [
          h('div', { class: 'section-heading news-year-heading', key: `heading-${year}` }, [
            h('h3', { class: 'news-year' }, year),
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

const venueLine = item => [item.venue, item.year].filter(Boolean).join(' · ')

const WorksSection = defineComponent({
  props: { items: { type: Array, default: () => [] } },
  setup(props) {
    return () => h('div', { class: 'works-grid' }, props.items.map(item => h('article', { class: 'work-card' }, [
      h('div', { class: 'work-cover' }, [h('img', { src: item.image_url, alt: item.title })]),
      h('div', { class: 'work-body' }, [
        h('p', { class: 'work-venue meta-text' }, venueLine(item)),
        h('h3', { class: 'work-title', lang: 'en' }, item.title),
        h('p', { class: 'work-description' }, item.description),
        h('div', { class: 'work-links' }, item.actions.map(action => h('a', {
          href: action.url,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, action.label))),
      ]),
    ])))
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
              h('h3', { class: 'card-title', lang: 'en' }, item.title),
              item.authors ? h('div', { class: 'research-authors rich-text-output personal-rich-text', innerHTML: safeHtml(item.authors) }) : null,
              (item.venue || item.year || item.badge) ? h('p', { class: 'research-venue meta-text' }, [
                h('span', venueLine(item)),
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
          h('h3', { class: 'card-title' }, item.title),
          item.period ? h('p', { class: 'card-period meta-text' }, item.period) : null,
          item.subtitle ? h('p', { class: 'card-subtitle' }, item.subtitle) : null,
          item.content_html ? h('div', { class: 'card-content rich-text-output personal-rich-text', innerHTML: safeHtml(item.content_html) }) : null,
          h(ActionLinks, { items: item.links }),
        ]),
      ]))
      : h('p', { class: 'empty-copy' }, 'No entries yet.'))
  },
})

watch([lang, () => selectedTab.value?.id], applyMetadata)

onMounted(() => {
  applyMetadata()
  window.addEventListener('resize', handleResize)
  document.addEventListener('click', handleRichTextLink)
  document.addEventListener('pointerdown', handleDocumentPointer)
  document.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('click', handleRichTextLink)
  document.removeEventListener('pointerdown', handleDocumentPointer)
  document.removeEventListener('keydown', handleKeydown)
})
</script>
