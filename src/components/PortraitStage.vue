<template>
  <div ref="stage" class="portrait__mount">
    <div class="portrait__stage">
      <!-- The first portrait is in the prerendered page; the others join once everything else has loaded. -->
      <template v-for="(portrait, index) in portraits" :key="portrait.src">
        <img
          v-if="index === 0 || extrasWanted"
          :ref="element => { images[index] = element }"
          class="portrait__image"
          :class="{ 'portrait__image--active': index === active, 'portrait__image--previous': index === previous }"
          :src="portrait.src"
          :alt="index === active ? name : ''"
          :style="{ transform: portrait.align }"
          width="660"
          height="880"
          :loading="index === 0 ? undefined : 'lazy'"
          :decoding="index === 0 ? 'sync' : 'async'"
          :fetchpriority="index === 0 ? 'high' : 'low'"
        />
      </template>
      <button class="portrait__next" type="button" :aria-label="nextLabel" @click="show(following())"></button>
      <div class="portrait__dots">
        <button
          v-for="(portrait, index) in portraits"
          :key="portrait.src"
          class="portrait__dot"
          type="button"
          :aria-label="portrait.label"
          :aria-pressed="index === active"
          @click="show(index)"
        ></button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Four styles of one portrait. CSS does the cross-fade; the script only names the next picture every
// few seconds, and not at all off screen, in a hidden tab or under reduced motion.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  portraits: { type: Array, required: true },
  name: { type: String, required: true },
  nextLabel: { type: String, required: true },
})

const INTERVAL = 4500
const stage = ref(null)
const active = ref(0)
const previous = ref(-1)
const extrasWanted = ref(false)
const images = []
let wanted = 0
let visible = false
let timer
let observer
let motion

const following = () => (wanted + 1) % props.portraits.length

async function show(index) {
  wanted = index
  schedule()
  extrasWanted.value = true
  await nextTick()
  try {
    await images[index].decode()
  } catch {
    return // Not loaded: stay on the current portrait; the next turn tries the one after.
  }
  // A later choice wins over one that was still loading.
  if (wanted !== index || index === active.value) return
  previous.value = active.value
  active.value = index
}

function schedule() {
  clearTimeout(timer)
  if (!visible || document.hidden || motion.matches) return
  timer = setTimeout(() => {
    // Someone is choosing with the keyboard: leave the picture alone.
    if (stage.value.querySelector(':focus-visible')) schedule()
    else show(following())
  }, INTERVAL)
}

function loadExtras() {
  if (!motion.matches && !navigator.connection?.saveData) extrasWanted.value = true
}

onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  observer.observe(stage.value)
  if (document.readyState === 'complete') loadExtras()
  else window.addEventListener('load', loadExtras, { once: true })
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
  motion?.removeEventListener('change', schedule)
  document.removeEventListener('visibilitychange', schedule)
  window.removeEventListener('load', loadExtras)
})
</script>
