<template>
  <canvas ref="canvas" class="space-field" aria-hidden="true"></canvas>
</template>

<script setup>
// LLLab's DynamicBackground (a slow wave through a mesh that leans towards the pointer),
// drawn in thin ink on the bare paper. `marks` pins small labels to vertices of the mesh.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createCanvasAnimation } from '../utils/canvasAnimation.js'

const props = defineProps({ marks: { type: Array, default: () => [] } })

const SPACING = 38
const PADDING = SPACING * 2
const canvas = ref(null)
let ctx
let width = 0
let height = 0
let time = 2
const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }

function resize() {
  const rect = canvas.value.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  canvas.value.width = Math.floor(width * dpr)
  canvas.value.height = Math.floor(height * dpr)
  ctx = canvas.value.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function pointAt(x, y) {
  const centerX = width * 0.5
  const centerY = height * 0.46
  const radiusX = Math.max(width * 0.68, 640)
  const radiusY = Math.max(height * 0.72, 500)
  const u = (x - centerX) / radiusX
  const v = (y - centerY) / radiusY
  const radial = Math.hypot(u, v)
  const envelope = Math.max(0, 1 - radial * 0.92)
  const soft = envelope * envelope * (3 - 2 * envelope)
  const distance = Math.hypot(u - (pointer.x - centerX) / radiusX, v - (pointer.y - centerY) / radiusY)
  const phase = time * 0.42 + Math.exp(-(distance * distance) / 0.28) * 0.45
  const lift = (
    Math.sin(radial * 12.5 - phase * 1.35) * 0.54
    + Math.sin(u * 5.2 + phase * 0.38) * Math.cos(v * 4.8 - phase * 0.32) * 0.28
    + Math.cos((u * Math.cos(phase * 0.18) + v * Math.sin(phase * 0.18)) * 7.2 + phase) * 0.18
    // The angle is undefined at the centre; easing it in there avoids a crease.
    + Math.sin(Math.atan2(v, u) * 3 + radial * 4.4 - phase * 0.72) * 0.12 * Math.min(1, radial * 4)
  ) * soft
  return {
    x: x + u * lift * 18 + Math.sin(v * 3.4 + phase) * 4 * soft,
    y: y - lift * 34 + v * lift * 7.56 + Math.cos(u * 3.2 - phase) * 3 * soft,
    alpha: soft,
  }
}

function drawEdge(from, to) {
  const alpha = Math.min(from.alpha, to.alpha) * 0.15
  if (alpha <= 0.004) return
  ctx.strokeStyle = `rgba(40, 66, 60, ${alpha})`
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
}

function drawMarks(points) {
  if (width < 1040) return // No free margin for them beside the text.
  ctx.font = "400 11px 'JetBrains Mono Variable', 'Noto Sans SC Variable', monospace"
  ctx.textBaseline = 'middle'
  for (const [label, x, y] of props.marks) {
    const point = points[Math.round((x * width + PADDING) / SPACING)]?.[Math.round((y * height + PADDING) / SPACING)]
    if (!point) continue
    ctx.strokeStyle = 'rgba(59, 102, 93, 0.55)'
    ctx.beginPath()
    ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(59, 80, 74, 0.72)'
    ctx.fillText(label, point.x + 12, point.y)
  }
}

function draw(frameScale = 1) {
  if (!ctx) return
  time += 0.008 * frameScale
  const ease = 1 - 0.976 ** frameScale
  pointer.x += (pointer.targetX - pointer.x) * ease
  pointer.y += (pointer.targetY - pointer.y) * ease

  ctx.clearRect(0, 0, width, height)
  ctx.lineWidth = 0.8
  const cols = Math.ceil((width + PADDING * 2) / SPACING)
  const rows = Math.ceil((height + PADDING * 2) / SPACING)
  const points = Array.from({ length: cols + 1 }, (_, col) =>
    Array.from({ length: rows + 1 }, (_, row) => pointAt(col * SPACING - PADDING, row * SPACING - PADDING)))
  for (let col = 0; col <= cols; col += 1) {
    for (let row = 0; row <= rows; row += 1) {
      if (row < rows) drawEdge(points[col][row], points[col][row + 1])
      if (col < cols) drawEdge(points[col][row], points[col + 1][row])
    }
  }
  drawMarks(points)
}

function onPointer(event) {
  const rect = canvas.value.getBoundingClientRect()
  pointer.targetX = event.clientX - rect.left
  pointer.targetY = event.clientY - rect.top
}

const animation = createCanvasAnimation({ getCanvas: () => canvas.value, resize, draw })
onMounted(() => {
  const rect = canvas.value.getBoundingClientRect()
  pointer.x = pointer.targetX = rect.width / 2
  pointer.y = pointer.targetY = rect.height / 2
  window.addEventListener('mousemove', onPointer, { passive: true })
  animation.start()
})
onBeforeUnmount(() => {
  animation.stop()
  window.removeEventListener('mousemove', onPointer)
})
</script>
