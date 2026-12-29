<template>
  <article class="mission-card">
    <h2 id="about" class="mission-card__label">{{ about.title }}</h2>
    <p class="biography" v-html="about.text"></p>
  </article>
</template>

<script setup>
// About, on LLLab's mission card. Its faint grid is plain CSS.
defineProps({ about: { type: Object, required: true } })
</script>
