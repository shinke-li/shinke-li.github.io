<template>
  <article class="work-card" :class="{ 'work-card--lead': lead }">
    <img class="work-card__media" :src="work.image.src" :alt="work.title" :width="work.image.width" :height="work.image.height" :style="{ objectPosition: work.image.position, filter: work.image.filter }" loading="lazy" decoding="async" />
    <div class="work-card__shade"></div>
    <div class="work-card__content">
      <VenueLine :paper="work" />
      <h3 class="work-card__title" lang="en"><a :href="work.page" :title="work.title" target="_blank" rel="noopener noreferrer">{{ work.name }}</a></h3>
      <p class="work-card__slogan">{{ work.description }}</p>
      <p class="work-card__actions">
        <a v-for="item in work.links" :key="item.url" class="work-card__button" :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
      </p>
    </div>
  </article>
</template>

<script setup>
import VenueLine from './VenueLine.vue'

defineProps({ work: { type: Object, required: true }, lead: Boolean })
</script>
