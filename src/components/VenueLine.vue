<template>
  <p class="venue mono">
    <span>{{ [paper.venue, paper.year].filter(Boolean).join(' · ') }}</span>
    <span v-if="paper.badge" class="badge">{{ paper.badge }}</span>
  </p>
</template>

<script setup>
defineProps({ paper: { type: Object, required: true } })
</script>
