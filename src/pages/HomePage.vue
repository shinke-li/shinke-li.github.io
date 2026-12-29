<template>
  <section class="overview-hero">
    <SpaceField :marks="tab.marks" />
    <div class="hero wrap">
      <div class="hero__title">
        <h1>{{ site.name }} <span class="hero__alias" :lang="doc.lang === 'en' ? 'zh-CN' : 'en'">{{ site.alias }}</span></h1>
      </div>

      <figure class="portrait">
        <PortraitStage :portraits="site.portraits" :name="site.name" :next-label="doc.ui.portrait_next" />
      </figure>

      <div class="hero__details">
        <p v-for="role in site.roles" :key="role" class="hero__role">{{ role }}</p>
        <p class="hero__affiliation">{{ site.affiliation }}</p>
        <p>{{ site.status }}</p>
        <div class="hero__contact">
          <p class="hero__email"><a :href="`mailto:${site.email}`">{{ site.email }}</a><CopyEmail :email="site.email" :ui="doc.ui" /></p>
          <a v-for="item in site.profiles" :key="item.url" class="glass-button" :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
        </div>
      </div>
    </div>

    <!-- LLLab's scattered letters, as far away as a watermark. -->
    <p class="hero__letters" aria-hidden="true">
      <span v-for="(letter, index) in 'LLLAB'" :key="index">{{ letter }}</span>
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
        <summary><h3>{{ year }}</h3></summary>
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
import PortraitStage from '../components/PortraitStage.vue'
import ResearchAreas from '../components/ResearchAreas.vue'
import SpaceField from '../components/SpaceField.vue'

const props = defineProps({ tab: { type: Object, required: true }, doc: { type: Object, required: true } })
const site = computed(() => props.doc.site)

const cueVisible = ref(true)

function onScroll() { cueVisible.value = window.scrollY <= 30 }
function scrollToWorks() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('works').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>
