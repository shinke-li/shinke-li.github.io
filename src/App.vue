<template>
  <main v-if="notFound" class="not-found">
    <p class="mono">404</p>
    <h1>Page not found</h1>
    <p lang="zh-CN">页面未找到</p>
    <p class="text-links"><a href="/">Home</a><a href="/zh/" lang="zh-CN">中文主页</a></p>
  </main>

  <div v-else class="site">
    <SiteNav :doc="doc" :lang="lang" :tab="tab" :other-path="otherPath" :other-locale="otherLocale" />

    <main :key="route.path" class="page" :class="{ 'page--enter': navigated }">
      <component :is="pageComponents[tab.id]" :tab="tab" :doc="doc" />
    </main>

    <footer class="site-footer">
      <div class="wrap site-footer__row">
        <p>Website Designed by &copy; 2026 LLLab.</p>
        <p class="site-footer__links">
          <a href="https://lllab.org/privacy-policy">Privacy</a>
          <a href="https://lllab.org/terms-of-use">Terms</a>
          <a href="https://lllab.org/code-of-conduct">Code</a>
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { documents, tabPath } from './document.js'
import SiteNav from './components/SiteNav.vue'
import HomePage from './pages/HomePage.vue'
import PublicationsPage from './pages/PublicationsPage.vue'
import ProjectsPage from './pages/ProjectsPage.vue'
import ExperiencePage from './pages/ExperiencePage.vue'

const pageComponents = { home: HomePage, publications: PublicationsPage, projects: ProjectsPage, experience: ExperiencePage }

const route = useRoute()
const notFound = computed(() => !route.meta.lang)
const lang = computed(() => route.meta.lang || 'en')
const doc = computed(() => documents[lang.value])
const tab = computed(() => doc.value.tabs.find(item => item.id === route.meta.tab) || doc.value.tabs[0])
const otherLang = computed(() => lang.value === 'en' ? 'zh' : 'en')
const otherLocale = computed(() => documents[otherLang.value].lang)
const otherPath = computed(() => tabPath(otherLang.value, documents[otherLang.value].tabs.find(item => item.id === tab.value.id)))

function applyMetadata() {
  if (notFound.value) return
  const { site, lang: locale } = doc.value
  document.documentElement.lang = locale
  document.title = tab.value.is_home ? site.browser_title : `${tab.value.label} · ${site.browser_title}`
  const meta = document.head.querySelector('meta[name="description"]')
  if (meta) meta.content = site.meta_description
}
onMounted(applyMetadata)
// The first page is already on screen when the script starts; only later ones fade in.
const navigated = ref(false)
watch(() => route.path, () => {
  navigated.value = true
  applyMetadata()
})
</script>
