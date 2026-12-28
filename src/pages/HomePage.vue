<template>
  <section class="hero wrap">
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
        <TextLinks :items="site.profiles" />
      </div>
    </div>
  </section>

  <section class="about wrap" aria-labelledby="about">
    <div class="about__side">
      <p class="section-number mono">01 / {{ tab.about.label }}</p>
      <dl class="stats">
        <div v-for="[value, label] in tab.about.stats" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
      </dl>
    </div>
    <div class="about__main">
      <h2 id="about" class="visually-hidden">{{ tab.about.title }}</h2>
      <p class="about__lead" v-html="tab.about.lead"></p>
      <p v-for="text in tab.about.paragraphs" :key="text" v-html="text"></p>
      <div class="interests">
        <h3>{{ tab.about.interests.label }}</h3>
        <ul><li v-for="item in tab.about.interests.items" :key="item">{{ item }}</li></ul>
      </div>
    </div>
  </section>

  <section class="works" aria-labelledby="works">
    <header class="wrap section-head">
      <div>
        <p class="section-number mono">02</p>
        <h2 id="works">{{ tab.works.title }}</h2>
      </div>
      <RouterLink class="quiet-link" :to="tab.works.more.url">{{ tab.works.more.label }}</RouterLink>
    </header>
    <WorkPlate :work="lead" number="01" lead />
    <div class="wrap works__pair">
      <WorkPlate v-for="(work, index) in others" :key="work.title" :work="work" :number="`0${index + 2}`" />
    </div>
  </section>

  <section class="news wrap" aria-labelledby="news">
    <header class="news__head">
      <p class="section-number mono">03</p>
      <h2 id="news">{{ tab.news.title }}</h2>
    </header>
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
import { computed } from 'vue'
import CopyEmail from '../components/CopyEmail.vue'
import TextLinks from '../components/TextLinks.vue'
import WorkPlate from '../components/WorkPlate.vue'

const props = defineProps({ tab: { type: Object, required: true }, doc: { type: Object, required: true } })
const site = computed(() => props.doc.site)
const lead = computed(() => props.tab.works.items[0])
const others = computed(() => props.tab.works.items.slice(1))
</script>
