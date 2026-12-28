// Builds the document consumed by PersonalWebsiteView, using the same
// site → tabs → sections shape as the LLLab personal website builder.
import en from '../data/en.json'
import zh from '../data/zh.json'
import publications from '../data/publications.json'
import news from '../data/news.json'

const STAFF = 'https://www.cityu.edu.hk/stfprofile/xinkeli.htm'
const COURSE = 'https://www.cityu.edu.hk/catalogue/pg/202627/course/DSC5002.htm'
const PRIZES = 'https://scholars.cityu.edu.hk/en/prizes/'
const MARKS = { equal: '*', corresponding: '†', shared: '‡' }
const ICONS = { Paper: 'paper', CVF: 'paper', Springer: 'link', DOI: 'link', arXiv: 'poster', Project: 'project', Code: 'code', Data: 'dataset' }
const ZH_LINKS = { Paper: '论文', Project: '项目', Code: '代码', Data: '数据' }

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
  return `<p>${names.join(', ')}</p>`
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
    actions: Object.entries(paper.links).map(([label, url]) => ({ label: (isZh && ZH_LINKS[label]) || label, url, icon: ICONS[label] || 'link' })),
    ...extra,
  }
}

function featured(t, isZh) {
  const picks = [
    ['Scene-to-Scene', 'scene-to-scene.webp', t.featured.scene],
    ['OmniRoam', 'omniroam.webp', t.featured.omni],
    ['LLScenes', 'llscenes-garden.webp', t.featured.llscenes],
  ]
  return picks.map(([prefix, image, description]) => paperItem(
    publications.find(paper => paper.title.startsWith(prefix)),
    isZh,
    { image_url: `/media/${image}`, description },
  ))
}

function homeTab(t, isZh, prefix) {
  const stats = [...t.stats, [publications.length, t.publications_stat]]
  const about = [
    ...[t.bio, t.adjunct, t.background, t.record].map(text => `<p>${text}</p>`),
    `<div class="interests"><span class="meta-text">${t.interests_label}</span>`,
    `<ul>${t.interests.map(item => `<li>${item}</li>`).join('')}</ul></div>`,
    `<dl class="stats">${stats.map(([value, label]) => `<div><dt class="meta-text">${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`,
  ].join('')
  const more = { label: t.see_all.replace('{count}', publications.length), url: `${prefix}/publications/` }
  return {
    id: 'home', slug: 'home', label: t.home, is_home: true,
    sections: [
      { id: 'about', type: 'rich_text', title: t.about, content_html: about },
      { id: 'works', type: 'works', title: t.works, more, items: featured(t, isZh) },
      { id: 'news', type: 'news', title: t.news, items: news.map(item => ({ date: item.date, content_html: `<p>${item[isZh ? 'zh' : 'en']}</p>` })) },
    ],
  }
}

function publicationsTab(t, isZh) {
  const years = [...new Set(publications.map(paper => paper.year))].sort((a, b) => b - a)
  return {
    id: 'publications', slug: 'publications', label: t.publications,
    sections: [
      { id: 'legend', type: 'rich_text', title: t.publications, content_html: `<p>${t.legend}</p><p>${t.scholar_note}</p>` },
      ...years.map(year => ({
        id: `y${year}`, type: 'research', title: String(year),
        items: publications.filter(paper => paper.year === year).map(paper => paperItem(paper, isZh, { anchor: paperAnchor(paper) })),
      })),
    ],
  }
}

function projectsTab(t) {
  const action = (label, url, icon = 'link') => ({ label, url, icon })
  return {
    id: 'projects', slug: 'projects', label: t.projects,
    sections: [{
      id: 'projects', type: 'research', title: t.projects,
      items: [
        {
          title: 'BreathAI', image_url: '/media/breathai-cover.webp', description_html: `<p>${t.breath}</p>`,
          actions: [
            action(t.video, 'https://www.youtube.com/watch?v=VW7mhA68fhA', 'video'),
            action(t.poster, '/media/breathai.jpg', 'poster'),
            action(t.ai_good, 'https://aiforgood.itu.int/speaker/breath-ai/'),
            action(t.asia, `${PRIZES}gold-award-at-the-4th-asia-exhibition-of-innovations-and-inventio`),
            action(t.geneva, `${PRIZES}bronze-medal-medal-at-the-50th-international-exhibition-of-invent-2`),
            action(t.silicon_valley, `${PRIZES}thailand-award-for-the-best-international-invention-amp-innovatio`),
          ],
        },
        {
          title: 'Virtual NUS', image_url: '/media/nus-outdoor.webp', extra_images: ['/media/nus-indoor.webp'],
          description_html: `<p>${t.nus}</p>`,
          actions: [action(t.video, 'https://www.youtube.com/watch?v=J7V_OwjCc74', 'video')],
        },
        {
          title: 'Campus3D', image_url: '/media/campus3d.webp', description_html: `<p>${t.campus}</p>`,
          actions: [action(t.dataset, 'https://github.com/shinke-li/Campus3D', 'dataset')],
        },
      ],
    }],
  }
}

function experienceTab(t, isZh) {
  const cards = (id, title, items, style = 'experience') => ({ id, type: 'cards', style, title, items })
  const link = (label, url) => [{ label, url, icon: 'link' }]
  return {
    id: 'experience', slug: 'experience', label: t.experience,
    sections: [
      cards('appointments', t.appointments, [
        { title: t.role, period: `2024.07 – ${t.present}`, subtitle: t.grap_place, links: link(t.staff, STAFF) },
        { title: t.adjunct_title, period: `2024.07 – ${t.present}`, subtitle: t.chengdu_place },
        { title: t.visiting, period: t.present, subtitle: t.ntu },
        { title: t.fellow, period: '2023.10 – 2024.05', subtitle: t.nus_name },
        { title: t.intern, period: '2021.03 – 2021.07', subtitle: t.bytedance },
        { title: t.assistant, period: '2018.01 – 2019.01', subtitle: t.iora },
      ]),
      cards('education', t.education, [
        { title: t.phd, period: '2019 – 2023', subtitle: t.nus_name, content_html: `<p>${t.advisor}${isZh ? '：' : ': '}<a href="https://www.sutd.edu.sg/profile/chee-yeow-meng/">Chee Yeow Meng</a></p>` },
        { title: t.msc, period: '2016 – 2018', subtitle: t.nus_name },
      ]),
      cards('teaching', t.teaching, [
        { title: `DSC5002 · ${t.course}`, subtitle: t.city, links: link(t.course_page, COURSE) },
        { title: t.ta, period: '2019 – 2023', subtitle: t.isem, content_html: '<p>IE4242 · Cost Analysis and Management<br>IE5205 · Healthcare System and Analytics</p>' },
      ], 'teaching'),
      cards('mentoring', t.mentoring, [{ title: t.mentoring_title, content_html: `<p>${t.students}</p>` }], 'teaching'),
      cards('service', t.service, [{ title: t.service_title, content_html: '<p>ICML, IJCAI, CVPR, ECCV, NeurIPS, ICLR, AAAI, International Journal of Computer Vision (IJCV), IEEE Transactions on Information Forensics and Security (TIFS)</p>' }], 'teaching'),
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
      title: t.role,
      affiliation: t.grap_place,
      status: t.visit,
      browser_title: t.browser_title,
      meta_description: t.meta,
      avatar_url: '/media/portrait.jpg',
      hero_background_url: '',
      email: 'xinkeli@cityu.edu.hk',
      social_links: {
        linkedin: 'https://www.linkedin.com/in/li-xinke-196b6b119',
        github: 'https://github.com/shinke-li',
        scholar: 'https://scholar.google.com/citations?user=l4LPBs0AAAAJ',
      },
    },
    tabs: [homeTab(t, isZh, prefix), publicationsTab(t, isZh), projectsTab(t), experienceTab(t, isZh)],
  }
}

export const documents = { en: buildDocument(en, false), zh: buildDocument(zh, true) }
export const tabPath = (lang, tab) => `${documents[lang].prefix}/${tab.is_home ? '' : `${tab.slug}/`}`
