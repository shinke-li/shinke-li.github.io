<template>
  <article class="mission-card">
    <h2 id="about" class="mission-card__label">{{ about.title }}</h2>
    <div class="biography">
      <p class="biography__lead" v-html="about.lead"></p>
      <div class="biography__text"><p v-for="text in about.paragraphs" :key="text" v-html="text"></p></div>
    </div>
  </article>
</template>

<script setup>
// About, on LLLab's mission card. Its faint grid is plain CSS.
defineProps({ about: { type: Object, required: true } })
</script>
