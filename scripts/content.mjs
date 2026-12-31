// Turns the files in data/ into one document per language, in the shape the LLLab homepage template uses:
// site + tabs, each tab a list of sections of type rich_text, news, research, timeline or roles.
import { readFileSync } from 'node:fs'

const json = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))
const publications = json('publications')
const news = json('news')

const SCHOLAR = 'https://scholar.google.com/citations?user=l4LPBs0AAAAJ'
const STAFF = 'https://www.cityu.edu.hk/stfprofile/xinkeli.htm'
const COURSE = 'https://www.cityu.edu.hk/catalogue/pg/202627/course/DSC5002.htm'
const PRIZES = 'https://scholars.cityu.edu.hk/en/prizes/'

const ICONS = { Paper: 'paper', arXiv: 'link', DOI: 'link', CVF: 'link', Springer: 'link', Project: 'project', Code: 'code', Data: 'dataset' }
const ZH_LINKS = { Paper: '论文', Project: '项目', Code: '代码', Data: '数据' }

// Pictures of papers, by title prefix; the others are listed without one, as the template allows.
// No prefix may fit two papers: the companion paper to Campus3D begins with "Reproducibility".
const IMAGES = {
  'LLScenes': 'llscenes-garden',
  'Scene-to-Scene': 'scene-to-scene',
  'OmniRoam': 'omniroam',
  'SceneWright': 'scenewright',
  'Learning Unified': 'papers/gaussian-embedding',
  'GaussianSelector': 'papers/gaussian-selector',
  'One World': 'papers/dual-timeline',
  'Controllable 3D': 'papers/scene-graphs',
  'Pyramid Diffusion': 'papers/pyramid-diffusion',
  'PointCVaR': 'papers/pointcvar',
  'Enhancing Sampling': 'papers/sampling',
  'Rethinking': 'papers/point-attacks',
  'PointBA': 'papers/pointba',
  'Campus3D': 'papers/campus3d',
  'MathVis': 'papers/mathvis',
  'Causal Self-Supervised': 'papers/causal-frontend',
  'Data-Chain Backdoor': 'papers/data-chain-backdoor',
  'Ignoring Directionality': 'papers/directionality',
  'Learning Against': 'papers/distributional-uncertainty',
  'Deep Hierarchical Learning': 'papers/hierarchical-learning',
  'Speech Separation': 'papers/speech-frontend',
  'A Railway Accident': 'papers/railway-pilot',
  'Primitive3D': 'papers/primitive3d',
  'Reproducibility Companion Paper': 'papers/campus3d-reproduction',
  'Directed Graph Contrastive': 'papers/digcl',
  'Digraph Inception': 'papers/digcn',
}
// Latest Works on the home page: title prefix and key of its sentence in data/*.json → featured.
const LATEST = [['LLScenes', 'llscenes'], ['Scene-to-Scene', 'scene'], ['OmniRoam', 'omni'], ['SceneWright', 'scenewright']]

const escapeHtml = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const paperAnchor = paper => `paper-${paper.legacy || paper.links.Paper.split('/').pop()}`
export const legacyPapers = publications.filter(paper => paper.legacy).map(paper => ({ name: paper.legacy, anchor: paperAnchor(paper) }))

function authorsHtml(paper) {
  return paper.authors.map((name) => {
    // publications.json records Xinke Li's own marks only.
    const marks = (paper.equal.includes(name) ? '*' : '') + (paper.corresponding.includes(name) ? '†' : '')
    const label = `${escapeHtml(name)}${marks && `<sup>${marks}</sup>`}`
    return name === 'Xinke Li' ? `<strong>${label}</strong>` : label
  }).join(', ')
}

function paperItem(paper, isZh, extra = {}) {
  const [name, oral] = paper.venue.split(' · Oral')
  let venue = name
  if (isZh) {
    venue = venue
      .replace(' · Online first', '（在线发表）')
      .replace(' (Dec 2025, v2 Feb 2026)', '（2025.12，v2 2026.02）')
      .replace('Technical Report', '技术报告')
  }
  const image = Object.entries(IMAGES).find(([prefix]) => paper.title.startsWith(prefix))?.[1]
  return {
    image_url: image ? `media/${image}.webp` : '',
    title: paper.title,
    authors: authorsHtml(paper),
    venue,
    // Venues such as "AAAI 2027" already carry their own year.
    year: /\b20\d{2}\b/.test(venue.replace(/\d+–\d+/, '')) ? '' : String(paper.year),
    badge: oral === undefined ? '' : isZh ? '口头报告' : 'Oral',
    actions: Object.entries(paper.links).map(([label, url]) => ({ label: (isZh && ZH_LINKS[label]) || label, url, icon: ICONS[label] })),
    ...extra,
  }
}

function homeTab(t, isZh) {
  return {
    id: 'home', slug: 'home', label: t.home, enabled: true, is_home: true,
    sections: [
      { id: 'about', type: 'rich_text', title: t.about, content_html: `<p>${t.bio}</p>` },
      { id: 'works', type: 'research', title: t.works, items: LATEST.map(([prefix, key]) => paperItem(
        publications.find(paper => paper.title.startsWith(prefix)), isZh, { description_html: `<p>${t.featured[key]}</p>` })) },
      { id: 'research', type: 'rich_text', title: t.research, content_html: Object.values(t.areas)
        .map(area => `<h4>${escapeHtml(area.name)}</h4><p>${area.intro}</p>`).join('') },
      { id: 'news', type: 'news', title: t.news, items: news.map(item => ({ date: item.date, content_html: `<p>${item[isZh ? 'zh' : 'en']}</p>` })) },
    ],
  }
}

function publicationsTab(t, isZh) {
  const years = [...new Set(publications.map(paper => paper.year))].sort((a, b) => b - a)
  return {
    id: 'publications', slug: 'publications', label: t.publications, enabled: true, is_home: false,
    sections: [
      { id: 'publications-note', type: 'rich_text', title: t.publications, content_html: `<p>${t.legend}<br>${t.scholar_note}</p>` },
      ...years.map(year => ({
        id: `publications-${year}`, type: 'research', title: String(year),
        items: publications.filter(paper => paper.year === year).map(paper => paperItem(paper, isZh, { anchor: paperAnchor(paper) })),
      })),
    ],
  }
}

const link = (label, url, icon = 'link') => ({ label, url, icon })

function projectsTab(t) {
  return {
    id: 'projects', slug: 'projects', label: t.projects, enabled: true, is_home: false,
    sections: [{ id: 'projects-list', type: 'research', title: t.projects, items: [
      {
        title: 'BreathAI', image_url: 'media/breathai-cover.webp', description_html: `<p>${t.breath}</p>`,
        actions: [
          link(t.video, 'https://www.youtube.com/watch?v=VW7mhA68fhA', 'video'),
          link(t.poster, 'media/breathai.webp', 'poster'),
          link(t.ai_good, 'https://aiforgood.itu.int/speaker/breath-ai/'),
          link(t.asia, `${PRIZES}gold-award-at-the-4th-asia-exhibition-of-innovations-and-inventio`),
          link(t.geneva, `${PRIZES}bronze-medal-medal-at-the-50th-international-exhibition-of-invent-2`),
          link(t.silicon_valley, `${PRIZES}thailand-award-for-the-best-international-invention-amp-innovatio`),
        ],
      },
      {
        title: 'Virtual NUS', image_url: 'media/nus-outdoor.webp', more_images: ['media/nus-indoor.webp'], description_html: `<p>${t.nus}</p>`,
        actions: [link(t.video, 'https://www.youtube.com/watch?v=J7V_OwjCc74', 'video')],
      },
      {
        title: 'Campus3D', image_url: 'media/campus3d.webp', description_html: `<p>${t.campus}</p>`,
        actions: [link(t.dataset, 'https://github.com/shinke-li/Campus3D', 'dataset')],
      },
    ] }],
  }
}

// Timelines list the newest entry first; current positions come before past ones, and those whose start is not
// known ("Present" only) after the dated current ones. Entries at one institution form a group: { org, roles }.
// collapsible: the section has a collapse button.
function experienceTab(t, isZh) {
  const colon = isZh ? '：' : ': '
  const since = start => ({ period: start ? `${start} – ${t.present}` : t.present, current: true })
  return {
    id: 'experience', slug: 'experience', label: t.experience, enabled: true, is_home: false,
    sections: [
      { id: 'appointments', type: 'timeline', collapsible: true, title: t.appointments, items: [
        { title: t.visiting, ...since('2026.12'), subtitle: t.ntu },
        { title: t.cofounder_title, ...since('2025.09'), subtitle: t.lllab_name, links: [link('LLLab', 'https://lllab.org/')] },
        { title: t.role, ...since('2024.07'), subtitle: t.grap_place, links: [link(t.staff, STAFF)] },
        { title: t.adjunct_title, ...since('2024.07'), subtitle: t.chengdu_place },
        { title: t.sotalab_title, ...since(), subtitle: t.sotalab_name, links: [link('SoTALab', 'https://sotalab.ai/')] },
        { title: t.fellow, period: '2023.10 – 2024.05', subtitle: t.nus_name },
        { title: t.intern, period: '2021.03 – 2021.07', subtitle: t.bytedance },
        { title: t.assistant, period: '2018.01 – 2019.01', subtitle: t.iora },
      ] },
      { id: 'education', type: 'timeline', collapsible: true, title: t.education, items: [
        { org: t.nus_name, roles: [
          { title: t.phd, period: '2019 – 2023', content_html: `<p>${t.advisor}${colon}<a href="https://www.sutd.edu.sg/profile/chee-yeow-meng/">Chee Yeow Meng</a></p>` },
          { title: t.msc, period: '2016 – 2018' },
        ] },
      ] },
      { id: 'teaching', type: 'timeline', title: t.teaching, items: [
        { title: t.course, period: isZh ? '2026 秋季学期' : 'Fall 2026', subtitle: `DSC5002 · ${t.city}`, links: [link(t.course_page, COURSE)] },
        { title: t.ta, period: '2019 – 2023', subtitle: t.isem, content_html: '<p>IE4242 · Cost Analysis and Management<br>IE5205 · Healthcare System and Analytics</p>' },
      ] },
      { id: 'mentoring', type: 'rich_text', title: t.mentoring, content_html: `<p>${t.mentoring_title}${colon}${t.students}</p>` },
      { id: 'talks', type: 'timeline', title: t.talks, items: [
        { title: t.talk_cncc, period: '2026.10', content_html: `<p>${t.talk_cncc_body}</p>`, links: [link('CNCC 2026', 'https://ccf.org.cn/CNCC2026/schedule_4')] },
        { title: t.talk_zhihu, period: '2026.07', content_html: `<p>${t.talk_zhihu_body}</p>` },
        { title: t.talk_csig, period: '2025.09', content_html: `<p>${t.talk_csig_body}</p>`, links: [link('CSIG 2025', 'http://youth.csig.org.cn/CSIG2025/views/dhlt.html')] },
      ] },
      { id: 'service', type: 'roles', collapsible: true, title: t.service, items: [
        { title: t.service_ac, text: 'ACM Multimedia (2027)' },
        { title: t.service_chair, text: 'IJCAI' },
        { title: t.service_pc, text: 'AAAI (2025, 2026, 2027), IJCAI (2023, 2024)' },
        { title: t.service_conf, text: 'CVPR (2023, 2026), ICCV (2025), ECCV (2026), NeurIPS (2023, 2024, 2026), ICML (2024, 2025), ICLR (2024, 2027)' },
        { title: t.service_journal, text: 'International Journal of Computer Vision (IJCV), IEEE Transactions on Image Processing (TIP), IEEE Transactions on Information Forensics and Security (T-IFS), IEEE Transactions on Artificial Intelligence (TAI), IEEE Transactions on Network Science and Engineering (TNSE), Pattern Recognition, Robotics and Autonomous Systems, IET Image Processing, Scientific Reports, Computational Visual Media (CVMJ), Neurocomputing' },
      ] },
    ],
  }
}

export function buildDocument(lang) {
  const isZh = lang === 'zh'
  const t = json(lang)
  return {
    lang,
    ui: t,
    site: {
      name: t.name,
      alias: t.alias,
      title: t.role,
      institution: t.role_lab,
      notes: [t.grap_place, t.visit],
      browser_title: t.browser_title,
      meta_description: t.meta,
      avatar_url: 'media/portrait-real.webp',
      email: 'xinkeli@cityu.edu.hk',
      social_links: { github: 'https://github.com/shinke-li', scholar: SCHOLAR },
    },
    tabs: [homeTab(t, isZh), publicationsTab(t, isZh), projectsTab(t), experienceTab(t, isZh)],
  }
}
