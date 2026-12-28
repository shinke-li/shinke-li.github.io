<template>
  <!-- LLLab's mesh as one still drawing (src/styles/mesh.svg). `marks` pins small labels to its vertices. -->
  <div class="space-field" aria-hidden="true">
    <div class="space-field__mesh">
      <span v-for="[label, left, top] in marks" :key="label" class="space-field__mark" :style="{ left, top }">{{ label }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({ marks: { type: Array, default: () => [] } })
</script>
