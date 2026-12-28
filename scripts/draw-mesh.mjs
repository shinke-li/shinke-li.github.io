// Draws src/styles/mesh.svg: LLLab's waving mesh, held still. Run by hand after changing it:
//   node scripts/draw-mesh.mjs
// It also prints the vertices nearest to the hero labels, for `marks` in src/document.js.
import { writeFile } from 'node:fs/promises'

const WIDTH = 1520
const HEIGHT = 950
const SPACING = 38
const PHASE = 0.84
const LABELS = [[0.47, 0.2], [0.56, 0.47], [0.49, 0.68]]
const center = { x: WIDTH * 0.5, y: HEIGHT * 0.46 }
const radius = { x: WIDTH * 0.68, y: HEIGHT * 0.72 }

function pointAt(x, y) {
  const u = (x - center.x) / radius.x
  const v = (y - center.y) / radius.y
  const radial = Math.hypot(u, v)
  const envelope = Math.max(0, 1 - radial * 0.92)
  const soft = envelope * envelope * (3 - 2 * envelope)
  const lift = (
    Math.sin(radial * 12.5 - PHASE * 1.35) * 0.54
    + Math.sin(u * 5.2 + PHASE * 0.38) * Math.cos(v * 4.8 - PHASE * 0.32) * 0.28
    + Math.cos((u * Math.cos(PHASE * 0.18) + v * Math.sin(PHASE * 0.18)) * 7.2 + PHASE) * 0.18
    + Math.sin(Math.atan2(v, u) * 3 + radial * 4.4 - PHASE * 0.72) * 0.12 * Math.min(1, radial * 4)
  ) * soft
  return [
    Math.round(x + u * lift * 18 + Math.sin(v * 3.4 + PHASE) * 4 * soft),
    Math.round(y - lift * 34 + v * lift * 7.56 + Math.cos(u * 3.2 - PHASE) * 3 * soft),
  ]
}

const range = length => Array.from({ length: length / SPACING + 1 }, (_, index) => index * SPACING)
const columns = range(WIDTH)
const rows = range(HEIGHT)
// Quadratic curves between the midpoints, with the vertices as their handles.
function line(points) {
  const middle = points.slice(1).map(([x, y], index) => [Math.round((x + points[index][0]) / 2), Math.round((y + points[index][1]) / 2)])
  const numbers = middle.slice(1).flatMap((to, index) => [points[index + 1], to].flatMap(([x, y]) => [x - middle[index][0], y - middle[index][1]]))
  return `M${middle[0].join(' ')}q${numbers.join(' ')}`.replaceAll(' -', '-')
}
const path = [
  ...columns.map(x => line(rows.map(y => pointAt(x, y)))),
  ...rows.map(y => line(columns.map(x => pointAt(x, y)))),
].join('')

const stops = [0, 0.2, 0.4, 0.6, 0.8, 1].map((at) => {
  const envelope = 1 - at
  return `<stop offset="${at}" stop-opacity="${(envelope * envelope * (3 - 2 * envelope) * 0.11).toFixed(3)}"/>`
}).join('')

await writeFile(new URL('../src/styles/mesh.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(${(radius.x / 0.92).toFixed(0)} 0 0 ${(radius.y / 0.92).toFixed(0)} ${center.x} ${center.y})">${stops}</radialGradient><path d="${path}" fill="none" stroke="url(#g)"/></svg>\n`)

for (const [x, y] of LABELS) {
  const [px, py] = pointAt(Math.round(x * WIDTH / SPACING) * SPACING, Math.round(y * HEIGHT / SPACING) * SPACING)
  console.log(`${(px / WIDTH * 100).toFixed(2)}%, ${(py / HEIGHT * 100).toFixed(2)}%`)
}
