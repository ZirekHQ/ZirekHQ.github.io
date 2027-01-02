'use strict'

const { esc, renderShell, RELEASES_FEED } = require('./render')
const HIGHLIGHTS = require('../../data/highlights.json')

const OLDER_LISTED = 10
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const time = (date) => `<time datetime="${esc(date)}">${esc(DATE_FORMAT.format(new Date(date)))}</time>`
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`
const newestFirst = (a, b) => b.date.localeCompare(a.date)

// The release notes come first; highlights.json covers releases whose notes have no highlights.
const highlightsOf = ({ slug, releases: [latest] }, highlights) => {
  if (latest.highlights) return latest.highlights
  const entry = highlights[slug]
  return entry && latest.tag.startsWith(`v${entry.series}.`) ? entry.items : []
}

const highlight = ({ title, text }) => `<li><strong>${esc(title)}:</strong> ${esc(text)}</li>`

const highlightList = (items) => (items.length === 0 ? '' : `<ul class="highlights">${items.map(highlight).join('')}</ul>`)

const card = (highlights) => (project) => {
  const { slug, name, logo, releases: [latest] } = project
  return `
<div class="card release">
  <img class="card-logo" src="/assets/${esc(logo)}" alt="" width="48" height="48">
  <h3 id="${esc(slug)}">${esc(name)} <span class="badge version">${esc(latest.tag)}</span></h3>
  <p class="meta">${time(latest.date)}</p>
  ${highlightList(highlightsOf(project, highlights))}
  <p class="project-links">${link(latest.url, `${name} ${latest.tag} release notes`)}<br>${link(`/projects/#${slug}`, `About ${name}`)}</p>
</div>`
}

const olderItem = ({ name, tag, url, date }) => `<li>${link(url, `${name} ${tag}`)} ${time(date)}</li>`

const olderReleases = (projects) =>
  projects.flatMap(({ name, releases }) => releases.slice(1).map((release) => ({ ...release, name }))).sort(newestFirst).slice(0, OLDER_LISTED)

const olderSection = (older) =>
  older.length === 0
    ? ''
    : `<section id="older" aria-labelledby="older-title"><h2 id="older-title">Older releases</h2><ul class="feed">${older.map(olderItem).join('')}</ul></section>`

const released = (projects) =>
  projects.filter(({ releases }) => releases.length > 0).sort((a, b) => newestFirst(a.releases[0], b.releases[0]))

const content = (projects, highlights) => `<article class="doc projects" role="none"><h1 class="page">Release highlights</h1>
<p>What changed in the newest version of each project. ${link(RELEASES_FEED.href, 'Subscribe to releases (RSS)')}</p>
<section id="newest" aria-labelledby="newest-title"><h2 id="newest-title">Newest versions</h2>
${projects.length === 0 ? '<p>No releases yet.</p>' : `<div class="cards releases">${projects.map(card(highlights)).join('')}</div>`}</section>${olderSection(olderReleases(projects))}</article>`

const renderReleases = (model, highlights = HIGHLIGHTS) =>
  renderShell({
    page: { title: 'Release highlights · ZirekHQ', description: 'What is new in the ZirekHQ screen-reader add-ons, speech engine and language tools.', path: '/releases/', feeds: [RELEASES_FEED] },
    content: content(released(model.projects), highlights),
    layout: model.layout,
  })

/** The newest releases without highlights in their notes or in `data/highlights.json`, as "name tag". */
const projectsWithoutHighlights = (projects, highlights = HIGHLIGHTS) =>
  released(projects).filter((project) => highlightsOf(project, highlights).length === 0).map(({ name, releases }) => `${name} ${releases[0].tag}`)

module.exports = { renderReleases, projectsWithoutHighlights }
