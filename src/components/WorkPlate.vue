<template>
  <article class="work" :class="{ 'work--lead': lead }">
    <a class="work__image" :href="work.page" target="_blank" rel="noopener noreferrer">
      <img :src="work.image.src" :alt="work.title" :width="work.image.width" :height="work.image.height" />
    </a>
    <div class="work__label">
      <p class="work__number mono">{{ number }}</p>
      <VenueLine :paper="work" />
      <h3 class="work__title" lang="en"><span v-if="name">{{ name }}<span class="visually-hidden">: </span></span>{{ rest }}</h3>
      <p class="work__description">{{ work.description }}</p>
      <TextLinks :items="work.links" />
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import TextLinks from './TextLinks.vue'
import VenueLine from './VenueLine.vue'

const props = defineProps({
  work: { type: Object, required: true },
  number: { type: String, required: true },
  lead: Boolean,
})
// "OmniRoam: World Wandering…" sets the name larger, on its own line.
const parts = computed(() => props.work.title.split(': '))
const name = computed(() => parts.value.length > 1 ? parts.value[0] : '')
const rest = computed(() => parts.value.at(-1))
</script>
