# LI Xinke · 李欣科

Bilingual academic homepage ([English](https://shinke-li.github.io/) · [中文](https://shinke-li.github.io/zh/)):
plain HTML, CSS and a little JavaScript. There is nothing to install or bundle; `site/` is the website, exactly as published.

## Files

| Path | Content |
| --- | --- |
| `site/index.html`, `site/zh/index.html` | The two pages, each with all four tabs. **Generated**, see below |
| `site/assets/style.css`, `site/assets/main.js` | Design and interactions, edited directly |
| `site/assets/fonts/`, `site/media/` | Self-hosted fonts; portraits, project and paper images |
| `site/publications/`, `site/publication/`, `*.html` … | Generated redirects from addresses of earlier versions |
| `data/publications.json` | Publications, ordered within each year |
| `data/news.json` | News entries, both languages |
| `data/en.json`, `data/zh.json` | Biography, project descriptions and interface text (trusted HTML) |
| `scripts/content.mjs` | What each tab contains: latest works, paper images, projects, experience |
| `scripts/build.mjs` | Turns the above into the HTML files |

## Edit

Change `data/` or `scripts/content.mjs`, then write the HTML again and commit both:

```sh
node scripts/build.mjs                        # Node.js 20 or newer, no packages
python3 -m http.server -d site 8000           # look at http://localhost:8000
```

Edits made by hand in the generated HTML work too, but the next run of the script overwrites them.

In `publications.json`, `equal` (\*) and `corresponding` (†) record Xinke Li's own marks only: each is `[]` or
`["Xinke Li"]`, and the legend on the page says so. Confirmed by the author: corresponding author of the IJCV 2025 paper;
sole first author of PointCVaR (no \* or †). IJCAI 2025 follows the proceedings author order.

## Design

The LLLab member homepage template (`public-frontend/src/views/PersonalWebsiteView.vue` in the platform repository)
without Vue. Its stylesheet is section 2 of `style.css`, with the same class names; everything added for this site is in
section 3. `content.mjs` produces the template's own document structure (`rich_text`, `news`, `research`), except on the
Experience tab: `timeline` and `roles` replace the template's cards.

Differences from the template: a language link at the end of the navigation; affiliation and current visit under the two
title lines; a denser white veil over the hero below 992 px, for readable text; two pictures for one project; and on phones,
links with the generic chain icon keep their label. Tabs are `#publications`, `#projects` and `#experience`.

Nothing moves on its own: animated project images play once and stop.

## Fonts and images

Inter, Quicksand and Noto Sans SC (SIL Open Font License), cut down to the glyphs in use. New Chinese characters show in
the reader's system font until `scripts/subset-fonts.py` is run again.

`portrait-real.webp` is the avatar and, blurred, the hero background; `portrait.jpg` is the square photograph for link
previews. `portrait-soft.webp`, `-film` and `-minimal` are alternatives that are not used at present.
`llscenes-garden.webp` is the RGB render from the platform repository. `scene-to-scene.webp`, `omniroam.webp` and
`scenewright.webp` are figures from arXiv 2612.36757, 2603.30045 and 2611.40692; `papers/*.webp` are 480 × 292 crops of
figures from the papers they stand for, matched by title prefix in `content.mjs`. CMFA has none: no freely accessible figure was found. `breathai-cover.webp` is cropped from the poster `breathai.webp`.

## Deploy

`.github/workflows/pages.yml` uploads `site/` on every push to `master`, without a build step. **Settings → Pages →
Source** must be **GitHub Actions**. The site assumes it is served from the domain root.
