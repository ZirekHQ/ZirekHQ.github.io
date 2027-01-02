'use strict'

const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const assert = require('node:assert/strict')
const { renderPage, renderProjects } = require('./render')
const { layout } = require('../layout.fixture')

const project = (over = {}) => ({
  slug: 'dengjen-nvda', name: 'dengjen-nvda', tagline: 'tag', logo: 'dengjen-nvda-logo.png', group: 'screen-readers',
  docsComponent: 'dengjen-nvda', getUrl: 'https://example.test/get', getLabel: 'Download the add-on',
  releases: [{ tag: 'v4.1.0', date: '2026-10-01T00:00:00Z', url: 'u' }], versions: ['next', '4.x'],
  language: 'Python', license: 'GPL-2.0', stars: 3, openIssues: 2, ...over,
})
const model = (projects, feed = []) => ({ projects, feed, layout })
const configured = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/projects.json'), 'utf8'))
  .map((p) => ({ releases: [], versions: [], ...p }))

test('groups projects under their headings and omits empty groups', () => {
  const html = renderProjects(model([project()]))
  assert.match(html, /<h2 id="screen-readers-title">Screen readers<\/h2>/)
  assert.doesNotMatch(html, /Translation<\/h2>/)
})

test('a card carries the slug as its anchor and links the latest stable docs version', () => {
  const html = renderProjects(model([project()]))
  assert.match(html, /<article class="card" id="dengjen-nvda">/)
  assert.match(html, /href="\/dengjen-nvda\/4\.x\/">Documentation</)
})

test('an archived project is labelled and an active one is not', () => {
  assert.match(renderProjects(model([project({ archived: true })])), /<span class="badge archived">Archived<\/span>/)
  assert.doesNotMatch(renderProjects(model([project()])), /Archived/)
})

test('only unreleased docs fall back to next', () => {
  const html = renderProjects(model([project({ versions: ['next'] })]))
  assert.match(html, /href="\/dengjen-nvda\/next\/">Documentation</)
})

test('no Documentation link without a docs component or without built versions', () => {
  assert.doesNotMatch(renderProjects(model([project({ docsComponent: undefined })])), />Documentation</)
  assert.doesNotMatch(renderProjects(model([project({ versions: [] })])), />Documentation</)
})

test('omits the Releases link for a project without releases', () => {
  const getUrl = 'https://github.com/ZirekHQ/dengjen-nvda/releases'
  const releasesLink = /dengjen-nvda\/releases">Releases</
  assert.doesNotMatch(renderProjects(model([project({ getUrl, getLabel: 'Releases', releases: [] })])), releasesLink)
  assert.match(renderProjects(model([project({ getUrl, getLabel: 'Releases' })])), releasesLink)
  assert.match(renderProjects(model([project({ getUrl, getLabel: 'Releases', releases: [], hasReleasePage: true })])), releasesLink)
})

test('each release is one link named after its project and version', () => {
  const feed = [{ project: 'p', tag: '<v1.0.0>', date: '2026-10-06T00:00:00Z', url: 'https://example.test/r' }]
  const html = renderProjects(model([project()], feed))
  assert.match(html, /<li><a href="https:\/\/example\.test\/r">p &lt;v1\.0\.0&gt;<\/a> <time datetime="2026-10-06T00:00:00Z">2026-10-06<\/time><\/li>/)
})

test('the first button leads to Get started', () => {
  assert.match(renderPage(model([project()])), /<p class="actions"><a class="button" href="\/home\/get-started\.html">Get started<\/a>/)
})

test('has a skip link, one main landmark and exactly one h1', () => {
  for (const render of [renderPage, renderProjects]) {
    const html = render(model([project()]))
    assert.match(html, /<a class="skip-link" href="#main">/)
    assert.match(html, /<main id="main"/)
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1)
  }
})

test('heading levels never skip a level', () => {
  for (const render of [renderPage, renderProjects]) {
    const html = render(model(configured))
    const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]))
    assert.equal(levels[0], 1)
    levels.slice(1).forEach((level, i) => assert.ok(level <= levels[i] + 1, `h${level} after h${levels[i]}`))
  }
})

test('every in-page link has a matching id', () => {
  for (const render of [renderPage, renderProjects]) {
    const html = render(model(configured))
    const targets = [...html.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1])
    assert.ok(targets.length > 0)
    targets.forEach((id) => assert.ok(html.includes(`id="${id}"`), id))
  }
})

test('every image has an alt attribute', () => {
  for (const render of [renderPage, renderProjects]) {
    assert.doesNotMatch(render(model(configured)), /<img(?![^>]*\balt=)/)
  }
})

test('renders the ten configured projects and never nvdaku', () => {
  const html = renderProjects(model(configured))
  assert.equal(configured.length, 10)
  configured.forEach((p) => assert.ok(html.includes(`id="${p.slug}"`), p.slug))
  assert.doesNotMatch(html, /nvdaku/i)
})

test('sets the canonical URL and social image', () => {
  const html = renderPage(model([project()]))
  assert.match(html, /<link rel="canonical" href="https:\/\/zirekhq\.github\.io\/">/)
  assert.match(html, /property="og:image" content="https:\/\/zirekhq\.github\.io\/assets\/social-preview\.png"/)
})

test('omits the get link when it duplicates the Source link', () => {
  const html = renderProjects(model([project({ getUrl: 'https://github.com/ZirekHQ/dengjen-nvda', getLabel: 'Source' })]))
  assert.equal((html.match(/>Source</g) ?? []).length, 1)
})

test('never shows the raw NOASSERTION license', () => {
  assert.doesNotMatch(renderProjects(model([project({ license: 'NOASSERTION' })])), /NOASSERTION/)
})

test('card heading has no trailing space without a release badge', () => {
  const html = renderProjects(model([project({ slug: 'dengjen-tts-go', name: 'dengjen-tts-go', releases: [] })]))
  assert.match(html, /<h3>dengjen-tts-go<\/h3>/)
})

test('docs links and the nav point at the site root, not a language prefix', () => {
  const html = renderPage(model(configured))
  assert.match(html, /<a href="\/home\/">Docs<\/a>/)
  assert.match(html, /href="\/home\/why\.html">Why Zirek</)
  assert.doesNotMatch(html, /href="\/en\//)
})

test('visits are counted by a pinned script, and the footer says so', () => {
  const html = renderPage({ projects: [], feed: [], layout })
  assert.match(html, /<script data-goatcounter="https:\/\/zirekhq\.goatcounter\.com\/count" async src="https:\/\/gc\.zgo\.at\/count\.v\d+\.js" crossorigin="anonymous" integrity="sha384-[^"]{64}">/)
  assert.match(html, /We count visits to this page without cookies/)
})

test('old landing-page links to projects and releases lead to the projects page', () => {
  const script = /<script>(if\(.*?location\.replace.*?)<\/script>/.exec(renderPage(model(configured)))[1]
  const visit = (hash) => {
    let target
    const location = { hash, replace: (url) => { target = url } }
    new Function('location', script)(location)
    return target
  }
  assert.equal(visit('#dengjen-nvda'), '/projects/#dengjen-nvda')
  assert.equal(visit('#releases'), '/projects/#releases')
  assert.equal(visit('#help-wanted'), undefined)
  assert.equal(visit(''), undefined)
})

test('the projects page has a sidebar with a link to every project, in groups', () => {
  const html = renderProjects(model(configured))
  const nav = /<nav class="nav-menu" aria-label="Projects">[\s\S]*?<\/nav>/.exec(html)[0]
  configured.forEach((p) => assert.ok(nav.includes(`href="#${p.slug}"`), p.slug))
  for (const title of ['Screen readers', 'Speech synthesis', 'Translation']) assert.ok(nav.includes(`<span class="nav-text">${title}</span>`), title)
})
