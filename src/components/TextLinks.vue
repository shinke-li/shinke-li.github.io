<template>
  <p v-if="items?.length" class="text-links">
    <a v-for="item in items" :key="item.url" :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
  </p>
</template>

<script setup>
defineProps({ items: { type: Array, default: () => [] } })
</script>
