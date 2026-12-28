<template>
  <PageHead :title="tab.label" />

  <section v-for="section in tab.sections" :key="section.id" class="wrap ledger" :aria-labelledby="section.id">
    <h2 :id="section.id" class="ledger__head">{{ section.title }}</h2>
    <div class="ledger__rows">
      <article v-for="item in section.items" :key="item.title" class="entry" :class="{ 'entry--undated': !item.period }">
        <p v-if="item.period" class="entry__period mono">{{ item.period }}</p>
        <div>
          <h3>{{ item.title }}</h3>
          <p v-if="item.place">{{ item.place }}</p>
          <p v-if="item.html" v-html="item.html"></p>
          <TextLinks :items="item.links" />
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import PageHead from '../components/PageHead.vue'
import TextLinks from '../components/TextLinks.vue'

defineProps({ tab: { type: Object, required: true } })
</script>
