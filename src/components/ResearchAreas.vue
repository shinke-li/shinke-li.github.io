<template>
  <div class="overview-research__layout">
    <div class="overview-research__areas" role="tablist" :aria-label="label" aria-orientation="vertical" @keydown="onKey">
      <button
        v-for="(area, index) in areas"
        :id="`area-tab-${area.id}`"
        :key="area.id"
        ref="buttons"
        class="overview-research__area-button"
        :class="{ 'overview-research__area-button--active': index === active }"
        type="button"
        role="tab"
        :aria-selected="index === active"
        :aria-controls="`area-${area.id}`"
        :tabindex="index === active ? 0 : -1"
        @click="active = index"
      >
        <span class="overview-research__area-icon"><Icon :name="area.id" :size="21" :stroke="1.5" /></span>
        <span class="overview-research__area-name">{{ area.name }}</span>
      </button>
    </div>

    <div class="overview-research__papers-shell">
      <!-- Every panel is in the prerendered page; only the selected one is shown. -->
      <div v-for="(area, index) in areas" v-show="index === active" :id="`area-${area.id}`" :key="area.id" class="overview-research__panel-inner" role="tabpanel" :aria-labelledby="`area-tab-${area.id}`">
        <p class="overview-research__description">{{ area.intro }}</p>
        <template v-for="(group, groupIndex) in area.groups" :key="groupIndex">
          <p v-if="group.label" class="overview-research__group">{{ group.label }}</p>
          <article v-for="item in group.items" :key="item.title" class="overview-research__paper">
            <img class="overview-research__paper-image" :src="item.image" alt="" width="480" height="292" loading="lazy" decoding="async" />
            <div class="overview-research__paper-body">
              <VenueLine :paper="item" />
              <h3 class="overview-research__paper-title" lang="en"><a :href="item.page" target="_blank" rel="noopener noreferrer">{{ item.title }}</a></h3>
              <p v-if="item.authors" class="overview-research__paper-authors" lang="en" v-html="item.authors"></p>
              <p v-else class="overview-research__paper-authors">{{ item.description }}</p>
              <TextLinks :items="item.links" />
            </div>
          </article>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Icon from './Icon.vue'
import TextLinks from './TextLinks.vue'
import VenueLine from './VenueLine.vue'

const props = defineProps({ areas: { type: Array, required: true }, label: { type: String, required: true } })

const active = ref(0)
const buttons = ref([])

function onKey(event) {
  const last = props.areas.length - 1
  const next = {
    ArrowDown: active.value === last ? 0 : active.value + 1,
    ArrowUp: active.value === 0 ? last : active.value - 1,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  active.value = next
  buttons.value[next].focus()
}
</script>
