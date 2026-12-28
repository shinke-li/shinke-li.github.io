<template>
  <article class="mission-card">
    <canvas ref="canvas" class="mission-card__canvas" aria-hidden="true"></canvas>
    <div class="mission-card__shine" aria-hidden="true"></div>
    <div class="mission-card__content">
      <p class="mission-card__label">{{ about.vision_label }}</p>
      <h2 id="about" class="mission-card__body">{{ about.vision }}</h2>

      <dl class="stats">
        <div v-for="[value, label] in about.stats" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
      </dl>

      <div class="biography">
        <p class="biography__lead" v-html="about.lead"></p>
        <div class="biography__text"><p v-for="text in about.paragraphs" :key="text" v-html="text"></p></div>
      </div>
    </div>
  </article>
</template>

<script setup>
// LLLab's mission card: the same breathing net, in celadon and morning light instead of grey.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createCanvasAnimation } from '../utils/canvasAnimation.js'

defineProps({ about: { type: Object, required: true } })

const canvas = ref(null)
let ctx
let width = 0
let height = 0
let time = 0

function resize() {
  const rect = canvas.value.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = rect.width
  height = rect.height
  canvas.value.width = Math.floor(width * dpr)
  canvas.value.height = Math.floor(height * dpr)
  ctx = canvas.value.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function glow(x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  stops.forEach(([at, color]) => gradient.addColorStop(at, color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

function draw(frameScale = 1) {
  if (!ctx || !width || !height) return
  time += 0.006 * frameScale
  const reach = Math.max(width, height)
  ctx.fillStyle = '#f4f3ec'
  ctx.fillRect(0, 0, width, height)
  glow(width * 0.2, height * 0.12, reach * 0.95, [[0, 'rgba(252, 250, 244, 0.96)'], [0.5, 'rgba(226, 235, 229, 0.92)'], [1, 'rgba(190, 209, 201, 0.82)']])
  // Morning light, drifting slowly along the upper right.
  glow(width * (0.8 + Math.sin(time * 0.7) * 0.06), height * (0.1 + Math.cos(time * 0.5) * 0.06), reach * 0.5, [[0, 'rgba(252, 228, 190, 0.7)'], [1, 'rgba(252, 228, 190, 0)']])

  const spacing = Math.max(54, Math.min(92, width / 12))
  const cols = Math.ceil(width / spacing) + 3
  const rows = Math.ceil(height / spacing) + 3
  const points = Array.from({ length: cols }, (_, col) => Array.from({ length: rows }, (_, row) => ({
    x: (col - 1) * spacing + (Math.sin(col * 0.72 + time * 1.8) + Math.cos(row * 0.6 - time * 1.35)) * 9,
    y: (row - 1) * spacing + Math.sin((col + row) * 0.42 + time) * 11,
  })))

  ctx.lineWidth = 1
  for (let col = 0; col < cols; col += 1) {
    for (let row = 0; row < rows; row += 1) {
      const point = points[col][row]
      const right = points[col + 1]?.[row]
      const down = points[col][row + 1]
      const corner = points[col + 1]?.[row + 1]
      if (corner) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.03 + (Math.sin(col * 0.55 + row * 0.48 + time * 1.7) + 1) * 0.05})`
        ctx.beginPath()
        ctx.moveTo(point.x, point.y)
        ctx.lineTo(right.x, right.y)
        ctx.lineTo(corner.x, corner.y)
        ctx.lineTo(down.x, down.y)
        ctx.fill()
      }
      // The net thins out downwards, where the small text sits.
      const fade = Math.max(0.22, 1 - (point.y / height) * 1.3)
      ctx.strokeStyle = `rgba(38, 66, 60, ${(0.07 + (Math.sin(col * 0.7 + row * 0.38 + time * 1.4) + 1) * 0.05) * fade})`
      for (const next of [right, down]) {
        if (!next) continue
        ctx.beginPath()
        ctx.moveTo(point.x, point.y)
        ctx.lineTo(next.x, next.y)
        ctx.stroke()
      }
    }
  }
}

const animation = createCanvasAnimation({ getCanvas: () => canvas.value, resize, draw })
onMounted(animation.start)
onBeforeUnmount(animation.stop)
</script>
