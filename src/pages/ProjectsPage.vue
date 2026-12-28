<template>
  <PageHead :title="tab.label" />

  <div class="wrap projects">
    <article v-for="project in tab.items" :key="project.title" class="project">
      <div class="project__images" :class="{ 'project__images--pair': project.images.length > 1, 'project__images--small': project.images[0].width < 400 }">
        <img v-for="image in project.images" :key="image.src" v-bind="image" :alt="project.title" loading="lazy" decoding="async" />
      </div>
      <div class="project__label">
        <h2 lang="en">{{ project.title }}</h2>
        <p>{{ project.description }}</p>
        <TextLinks :items="project.links" />
      </div>
    </article>
  </div>
</template>

<script setup>
import PageHead from '../components/PageHead.vue'
import TextLinks from '../components/TextLinks.vue'

defineProps({ tab: { type: Object, required: true } })
</script>
