'use strict'

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (text = '') => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c])

const SITE = 'https://zirekhq.github.io'
const ORG = 'https://github.com/ZirekHQ'
const ORG_BLOB = `${ORG}/.github/blob/main`
const CONTRIBUTING_URL = `${ORG_BLOB}/CONTRIBUTING.md`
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

const helpSection = () => `
<section id="help-wanted" aria-labelledby="help-title"><h2 id="help-title">Help wanted</h2>
<p>Many languages are badly served by assistive technology, Kurmanji among them, and most of the gap needs native speakers rather than programmers:</p>
<ul><li><strong>Translators</strong> for the NVDA add-ons, through Crowdin.</li>
<li><strong>Voice recordings</strong> for text-to-speech training.</li></ul>
<p>Speakers of any language are welcome, Kurdish or not; the work started with Kurmanji, but it is not limited to it.</p>
<p>On the synthesis side the shortage is different:</p>
<ul><li><strong>Windows testers</strong> for dengjen-nvda, especially against current NVDA releases.</li>
<li><strong>Co-maintainers.</strong> The add-on has one maintainer, which is one too few.</li></ul>
<p>${link('/home/contribute.html', 'Contribute')} (in Kurmanji and English) shows where to start for each role, and ${link('/home/get-involved.html', 'Get involved')} has the details. Open an issue on the relevant repository, and read the ${link(CONTRIBUTING_URL, 'contribution guide')}. You do not need to write code to help.</p></section>`

const supportSection = () => `
<section id="support" aria-labelledby="support-title"><h2 id="support-title">Support the work</h2>
<p>Contributions go through ${link('https://opencollective.com/zirek', 'Open Collective')}.</p></section>`

const DISCUSSIONS = ['Ask a question or report a word', `${ORG}/ZirekHQ.github.io/discussions`]

const COMMUNITY = [
  DISCUSSIONS,
  ['Contribute', `${ORG_BLOB}/CONTRIBUTING.md`],
  ['Security policy', `${ORG_BLOB}/SECURITY.md`],
  ['Code of conduct', `${ORG_BLOB}/CODE_OF_CONDUCT.md`],
  ['Support', `${ORG_BLOB}/SUPPORT.md`],
]

const linkItem = ([title, url]) => `<li>${link(url, title)}</li>`

const linkList = (links) => `<ul class="links">${links.map(linkItem).join('')}</ul>`

const communitySection = () =>
  `<section id="community" aria-labelledby="community-title"><h2 id="community-title">Community</h2>${linkList(COMMUNITY)}</section>`

const feedLink = ({ title, href }) => `<link rel="alternate" type="application/rss+xml" title="${esc(title)}" href="${esc(href)}">`

const ORGANIZATION = { '@type': 'Organization', name: 'ZirekHQ', alternateName: 'Zirek', url: `${SITE}/`, logo: `${SITE}/assets/zirek-avatar.png`, sameAs: [ORG, 'https://opencollective.com/zirek'] }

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

const head = ({ title, description, path, feeds = [], type = 'website', alternates = [], data }) => `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${esc(path)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${esc(type)}"><meta property="og:url" content="${SITE}${esc(path)}"><meta property="og:site_name" content="ZirekHQ">
<meta property="og:image" content="${SITE}/assets/social-preview.png"><meta name="twitter:card" content="summary_large_image">
<script>try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="icon" href="/assets/favicon.ico"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/home.css">${feeds.map(feedLink).join('')}${alternates.map(alternateLink).join('')}${structuredData(data)}</head>`

// `base` is '' on the landing page and '/' elsewhere, so section links work from every page.
const nav = ({ base, hasBlog }) => `<nav aria-label="Primary"><a href="${base}#projects">Projects</a><a href="/home/">Docs</a>${hasBlog ? '<a href="/blog/">Blog</a>' : ''}<a href="${base}#releases">Releases</a><a href="${base}#help-wanted">Help wanted</a><a href="${base}#support">Support</a><a href="${ORG}">GitHub</a></nav>`

const header = (navigation) => `
<header class="site-header"${navigation.shellLang}><a class="brand" href="/"><img src="/assets/zirek-avatar.png" alt="" width="32" height="32"><span>ZirekHQ</span></a>
${nav(navigation)}<button type="button" id="theme-toggle" class="theme-toggle" aria-label="Dark mode" aria-pressed="false" hidden>◐</button></header>`

const COUNTER = 'https://zirekhq.goatcounter.com/count'

// A pinned version with its hash: the browser refuses the script if the file ever changes.
const counterScript = `<script data-goatcounter="${COUNTER}" async src="https://gc.zgo.at/count.v5.js" crossorigin="anonymous" integrity="sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ"></script>`

const footer = (year, shellLang) => `<footer class="site-footer"${shellLang}><p>Copyright © ${esc(year)} ZirekHQ. Released under open-source licenses.</p>
${linkList([['GitHub', ORG], ...COMMUNITY.filter(([title]) => title !== 'Contribute')])}<p>We count visits without cookies, using ${link('https://www.goatcounter.com/privacy', 'GoatCounter')}.</p></footer>`

const hero = () => `
<section id="hero" aria-labelledby="hero-title"><h1 id="hero-title">${esc(MISSION)}</h1><p class="lead">${esc(LEAD)}</p>
<p class="actions"><a class="button" href="/home/voices.html">Hear the voices</a> <a class="button secondary" href="#projects">Browse projects</a> <a class="button secondary" href="/home/">Read the docs</a></p></section>`

const mainContent = ({ projects, feed }) =>
  `<main id="main" tabindex="-1">${hero()}${projectsSection(projects)}${releasesSection(feed)}${helpSection()}${supportSection()}${communitySection()}</main>`

const renderShell = ({ page, main, year, lang = 'en', base = '/', hasBlog = false }) => {
  // The header and footer are in English on every page.
  const shellLang = lang === 'en' ? '' : ' lang="en"'
  return `<!doctype html>
<html lang="${esc(lang)}">${head(page)}
<body><a class="skip-link" href="#main"${shellLang}>Skip to main content</a>${header({ base, hasBlog, shellLang })}${main}${footer(year, shellLang)}<script src="/assets/home.js" defer></script>${counterScript}</body></html>`
}

const renderPage = (model) =>
  renderShell({
    page: { ...HOME_PAGE, feeds: [RELEASES_FEED, ...(model.blogFeeds ?? [])] },
    main: mainContent(model),
    year: model.year,
    base: '',
    hasBlog: model.hasBlog,
  })

module.exports = { renderPage, renderShell, esc, SITE, ORGANIZATION, DISCUSSIONS_URL: DISCUSSIONS[1] }
