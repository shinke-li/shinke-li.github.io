# LI Xinke · 李欣科

Bilingual academic homepage ([English](https://shinke-li.github.io/) · [中文](https://shinke-li.github.io/zh/)),
prerendered with Vite and Vue.

## Run

Node.js 20 or newer.

```sh
npm ci
npm run dev       # development server
npm run build     # static site in dist/
npm test          # checks data and dist/ (build first)
npm run preview   # serve dist/ on http://localhost:4173
```

## Edit

| File | Content |
| --- | --- |
| `data/publications.json` | Publications, ordered within each year |
| `data/news.json` | News entries, both languages |
| `data/en.json`, `data/zh.json` | Interface text and biography (trusted HTML) |
| `src/document.js` | What each page contains; featured works, papers per research area, projects, experience |
| `src/App.vue`, `src/pages/`, `src/components/` | Navigation, footer, one component per page |
| `src/styles/site.css` | The whole design |
| `src/fonts/`, `scripts/subset-fonts.py` | Fonts, and the script that cuts them down |
| `public/media/` | Portraits, project images, LLLab logo; paper teasers in `papers/` |

In `publications.json`, `equal` (\*) and `corresponding` (†) record Xinke Li's own marks only: each is `[]` or
`["Xinke Li"]`, and the legend on the page says so. Confirmed by the author: corresponding author of the IJCV 2025 paper;
sole first author of PointCVaR (no \* or †). IJCAI 2025 follows the proceedings author order.

## Design

The structure of the LLLab site (`OverviewView.vue` in the platform repository) in black on white: ink `#111111` on
`#ffffff`, layers of `#f7f7f8` and `#f1f1f3`, secondary text `#55555a`, and hairlines of 8% black. The interface has no
hue at all, and the seal beside the name is cut in ink. `npm test` rejects tinted colours. All tokens are at the top of
`src/styles/site.css`.

| From LLLab | Here |
| --- | --- |
| Floating navigation with a sliding pill | `SiteNav.vue` |
| Mesh background, scattered letters, scroll cue | `SpaceField.vue`, `HomePage.vue` |
| `.work-card` carousel | `LatestWorks.vue`, `WorkCard.vue` |
| `.mission-card` | `MissionCard.vue` |
| `.overview-research__layout` | `ResearchAreas.vue` |

- The portrait cross-fades through four styles (`PortraitStage.vue`): every 4.5 seconds, on a click, or with the dots.
  Only the first file is in the page; the others load after it. It stops off screen, in hidden tabs and under
  reduced motion.
- Nothing else moves on its own. The mesh is a still SVG, `src/styles/mesh.svg`, drawn by `scripts/draw-mesh.mjs`.
- The site carries no slogans and no tallies of papers or awards. The mission card is the About section: biography only.
- One storyline runs through the home page: recover structure from unordered 3D data, then use it to generate, edit and
  control scenes. The three research areas (`AREAS` in `src/document.js`) follow it; BreathAI is on the Projects page.

## Fonts

Self-hosted in `src/fonts/`, cut down to the glyphs and weights in use: Manrope (name, headings, hero letters), Inter
(text), JetBrains Mono (dates, venues) and Noto Sans SC (all Chinese), each under the SIL Open Font License. New Chinese
characters show in the reader's system font until `scripts/subset-fonts.py` is run again; `npm test` lists them.

## Images

`portrait-*.webp` are the four hero styles, 660 × 880 with the features in the same place in each (nothing in the CSS
corrects them, so a replacement must match); `portrait.jpg` is the square photograph for link previews (`og:image`).
`nus-*.webp` and `campus3d.webp` are animated, with fewer frames than the originals to keep them small.
`llscenes-garden.webp` is the RGB render from the template repository. `scene-to-scene.webp` and `omniroam.webp`
are figures from arXiv 2612.36757 and 2603.30045; `scenewright.webp` is the central scene of the teaser in arXiv
2611.40692, on neutral grey.
`papers/*.webp` are 480 × 292 crops of figures from the papers they stand for (`campus3d.webp`: first frame of the
project animation). `breathai-cover.webp` is cropped from the poster `breathai.webp`.

## Deploy

`.github/workflows/pages.yml` builds and deploys pushes to `master`. Before the first deployment, set
**Settings → Pages → Source** to **GitHub Actions**. The site assumes it is served from the domain root.
