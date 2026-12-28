# Thinker Lee · LI Xinke

Bilingual academic homepage ([English](https://shinke-li.github.io/) · [中文](https://shinke-li.github.io/zh/)),
built on the LLLab personal website template from `lllab-org/lllab-platform`.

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
| `src/document.js` | Tabs and sections, in the template's `site → tabs → sections` shape; featured works |
| `public/media/` | Portrait, project images, LLLab logo |

In `publications.json`, list exact author names in `equal` (\*), `corresponding` (†) and `shared` (‡, OmniRoam).
An empty `corresponding` list shows no †. Confirmed by Thinker: corresponding author of the IJCV 2025 paper;
sole first author of PointCVaR (no \* or †). IJCAI 2025 follows the proceedings author order.

## Template

- `src/PersonalWebsiteView.vue` is ported from `public-frontend/src/views/PersonalWebsiteView.vue`.
  The platform API, preview and tracking code is replaced by the static document and two language routes.
  Added: language switch, hero name and status lines, paper anchors, multiple images per entry.
- `src/styles/personal.css` (that view's style block) and `src/styles/main.css` are unchanged copies.
  Local additions belong in `src/styles/site.css`.
- Fonts are the template's families, self-hosted through Fontsource.

## Images

`llscenes-garden.webp` is the RGB render from the template repository. `scene-to-scene.webp` and `omniroam.webp`
are figures from arXiv 2612.36757 and 2603.30045.

## Deploy

`.github/workflows/pages.yml` builds and deploys pushes to `master`. Before the first deployment, set
**Settings → Pages → Source** to **GitHub Actions**. The site assumes it is served from the domain root.
