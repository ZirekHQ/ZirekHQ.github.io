'use strict'

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (text = '') => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c])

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
  <h4>${esc(project.name)}${versionBadge(project)}${archivedBadge(project)}</h4>
  <p>${esc(project.tagline)}</p>
  <p class="meta">${metaLine(project)}</p>
  ${hasDocs(project) ? `<p class="versions">Documented versions: ${versionLinks(project)}</p>` : ''}
  <p class="project-links">${projectLinks(project)}</p>
</article>`

const groupSection = ([key, title], projects) => {
  const members = projects.filter((p) => p.group === key)
  return members.length === 0
    ? ''
    : `<div class="group"><h3>${esc(title)}</h3><div class="cards">${members.map(card).join('')}</div></div>`
}

const projectsSection = (projects) =>
  `<section id="projects" aria-labelledby="projects-title"><h2 id="projects-title">Projects</h2>${GROUPS.map((g) => groupSection(g, projects)).join('')}</section>`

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
<p class="actions"><a class="button" href="/home/voices.html">Hear the voices</a> <a class="button secondary" href="/home/contribute.html">Help your language</a></p></section>`

const newsLink = ({ url, titleHtml, lang }) => `<a href="${esc(url)}" lang="${esc(lang)}">${titleHtml}</a>`

// The newest post, in each language it was written in.
const newsStrip = (posts = []) => {
  const news = posts.filter((post) => post.slug === posts[0].slug)
  return news.length === 0 ? '' : `<p class="news"><span class="badge">New post</span> ${news.map(newsLink).join(' · ')}</p>`
}

const TOPICS = [
  { title: 'Kurmanji voices', text: 'Two speakers, Berfin and Renas. Type a sentence and hear it in your browser.', href: '/home/voices.html', logo: 'voice-models-logo.png' },
  { title: 'Screen readers', text: 'Use the voices with NVDA on Windows, and see what is ready on other systems.', href: '/home/platforms.html', logo: 'dengjen-nvda-logo.png' },
  { title: 'How words sound', text: 'Answer questions about your language, and we turn them into pronunciation rules.', href: '/edeng/next/volunteer.html', logo: 'zirek-avatar.png' },
  { title: 'Translation', text: 'One place to translate software into your language. We are still building it.', href: '/dengjen-werger/next/', logo: 'dengjen-werger-logo.png' },
]

const topic = ({ title, text, href, logo }) =>
  `<div class="card topic"><img class="card-logo" src="/assets/${esc(logo)}" alt="" width="64" height="64"><h3><a href="${esc(href)}">${esc(title)}</a></h3><p>${esc(text)}</p></div>`

const topicsSection = () =>
  `<section id="topics" aria-labelledby="topics-title"><h2 id="topics-title">What we work on</h2><div class="cards topics">${TOPICS.map(topic).join('')}</div></section>`

// The theme script looks for `article.doc`; role="none" keeps it from being read out as an article.
const mainContent = ({ projects, feed, posts }) =>
  `<article class="doc landing" role="none">${hero()}${newsStrip(posts)}${topicsSection()}${projectsSection(projects)}${releasesSection(feed)}${helpSection()}</article>`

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

module.exports = { renderPage, renderShell, esc, SITE, ORGANIZATION, DISCUSSIONS_URL }
