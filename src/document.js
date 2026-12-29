// Turns the files in data/ into one plain document per language; the pages in
// src/pages/ only lay it out.
import en from '../data/en.json'
import zh from '../data/zh.json'
import publications from '../data/publications.json'
import news from '../data/news.json'

const STAFF = 'https://www.cityu.edu.hk/stfprofile/xinkeli.htm'
const COURSE = 'https://www.cityu.edu.hk/catalogue/pg/202627/course/DSC5002.htm'
const PRIZES = 'https://scholars.cityu.edu.hk/en/prizes/'
// Only Xinke Li's own marks are recorded in publications.json.
const MARKS = { equal: '*', corresponding: '†' }
const ZH_LINKS = { Paper: '论文', Project: '项目', Code: '代码', Data: '数据' }

// The hero portrait's four styles, in the order of `portrait_styles` in data/. The files share one framing,
// with the features in the same place, so only the style changes in a cross-fade.
const PORTRAITS = ['real', 'soft', 'film', 'minimal']

const escapeHtml = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const paperAnchor = paper => `paper-${paper.legacy || paper.links.Paper.split('/').pop()}`

function venueLabel(venue, isZh) {
  const [name, oral] = venue.split(' · Oral')
  let label = name
  if (isZh) {
    label = label
      .replace(' (accepted)', '（已录用）')
      .replace(' · Online first', '（在线发表）')
      .replace(' (Dec 2025, v2 Feb 2026)', '（2025.12，v2 2026.02）')
      .replace('Technical Report', '技术报告')
  }
  return { venue: label, badge: oral === undefined ? '' : isZh ? '口头报告' : 'Oral' }
}

function authorsHtml(paper) {
  const names = paper.authors.map((name) => {
    const marks = Object.entries(MARKS).filter(([key]) => paper[key].includes(name)).map(([, mark]) => mark).join('')
    const label = `${escapeHtml(name)}${marks ? `<sup>${marks}</sup>` : ''}`
    return name === 'Xinke Li' ? `<strong>${label}</strong>` : label
  })
  return names.join(', ')
}

function paperItem(paper, isZh, extra = {}) {
  const { venue, badge } = venueLabel(paper.venue, isZh)
  return {
    title: paper.title,
    authors: authorsHtml(paper),
    venue,
    badge,
    // Venues such as "AAAI 2027 (accepted)" already carry their own year.
    year: /\b20\d{2}\b/.test(venue.replace(/\d+–\d+/, '')) ? '' : String(paper.year),
    links: Object.entries(paper.links).map(([label, url]) => ({ label: (isZh && ZH_LINKS[label]) || label, url })),
    ...extra,
  }
}

const findPaper = prefix => publications.find(item => item.title.startsWith(prefix))

// The large cards on the home page; LLScenes comes first and is the widest.
// OmniRoam's yellow hall is the loudest image, so its colour is toned down.
function featured(t, isZh) {
  const picks = [
    ['LLScenes', { src: '/media/llscenes-garden.webp', width: 1440, height: 810, position: '50% 50%' }, t.featured.llscenes],
    ['Scene-to-Scene', { src: '/media/scene-to-scene.webp', width: 1200, height: 462, position: '56% 50%' }, t.featured.scene],
    ['OmniRoam', { src: '/media/omniroam.webp', width: 960, height: 482, position: '4% 50%', filter: 'saturate(0.42)' }, t.featured.omni],
    ['SceneWright', { src: '/media/scenewright.webp', width: 900, height: 1200, position: '50% 0%' }, t.featured.scenewright],
  ]
  return picks.map(([name, image, description]) => {
    const paper = findPaper(name)
    return paperItem(paper, isZh, { name, image, description, page: paper.links.Project || paper.links.Paper })
  })
}

// Representative papers per research area: title prefix and teaser in public/media/papers/.
const AREAS = {
  structure: [['Learning Unified', 'gaussian-embedding'], ['GaussianSelector', 'gaussian-selector'], ['One World', 'dual-timeline'], ['Campus3D', 'campus3d']],
  generation: [['OmniRoam', 'omniroam'], ['Scene-to-Scene', 'scene-to-scene'], ['Controllable 3D', 'scene-graphs'], ['Pyramid Diffusion', 'pyramid-diffusion']],
  robust: [['PointCVaR', 'pointcvar'], ['Enhancing Sampling', 'sampling'], ['Rethinking', 'point-attacks'], ['PointBA', 'pointba']],
}

function researchAreas(t, isZh) {
  return Object.entries(AREAS).map(([id, picks]) => ({
    id,
    ...t.areas[id],
    items: picks.map(([prefix, image]) => {
      const paper = findPaper(prefix)
      return paperItem(paper, isZh, { image: `/media/papers/${image}.webp`, page: paper.links.Paper })
    }),
  }))
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const byYear = (items, yearOf) => [...new Set(items.map(yearOf))].sort((a, b) => b - a)
  .map(year => ({ year, items: items.filter(item => yearOf(item) === year) }))

function homeTab(t, isZh, prefix) {
  const entries = news.map(item => ({
    date: item.date.slice(0, 7),
    month: isZh ? `${Number(item.date.slice(5, 7))} 月` : MONTHS[item.date.slice(5, 7) - 1],
    html: item[isZh ? 'zh' : 'en'],
  })).sort((a, b) => b.date.localeCompare(a.date))
  return {
    id: 'home', slug: 'home', label: t.home, is_home: true,
    about: {
      title: t.about,
      text: t.bio,
    },
    // Label and position of the marks, on vertices printed by scripts/draw-mesh.mjs.
    marks: [[t.marks[0], '47.43%', '19.79%'], [t.marks[1], '55.2%', '47.68%'], [t.marks[2], '50.2%', '67.47%']],
    works: {
      title: t.works,
      items: featured(t, isZh),
      more: { label: t.see_all, url: `${prefix}/publications/` },
    },
    research: { title: t.research, areas: researchAreas(t, isZh) },
    news: { title: t.news, years: byYear(entries, item => Number(item.date.slice(0, 4))) },
  }
}

function publicationsTab(t, isZh) {
  return {
    id: 'publications', slug: 'publications', label: t.publications,
    notes: [t.legend, t.scholar_note],
    years: byYear(publications, paper => paper.year).map(({ year, items }) => ({
      year,
      items: items.map(paper => paperItem(paper, isZh, { anchor: paperAnchor(paper) })),
    })),
  }
}

const link = (label, url) => ({ label, url })

function breathAI(t) {
  return {
    title: 'BreathAI', description: t.breath,
    images: [{ src: '/media/breathai-cover.webp', width: 640, height: 400 }],
    links: [
      link(t.video, 'https://www.youtube.com/watch?v=VW7mhA68fhA'),
      link(t.poster, '/media/breathai.webp'),
      link(t.ai_good, 'https://aiforgood.itu.int/speaker/breath-ai/'),
      link(t.asia, `${PRIZES}gold-award-at-the-4th-asia-exhibition-of-innovations-and-inventio`),
      link(t.geneva, `${PRIZES}bronze-medal-medal-at-the-50th-international-exhibition-of-invent-2`),
      link(t.silicon_valley, `${PRIZES}thailand-award-for-the-best-international-invention-amp-innovatio`),
    ],
  }
}

function projectsTab(t) {
  return {
    id: 'projects', slug: 'projects', label: t.projects,
    items: [
      breathAI(t),
      {
        title: 'Virtual NUS', description: t.nus,
        images: [
          { src: '/media/nus-outdoor.webp', width: 560, height: 420 },
          { src: '/media/nus-indoor.webp', width: 560, height: 420 },
        ],
        links: [link(t.video, 'https://www.youtube.com/watch?v=J7V_OwjCc74')],
      },
      {
        title: 'Campus3D', description: t.campus,
        images: [{ src: '/media/campus3d.webp', width: 240, height: 150 }],
        links: [link(t.dataset, 'https://github.com/shinke-li/Campus3D')],
      },
    ],
  }
}

function experienceTab(t, isZh) {
  return {
    id: 'experience', slug: 'experience', label: t.experience,
    sections: [
      { id: 'appointments', title: t.appointments, items: [
        { title: isZh ? '全球研究助理教授' : 'Global Research Assistant Professor', period: `2024.07 – ${t.present}`, place: t.grap_place, links: [link(t.staff, STAFF)] },
        { title: t.cofounder_title, period: t.present, place: t.lllab_name, links: [link('LLLab', 'https://lllab.org/')] },
        { title: t.adjunct_title, period: `2024.07 – ${t.present}`, place: t.chengdu_place },
        { title: t.visiting, period: t.present, place: t.ntu },
        { title: t.fellow, period: '2023.10 – 2024.05', place: t.nus_name },
        { title: t.intern, period: '2021.03 – 2021.07', place: t.bytedance },
        { title: t.assistant, period: '2018.01 – 2019.01', place: t.iora },
      ] },
      { id: 'education', title: t.education, items: [
        { title: t.phd, period: '2019 – 2023', place: t.nus_name, html: `${t.advisor}${isZh ? '：' : ': '}<a href="https://www.sutd.edu.sg/profile/chee-yeow-meng/">Chee Yeow Meng</a>` },
        { title: t.msc, period: '2016 – 2018', place: t.nus_name },
      ] },
      { id: 'teaching', title: t.teaching, items: [
        { title: t.course, period: 'DSC5002', place: t.city, links: [link(t.course_page, COURSE)] },
        { title: t.ta, period: '2019 – 2023', place: t.isem, html: 'IE4242 · Cost Analysis and Management<br>IE5205 · Healthcare System and Analytics' },
      ] },
      { id: 'mentoring', title: t.mentoring, items: [{ title: t.mentoring_title, html: t.students }] },
      { id: 'service', title: t.service, items: [
        { title: t.service_ac, html: 'ACM Multimedia (2027)' },
        { title: t.service_chair, html: 'IJCAI' },
        { title: t.service_pc, html: 'AAAI (2025, 2026, 2027), IJCAI (2023, 2024)' },
        { title: t.service_conf, html: 'CVPR (2023, 2026), ICCV (2025), ECCV (2026), NeurIPS (2023, 2024, 2026), ICML (2024, 2025), ICLR (2024, 2027)' },
        { title: t.service_journal, html: 'International Journal of Computer Vision (IJCV), IEEE Transactions on Image Processing (TIP), IEEE Transactions on Information Forensics and Security (T-IFS), IEEE Transactions on Artificial Intelligence (TAI), IEEE Transactions on Network Science and Engineering (TNSE), Pattern Recognition, Robotics and Autonomous Systems, IET Image Processing, Scientific Reports, Computational Visual Media (CVMJ), Neurocomputing' },
      ] },
    ],
  }
}

function buildDocument(t, isZh) {
  const prefix = isZh ? '/zh' : ''
  return {
    lang: t.locale,
    prefix,
    ui: t,
    site: {
      name: t.name,
      alias: t.alias,
      roles: [t.role, t.role_lab],
      affiliation: t.grap_place,
      status: t.visit,
      browser_title: t.browser_title,
      meta_description: t.meta,
      portraits: PORTRAITS.map((style, index) => ({ src: `/media/portrait-${style}.webp`, label: t.portrait_styles[index] })),
      // The square photograph for link previews; JPEG, since some of them cannot read WebP.
      share_image: { url: '/media/portrait.jpg', width: 800, height: 800 },
      email: 'xinkeli@cityu.edu.hk',
      profiles: [
        { label: 'Google Scholar', url: 'https://scholar.google.com/citations?user=l4LPBs0AAAAJ' },
        { label: 'GitHub', url: 'https://github.com/shinke-li' },
      ],
    },
    tabs: [homeTab(t, isZh, prefix), publicationsTab(t, isZh), projectsTab(t), experienceTab(t, isZh)],
  }
}

export const documents = { en: buildDocument(en, false), zh: buildDocument(zh, true) }
export const tabPath = (lang, tab) => `${documents[lang].prefix}/${tab.is_home ? '' : `${tab.slug}/`}`
