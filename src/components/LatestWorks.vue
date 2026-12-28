<template>
  <section id="works" class="latest-works" aria-labelledby="works-title">
    <header class="wrap section-head">
      <h2 id="works-title">{{ works.title }}</h2>
      <div class="section-head__actions">
        <RouterLink class="glass-button" :to="works.more.url">{{ works.more.label }}<Icon name="right" :size="16" /></RouterLink>
        <template v-if="scrollable">
          <button class="carousel-button" type="button" :disabled="!canScroll.left" :aria-label="ui.previous_works" @click="scroll(-1)"><Icon name="left" /></button>
          <button class="carousel-button" type="button" :disabled="!canScroll.right" :aria-label="ui.next_works" @click="scroll(1)"><Icon name="right" /></button>
        </template>
      </div>
    </header>
    <div ref="track" class="work-carousel" tabindex="0" role="group" :aria-label="works.title" @scroll.passive="update">
      <WorkCard v-for="(work, index) in works.items" :key="work.title" :work="work" :lead="index === 0" />
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import Icon from './Icon.vue'
import WorkCard from './WorkCard.vue'

defineProps({ works: { type: Object, required: true }, ui: { type: Object, required: true } })

const track = ref(null)
const canScroll = reactive({ left: false, right: true })
const scrollable = computed(() => canScroll.left || canScroll.right)
let observer

function update() {
  const { scrollLeft, clientWidth, scrollWidth } = track.value
  canScroll.left = scrollLeft > 2
  canScroll.right = scrollLeft + clientWidth < scrollWidth - 2
}

// One card at a time: to the next card whose left edge is not yet at the gutter.
function scroll(direction) {
  const { scrollLeft } = track.value
  const cards = [...track.value.children]
  const stops = cards.map(card => card.offsetLeft - cards[0].offsetLeft)
  const target = direction > 0 ? stops.find(stop => stop > scrollLeft + 8) : stops.findLast(stop => stop < scrollLeft - 8)
  track.value.scrollTo({ left: target ?? (direction > 0 ? track.value.scrollWidth : 0) })
}

onMounted(() => {
  observer = new ResizeObserver(update)
  observer.observe(track.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
