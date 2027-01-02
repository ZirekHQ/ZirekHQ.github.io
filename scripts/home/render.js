'use strict'

const { esc } = require('../html')
const { sidebar } = require('../sidebar')

const SITE = 'https://zirekhq.github.io'
const ORG = 'https://github.com/ZirekHQ'
const FUNDING = 'https://opencollective.com/zirek'
const DESCRIPTION = 'Speech and screen-reader software for under-served languages.'
const MISSION = "Software that reads and speaks the languages large vendors don't get around to."
const LEAD = 'Two strands that meet: screen-reader support for under-served languages, and the local neural speech synthesis that makes a screen reader usable in the first place.'
const GROUPS = [
  ['screen-readers', 'Screen readers'],
  ['speech-synthesis', 'Speech synthesis'],
  ['translation', 'Translation'],
]

const repoUrl = (project) => `${ORG}/${project.slug}`
const dateOf = (iso) => iso.slice(0, 10)
const latestOf = (project) => project.releases[0]
const hasDocs = (project) => Boolean(project.docsComponent) && project.versions.length > 0
const docsVersion = (project) => project.versions.find((v) => v !== 'next') ?? project.versions[0]
const docsUrl = (project, version) => `/${project.docsComponent}/${version}/`
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`

const versionBadge = (project) =>
  latestOf(project) ? ` <span class="badge version">${esc(latestOf(project).tag)}</span>` : ''

const archivedBadge = (project) =>
  project.archived ? ' <span class="badge archived">Archived</span>' : ''

const metaLine = (project) =>
  [project.language, project.license === 'NOASSERTION' ? undefined : project.license, project.stars === undefined ? undefined : `★ ${project.stars}`]
    .filter(Boolean).map(esc).join(' · ')

const versionLinks = (project) =>
  project.versions.map((v) => link(docsUrl(project, v), v)).join(' ')

const hasGetLink = (project) =>
  project.getUrl !== repoUrl(project) &&
  !(project.getUrl === `${repoUrl(project)}/releases` && project.releases.length === 0 && !project.hasReleasePage)

const projectLinks = (project) =>
  [
    hasGetLink(project) ? link(project.getUrl, project.getLabel) : '',
    hasDocs(project) ? link(docsUrl(project, docsVersion(project)), 'Documentation') : '',
    link(repoUrl(project), 'Source'),
    link(`${repoUrl(project)}/issues`, `Issues (${project.openIssues ?? 0})`),
  ].filter(Boolean).join(' · ')

const card = (project) => `
<article class="card" id="${esc(project.slug)}">
  <img class="card-logo" src="/assets/${esc(project.logo)}" alt="" width="64" height="64">
  <h3>${esc(project.name)}${versionBadge(project)}${archivedBadge(project)}</h3>
  <p>${esc(project.tagline)}</p>
  <p class="meta">${metaLine(project)}</p>
  ${hasDocs(project) ? `<p class="versions">Documented versions: ${versionLinks(project)}</p>` : ''}
  <p class="project-links">${projectLinks(project)}</p>
</article>`

const groupSection = ([key, title], projects) => {
  const members = projects.filter((p) => p.group === key)
  return members.length === 0
    ? ''
    : `<section id="${key}" aria-labelledby="${key}-title"><h2 id="${key}-title">${esc(title)}</h2><div class="cards">${members.map(card).join('')}</div></section>`
}

const projectGroups = (projects) => GROUPS.map((group) => groupSection(group, projects)).join('')

const releaseName = (item) => `${item.project} ${item.tag}`

const feedItem = (item) => `
<li>${link(item.url, releaseName(item))} <time datetime="${esc(item.date)}">${esc(dateOf(item.date))}</time></li>`

const RELEASES_FEED = { title: 'ZirekHQ releases', href: '/releases.xml' }

const feedList = (feed) =>
  feed.length === 0 ? '<p>No releases yet.</p>' : `<ul class="feed">${feed.map(feedItem).join('')}</ul>`

const releasesSection = (feed) => `
<section id="releases" aria-labelledby="releases-title"><h2 id="releases-title">Latest releases</h2>
${feedList(feed)}
<p>${link(RELEASES_FEED.href, 'Subscribe to releases (RSS)')}</p></section>`

const HELP = [
  { title: 'Lend your voice', text: 'New voices are trained on recordings of native speakers. The guide explains what to read and how to record it.', href: '/voice-models/next/record-your-voice.html', label: 'Record your voice' },
  { title: 'Translate', text: 'Help translate the NVDA add-ons through Crowdin. You only need a browser and your language.', href: '/home/contribute.html', label: 'Where to start' },
  { title: 'Test and maintain', text: 'dengjen-nvda needs Windows testers and co-maintainers. It has one maintainer, which is one too few.', href: '/home/get-involved.html', label: 'Get involved' },
  { title: 'Support the work', text: 'Contributions go through Open Collective.', href: FUNDING, label: 'Support us on Open Collective', id: 'support' },
]

const helpBox = ({ title, text, href, label, id }) =>
  `<div class="help"${id ? ` id="${id}"` : ''}><h3>${esc(title)}</h3><p>${esc(text)}</p><p>${link(href, label)}</p></div>`

const helpSection = () => `
<section id="help-wanted" class="band" aria-labelledby="help-title"><h2 id="help-title">Help wanted</h2>
<p>Most of what is missing needs native speakers, not programmers. The work started with Kurmanji, but speakers of any language are welcome.</p>
<div class="helps">${HELP.map(helpBox).join('')}</div></section>`

const DISCUSSIONS_URL = `${ORG}/ZirekHQ.github.io/discussions`

const feedLink = ({ title, href }) => `<link rel="alternate" type="application/rss+xml" title="${esc(title)}" href="${esc(href)}">`

const ORGANIZATION = { '@type': 'Organization', name: 'ZirekHQ', alternateName: 'Zirek', url: `${SITE}/`, logo: `${SITE}/assets/zirek-avatar.png`, sameAs: [ORG, FUNDING] }

const HOME_PAGE = {
  title: 'ZirekHQ: speech and screen-reader software for under-served languages',
  description: 'Free, open-source text-to-speech voices and screen-reader tools for under-served languages, starting with Kurmanji Kurdish.',
  path: '/',
  data: { '@context': 'https://schema.org', ...ORGANIZATION, description: DESCRIPTION },
}

const alternateLink = ({ lang, path }) => `<link rel="alternate" hreflang="${esc(lang)}" href="${SITE}${esc(path)}">`

const ESCAPED_LT = String.raw`\u003c`

// Escaping `<` keeps text such as "</script>" from ending the element.
const scriptSafeJson = (data) => JSON.stringify(data).replaceAll('<', ESCAPED_LT)

const structuredData = (data) => (data ? `<script type="application/ld+json">${scriptSafeJson(data)}</script>` : '')

const head = ({ title, description, path, feeds = [], type = 'website', alternates = [], data }, layout) => `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${esc(path)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${esc(type)}"><meta property="og:url" content="${SITE}${esc(path)}"><meta property="og:site_name" content="ZirekHQ">
<meta property="og:image" content="${SITE}/assets/social-preview.png"><meta name="twitter:card" content="summary_large_image">
${layout.head}<link rel="stylesheet" href="/assets/home.css">
${layout.meta}
${layout.icons}${feeds.map(feedLink).join('')}${alternates.map(alternateLink).join('')}${structuredData(data)}</head>`

const COUNTER = 'https://zirekhq.goatcounter.com/count'

// A pinned version with its hash: the browser refuses the script if the file ever changes.
const counterScript = `<script data-goatcounter="${COUNTER}" async src="https://gc.zgo.at/count.v5.js" crossorigin="anonymous" integrity="sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ"></script>`

const COUNTER_NOTE = `<p>We count visits to this page without cookies, using ${link('https://www.goatcounter.com/privacy', 'GoatCounter')}.</p>`

const footer = (layout) => layout.footer.replace(/(<\/div>\s*<\/footer>)/, `${COUNTER_NOTE}$1`)

// Sound-wave bars on both sides of the headline. Heights are in a 100-unit tall drawing.
const WAVE = [18, 34, 58, 40, 76, 96, 64, 84, 48, 30, 52, 22]

const wave = (side) => `<svg class="wave ${side}" viewBox="0 0 236 100" aria-hidden="true" focusable="false">${WAVE.map((h, i) => `<rect x="${i * 20}" y="${(100 - h) / 2}" width="10" height="${h}" rx="5"/>`).join('')}</svg>`

const hero = () => `
<section id="hero" class="band" aria-labelledby="hero-title">${wave('left')}${wave('right')}<h1 id="hero-title">${esc(MISSION)}</h1><p class="lead">${esc(LEAD)}</p>
<p class="actions"><a class="button" href="/home/get-started.html">Get started</a> <a class="button secondary" href="/home/why.html">Why Zirek</a></p></section>`

const newsLink = ({ url, titleHtml, lang }) => `<a href="${esc(url)}" lang="${esc(lang)}">${titleHtml}</a>`

// The newest post, in each language it was written in.
const newsStrip = (posts = []) => {
  const news = posts.filter((post) => post.slug === posts[0].slug)
  return news.length === 0 ? '' : `<p class="news"><span class="badge">New post</span> ${news.map(newsLink).join(' · ')}</p>`
}

const TOPICS = [
  { title: 'Kurmanji voices', text: 'Two speakers, Berfin and Renas. Type a sentence and hear it in your browser.', href: '/home/voices.html', logo: 'voice-models-logo.png' },
  { title: 'Screen readers', text: 'Use the voices with NVDA on Windows, and see what is ready on other systems.', href: '/home/platforms.html', logo: 'dengjen-nvda-logo.png' },
  { title: 'How words sound', text: 'Answer questions about your language, and we turn them into pronunciation rules.', href: '/edeng/next/volunteer.html', logo: 'edeng-logo.png' },
  { title: 'Translation', text: 'One place to translate software into your language. We are still building it.', href: '/dengjen-werger/next/', logo: 'dengjen-werger-logo.png' },
]

const topic = ({ title, text, href, logo }) =>
  `<div class="card topic"><img class="card-logo" src="/assets/${esc(logo)}" alt="" width="64" height="64"><h3><a href="${esc(href)}">${esc(title)}</a></h3><p>${esc(text)}</p></div>`

const topicsSection = () =>
  `<section id="topics" aria-labelledby="topics-title"><h2 id="topics-title">What we work on</h2><div class="cards topics">${TOPICS.map(topic).join('')}</div></section>`

const sampleSection = () => `
<section id="sample" aria-labelledby="sample-title"><div class="sample">
<blockquote lang="ku"><p>Silav! Ez dikarim kurmancî bixwînim.</p></blockquote>
<div><h2 id="sample-title">Type it, hear it</h2>
<p>Write a sentence in Kurmanji, choose Berfin or Renas, and listen. It works in your browser, with nothing to install.</p>
<p>${link('https://huggingface.co/spaces/rojanu/kurdish-tts', 'Open the voice demo')}</p></div></div></section>`

const STEPS = [
  { title: 'Text', text: 'Your screen reader sends the text on the screen.' },
  { title: 'Sounds', text: 'Pronunciation rules work out how each word is said.', href: '/projects/#eDeng', project: 'eDeng' },
  { title: 'Voice', text: 'A voice trained on recordings turns the sounds into speech.', href: '/projects/#voice-models', project: 'voice-models' },
  { title: 'Speech', text: 'The engine plays it, on your own device.', href: '/projects/#dengjen', project: 'dengjen' },
]

const step = ({ title, text, href, project }) => `<li><h3>${esc(title)}</h3><p>${esc(text)}</p>${href ? `<p>${link(href, project)}</p>` : ''}</li>`

const stepsSection = () => `
<section id="how" aria-labelledby="how-title"><h2 id="how-title">How it fits together</h2><ol class="steps">${STEPS.map(step).join('')}</ol>
<p class="more">${link('/projects/', 'See all projects')}</p></section>`

// Project cards and releases used to be on the landing page, and other sites link to them there.
const movedScript = (projects) => {
  const moved = ['projects', 'releases', ...projects.map((project) => project.slug)]
  return `<script>if(${scriptSafeJson(moved)}.includes(location.hash.slice(1)))location.replace('/projects/'+location.hash)</script>`
}

// The theme script looks for `article.doc`; role="none" keeps it from being read out as an article.
const mainContent = ({ projects, posts }) =>
  `${movedScript(projects)}<article class="doc landing" role="none">${hero()}${newsStrip(posts)}${topicsSection()}${sampleSection()}${stepsSection()}${helpSection()}</article>`

const projectsContent = ({ projects, feed }) =>
  `<article class="doc projects" role="none"><h1 id="projects" class="page">Projects</h1><p>Everything we build, with its documentation, releases and source.</p>${projectGroups(projects)}${releasesSection(feed)}</article>`

// The shared header and footer are in English on every page.
const inEnglish = (html) => html.replace(/<(header|footer) class=/g, '<$1 lang="en" class=')

const TOOLBAR = '<div class="toolbar" role="navigation" aria-label="Sidebar" lang="en"><button id="nav-toggle-1" class="nav-toggle" aria-label="Toggle navigation"></button></div>'

const mainElement = (content, toolbar = '') => `<main id="main" class="article" tabindex="-1">${toolbar}<div class="content">${content}</div></main>`

const renderShell = ({ page, content, layout, sidebar, lang = 'en' }) => {
  const shared = lang === 'en' ? (html) => html : inEnglish
  return `<!doctype html>
<html lang="${esc(lang)}">${head(page, layout)}
<body class="site-page"><a class="skip-link" href="#main"${lang === 'en' ? '' : ' lang="en"'}>Skip to main content</a>${shared(layout.header)}
${sidebar ? `<div class="body">${sidebar}${mainElement(content, TOOLBAR)}</div>` : mainElement(content)}${shared(footer(layout))}${counterScript}</body></html>`
}

const renderPage = (model) =>
  renderShell({
    page: { ...HOME_PAGE, feeds: [RELEASES_FEED, ...(model.blogFeeds ?? [])] },
    content: mainContent(model),
    layout: model.layout,
  })

const projectItem = (project) => ({ href: `#${project.slug}`, html: esc(project.name) })

const projectsSidebar = (projects) => {
  const groups = GROUPS.map(([key, title]) => ({ title, items: projects.filter((p) => p.group === key).map(projectItem) }))
  const news = { title: 'News', items: [{ href: '#releases', html: 'Latest releases' }] }
  return sidebar({ title: 'Projects', href: '/projects/', label: 'Projects', current: true, groups: [...groups.filter(({ items }) => items.length > 0), news] })
}

const renderProjects = (model) =>
  renderShell({
    page: { title: 'Projects · ZirekHQ', description: 'The ZirekHQ projects: screen-reader add-ons, speech engine, pronunciation rules, voices and translation tools.', path: '/projects/', feeds: [RELEASES_FEED] },
    content: projectsContent(model),
    layout: model.layout,
    sidebar: projectsSidebar(model.projects),
  })

module.exports = { renderPage, renderProjects, renderShell, esc, SITE, ORGANIZATION, DISCUSSIONS_URL }
