<template>
  <svg class="icon" viewBox="0 0 24 24" :width="size" :height="size" fill="none" stroke="currentColor" :stroke-width="stroke" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-for="path in paths[name]" :key="path" :d="path" />
  </svg>
</template>

<script setup>
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 18 }, stroke: { type: Number, default: 1.75 } })

const paths = {
  left: ['m15 18-6-6 6-6'],
  right: ['m9 18 6-6-6-6'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  down: ['m6 9 6 6 6-6'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  // The three research areas: a hierarchy, a scene in a box, a shield.
  structure: ['M9 3.5h6v5H9z', 'M3.5 15.5h6v5h-6z', 'M14.5 15.5h6v5h-6z', 'M12 8.5V12', 'M6.5 15.5V12h11v3.5'],
  generation: ['M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z', 'M4 7.5 12 12l8-4.5', 'M12 12v9'],
  robust: ['M12 3 5 5.8V11c0 4.6 2.9 8 7 10 4.1-2 7-5.4 7-10V5.8L12 3Z', 'm9 11.8 2.2 2.2 4-4.2'],
}
</script>
