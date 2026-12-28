<template>
  <header class="wrap page-head"><h1>{{ tab.label }}</h1></header>

  <div class="wrap projects">
    <article v-for="(project, index) in tab.items" :key="project.title" class="project">
      <div class="project__images" :class="{ 'project__images--pair': project.images.length > 1 }">
        <img v-for="image in project.images" :key="image.src" v-bind="image" :alt="project.title" loading="lazy" />
      </div>
      <div class="project__label">
        <p class="work__number mono">0{{ index + 1 }}</p>
        <h2 lang="en">{{ project.title }}</h2>
        <p>{{ project.description }}</p>
        <TextLinks :items="project.links" />
      </div>
    </article>
  </div>
</template>

<script setup>
import TextLinks from '../components/TextLinks.vue'

defineProps({ tab: { type: Object, required: true } })
</script>
