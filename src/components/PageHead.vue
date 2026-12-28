<template>
  <header class="page-head">
    <SpaceField />
    <div class="wrap page-head__inner">
      <h1>{{ title }}</h1>
      <slot />
    </div>
  </header>
</template>

<script setup>
import SpaceField from './SpaceField.vue'

defineProps({ title: { type: String, required: true } })
</script>
