<template>
  <button class="copy-email" type="button" :aria-label="copied ? ui.copied : ui.copy_label" @click="copy">
    <span aria-live="polite">{{ copied ? ui.copied : ui.copy }}</span>
  </button>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'

const props = defineProps({ email: { type: String, required: true }, ui: { type: Object, required: true } })
const copied = ref(false)
let timer

async function copy() {
  try {
    await navigator.clipboard.writeText(props.email)
  } catch {
    return // Clipboard blocked: the address itself is still there to select or click.
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { copied.value = false }, 1600)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
