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
| `public/media/` | Portrait, project images, LLLab logo; paper teasers in `papers/` |

In `publications.json`, list exact author names in `equal` (\*), `corresponding` (†) and `shared` (‡, OmniRoam).
An empty `corresponding` list shows no †. Confirmed by the author: corresponding author of the IJCV 2025 paper;
sole first author of PointCVaR (no \* or †). IJCAI 2025 follows the proceedings author order.

## Design

The structure of the LLLab site (`OverviewView.vue` in the platform repository) on blank rice paper with a little light:
ink `#1c1e1f` on `#f7f5f0`, celadon `#3b665d` for accents, and one vermilion seal beside the name. All tokens are at
the top of `src/styles/site.css`.

| From LLLab | Here |
| --- | --- |
| Floating glass navigation with a sliding pill | `SiteNav.vue` |
| Mesh background, scattered letters, scroll cue | `SpaceField.vue`, `HomePage.vue` |
| `.work-card` carousel | `LatestWorks.vue`, `WorkCard.vue` |
| `.mission-card` with its canvas | `MissionCard.vue` |
| `.overview-research__layout` | `ResearchAreas.vue` |

Canvases pause off screen and stand still under reduced motion (`src/utils/canvasAnimation.js`, from LLLab).

- Fonts are self-hosted through Fontsource. LLLab's families set the system: Manrope (headings), Inter (text),
  JetBrains Mono (dates, venues), Montserrat 100 (hero letters), with Noto Sans SC for Chinese. Cormorant Garamond and
  Noto Serif SC set the personal voice: name, vision, page titles and figures.
- The portrait and research images are toned in CSS only; the files are untouched.
- The sentence under the name is `statement` and the one in the mission card is `vision`, in `data/en.json` and
  `data/zh.json`.
- None of the publications is a healthcare paper, so that research area shows BreathAI and lists two papers under
  "General machine learning". Add healthcare papers to `AREAS` in `src/document.js` when there are any.

## Images

`llscenes-garden.webp` is the RGB render from the template repository. `scene-to-scene.webp` and `omniroam.webp`
are figures from arXiv 2612.36757 and 2603.30045.
`papers/*.webp` are 480 × 292 crops of figures from the papers they stand for (`campus3d.webp`: first frame of the
project animation). `breathai-cover.webp` is cropped from the poster `breathai.jpg`.

## Deploy

`.github/workflows/pages.yml` builds and deploys pushes to `master`. Before the first deployment, set
**Settings → Pages → Source** to **GitHub Actions**. The site assumes it is served from the domain root.
