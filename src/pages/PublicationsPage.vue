<template>
  <PageHead :title="tab.label">
    <div class="page-head__notes"><p v-for="note in tab.notes" :key="note" v-html="note"></p></div>
  </PageHead>

  <section v-for="{ year, items } in tab.years" :key="year" class="wrap ledger" :aria-labelledby="`y${year}`">
    <h2 :id="`y${year}`" class="ledger__head ledger__year">{{ year }}</h2>
    <ol class="ledger__rows">
      <li v-for="paper in items" :id="paper.anchor" :key="paper.anchor" class="paper">
        <p class="paper__number mono" aria-hidden="true">{{ paper.number }}</p>
        <div class="paper__body">
          <h3 lang="en">{{ paper.title }}</h3>
          <p class="paper__authors" lang="en" v-html="paper.authors"></p>
          <VenueLine :paper="paper" />
        </div>
        <TextLinks :items="paper.links" />
      </li>
    </ol>
  </section>
</template>

<script setup>
import PageHead from '../components/PageHead.vue'
import TextLinks from '../components/TextLinks.vue'
import VenueLine from '../components/VenueLine.vue'

defineProps({ tab: { type: Object, required: true } })
</script>
