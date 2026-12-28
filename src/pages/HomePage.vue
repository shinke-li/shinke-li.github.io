<template>
  <section class="overview-hero">
    <SpaceField :marks="tab.marks" />
    <div class="hero wrap">
      <div class="hero__title">
        <h1>{{ site.name }} <span class="hero__alias" :lang="doc.lang === 'en' ? 'zh-CN' : 'en'">{{ site.alias }}</span></h1>
        <p class="hero__statement">{{ site.statement }}</p>
      </div>

      <figure class="portrait">
        <div class="portrait__mount">
          <img :src="site.avatar_url" :alt="site.name" width="1249" height="1249" fetchpriority="high" />
        </div>
      </figure>

      <div class="hero__details">
        <p class="hero__role">{{ site.role }}</p>
        <p>{{ site.affiliation }}</p>
        <p>{{ site.status }}</p>
        <div class="hero__contact">
          <p class="hero__email"><a :href="`mailto:${site.email}`">{{ site.email }}</a><CopyEmail :email="site.email" :ui="doc.ui" /></p>
          <a v-for="item in site.profiles" :key="item.url" class="glass-button" :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
        </div>
      </div>
    </div>

    <!-- LLLab's scattered letters, as far away as a watermark. -->
    <p class="hero__letters" aria-hidden="true">
      <span v-for="([letter, parallax], index) in letters" :key="index" :style="{ '--parallax': parallax }">{{ letter }}</span>
    </p>

    <button class="scroll-cue" :class="{ 'scroll-cue--hidden': !cueVisible }" type="button" @click="scrollToWorks">
      <span>{{ doc.ui.scroll }}</span>
      <Icon name="down" :stroke="2.5" />
    </button>
  </section>

  <LatestWorks :works="tab.works" :ui="doc.ui" />

  <section class="wrap mission-section" aria-labelledby="about">
    <MissionCard :about="tab.about" />
  </section>

  <section class="wrap overview-research" aria-labelledby="research">
    <header class="section-head"><h2 id="research">{{ tab.research.title }}</h2></header>
    <ResearchAreas :areas="tab.research.areas" :label="tab.research.title" />
  </section>

  <section class="wrap news" aria-labelledby="news">
    <header class="section-head"><h2 id="news">{{ tab.news.title }}</h2></header>
    <div class="news__years">
      <details v-for="({ year, items }, index) in tab.news.years" :key="year" :open="index === 0">
        <summary><h3>{{ year }}</h3><span class="mono" aria-hidden="true">{{ String(items.length).padStart(2, '0') }}</span></summary>
        <ol>
          <li v-for="item in items" :key="item.html">
            <time class="mono" :datetime="item.date">{{ item.month }}</time>
            <p v-html="item.html"></p>
          </li>
        </ol>
      </details>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CopyEmail from '../components/CopyEmail.vue'
import Icon from '../components/Icon.vue'
import LatestWorks from '../components/LatestWorks.vue'
import MissionCard from '../components/MissionCard.vue'
import ResearchAreas from '../components/ResearchAreas.vue'
import SpaceField from '../components/SpaceField.vue'

const props = defineProps({ tab: { type: Object, required: true }, doc: { type: Object, required: true } })
const site = computed(() => props.doc.site)

// Letter and parallax factor, as in OverviewView.vue.
const letters = [['L', -0.015], ['L', 0.01], ['L', -0.005], ['A', 0.01], ['B', -0.015]]
const cueVisible = ref(true)

function onPointer(event) {
  const { style } = document.documentElement
  style.setProperty('--pointer-x', `${event.clientX - window.innerWidth / 2}px`)
  style.setProperty('--pointer-y', `${event.clientY - window.innerHeight / 2}px`)
}
function onScroll() { cueVisible.value = window.scrollY <= 30 }
function scrollToWorks() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('works').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('mousemove', onPointer, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('mousemove', onPointer)
})
</script>
