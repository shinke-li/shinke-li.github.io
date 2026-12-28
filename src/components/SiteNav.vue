<template>
  <header class="site-nav">
    <div class="nav-halo" aria-hidden="true"></div>
    <div class="site-nav__row">
      <div class="glass-panel site-nav__brand">
        <a class="site-nav__logo" href="https://lllab.org" aria-label="LLLab">
          <img src="/media/lllab-logo-light.png" alt="" width="128" height="128" />
        </a>
        <RouterLink class="site-nav__name" :to="tabPath(lang, doc.tabs[0])">{{ doc.site.name }}</RouterLink>
      </div>

      <nav ref="container" class="glass-panel site-nav__tabs" aria-label="Primary navigation" @mousemove="moveGlow">
        <span class="site-nav__glow" aria-hidden="true"></span>
        <span class="active-tab-pill" :style="pill" aria-hidden="true"></span>
        <RouterLink v-for="item in doc.tabs" :key="item.id" :to="tabPath(lang, item)" :data-tab="item.id">{{ item.label }}</RouterLink>
      </nav>

      <RouterLink class="glass-panel site-nav__language" :to="otherPath" :lang="otherLocale" :hreflang="otherLocale">{{ doc.ui.language }}</RouterLink>

      <button ref="trigger" class="glass-panel site-nav__menu-button" type="button" :aria-expanded="open" aria-controls="site-menu" :aria-label="open ? doc.ui.close_menu : doc.ui.open_menu" @click="open = !open">
        <Icon :name="open ? 'close' : 'menu'" :size="20" />
      </button>
    </div>

    <Transition name="popover">
      <nav v-show="open" id="site-menu" ref="menu" class="site-menu" :aria-label="doc.ui.open_menu">
        <RouterLink v-for="item in doc.tabs" :key="item.id" :to="tabPath(lang, item)" @click="open = false">{{ item.label }}</RouterLink>
      </nav>
    </Transition>
  </header>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { tabPath } from '../document.js'
import Icon from './Icon.vue'

const props = defineProps({
  doc: { type: Object, required: true },
  lang: { type: String, required: true },
  tab: { type: Object, required: true },
  otherPath: { type: String, required: true },
  otherLocale: { type: String, required: true },
})

// The white pill slides to the current tab, as in LLLab's navigation.
const container = ref(null)
const pill = ref({ opacity: 0 })
let observer

function measure(animate = false) {
  const link = container.value?.querySelector(`[data-tab="${props.tab.id}"]`)
  if (!link?.offsetWidth) return
  pill.value = { width: `${link.offsetWidth}px`, transform: `translateX(${link.offsetLeft}px)`, transition: animate ? undefined : 'none' }
}
watch(() => props.tab.id, () => nextTick(() => measure(true)))
watch(() => props.lang, () => nextTick(() => measure()))

function moveGlow(event) {
  const rect = container.value.getBoundingClientRect()
  container.value.style.setProperty('--glow-x', `${event.clientX - rect.left}px`)
  container.value.style.setProperty('--glow-y', `${event.clientY - rect.top}px`)
}

const open = ref(false)
const trigger = ref(null)
const menu = ref(null)

function onPress(event) {
  if (!menu.value?.contains(event.target) && !trigger.value?.contains(event.target)) open.value = false
}
function onKey(event) {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  trigger.value?.focus()
}

onMounted(() => {
  // Also fires once on start, and again when the fonts change the tab widths.
  observer = new ResizeObserver(() => measure())
  observer.observe(container.value)
  document.addEventListener('pointerdown', onPress)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('pointerdown', onPress)
  document.removeEventListener('keydown', onKey)
})
</script>
