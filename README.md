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
| `src/document.js` | What each page contains; featured works, projects, experience |
| `src/App.vue`, `src/pages/`, `src/components/` | Navigation, footer, one component per page |
| `src/styles/site.css` | The whole design |
| `public/media/` | Portrait, project images, LLLab logo |

In `publications.json`, list exact author names in `equal` (\*), `corresponding` (†) and `shared` (‡, OmniRoam).
An empty `corresponding` list shows no †. Confirmed by the author: corresponding author of the IJCV 2025 paper;
sole first author of PointCVaR (no \* or †). IJCAI 2025 follows the proceedings author order.

## Design

Blank rice paper with a little light: ink `#1c1e1f` on `#f7f5f0`, hairlines, celadon `#3b665d` for accents, and one
vermilion seal beside the name. All tokens are at the top of `src/styles/site.css`.

- Fonts are self-hosted through Fontsource: Cormorant Garamond and Noto Serif SC (names, titles, figures), Inter and
  Noto Sans SC (text), JetBrains Mono (dates, venues, numbers).
- The portrait and research images are toned in CSS only; the files are untouched, and works show their original
  colours on hover.
- The sentence under the name is `statement` in `data/en.json` and `data/zh.json`.

## Images

`llscenes-garden.webp` is the RGB render from the template repository. `scene-to-scene.webp` and `omniroam.webp`
are figures from arXiv 2612.36757 and 2603.30045. `breathai-cover.webp` is cropped from the poster `breathai.jpg`.

## Deploy

`.github/workflows/pages.yml` builds and deploys pushes to `master`. Before the first deployment, set
**Settings → Pages → Source** to **GitHub Actions**. The site assumes it is served from the domain root.
