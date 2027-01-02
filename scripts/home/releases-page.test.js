'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { renderReleases, projectsWithoutHighlights } = require('./releases-page')
const { layout } = require('../layout.fixture')
const highlights = require('../../data/highlights.json')
const configured = require('../../data/projects.json')

const release = (tag, date = '2026-11-05T16:18:06Z') => ({ tag, date, url: `https://example.test/${tag}` })
const project = (over = {}) => ({ slug: 'dengjen', name: 'dengjen', logo: 'dengjen-logo.png', releases: [release('v6.0.1')], ...over })
const SAMPLE = { dengjen: { series: '6.0', items: [{ title: 'Signed <list>', text: 'Checks every file.' }] } }
const render = (projects, data = SAMPLE) => renderReleases({ projects, layout }, data)

test('a card has the version, the date, the highlights and links named after the project', () => {
  const html = render([project()])
  assert.match(html, /<h3 id="dengjen">dengjen <span class="badge version">v6\.0\.1<\/span><\/h3>/)
  assert.match(html, /<time datetime="2026-11-05T16:18:06Z">5 Nov 2026<\/time>/)
  assert.match(html, /<li><strong>Signed &lt;list&gt;:<\/strong> Checks every file\.<\/li>/)
  assert.match(html, /<a href="https:\/\/example\.test\/v6\.0\.1">dengjen v6\.0\.1 release notes<\/a>/)
  assert.match(html, /<a href="\/projects\/#dengjen">About dengjen<\/a>/)
})

test('highlights last for their whole series and never show for another one', () => {
  assert.match(render([project({ releases: [release('v6.0.9')] })]), /Signed/)
  for (const tag of ['v6.1.0', 'v7.0.0', 'v6.01.0']) {
    const html = render([project({ releases: [release(tag)] })])
    assert.doesNotMatch(html, /Signed/, tag)
    assert.ok(html.includes(`dengjen ${tag} release notes`), tag)
  }
})

test('highlights from the release notes replace the ones in highlights.json', () => {
  const fromNotes = project({ releases: [{ ...release('v6.0.1'), highlights: [{ title: 'From GitHub', text: 'Yes.' }] }] })
  const html = render([fromNotes])
  assert.match(html, /<strong>From GitHub:<\/strong> Yes\./)
  assert.doesNotMatch(html, /Signed/)
  assert.deepEqual(projectsWithoutHighlights([fromNotes], {}), [])
})

test('projects without a release have no card, and the newest release comes first', () => {
  const html = render([
    project({ slug: 'old', name: 'old', releases: [release('v1.0.0', '2026-01-01T00:00:00Z')] }),
    project({ slug: 'none', name: 'none', releases: [] }),
    project(),
  ])
  assert.doesNotMatch(html, /id="none"/)
  assert.ok(html.indexOf('id="dengjen"') < html.indexOf('id="old"'))
})

test('older releases are listed once, newest first, without the ones on the cards', () => {
  const html = render([project({ releases: [release('v6.0.1'), release('v5.0.0', '2026-10-01T00:00:00Z'), release('v5.1.0', '2026-10-06T00:00:00Z')] })])
  const older = html.slice(html.indexOf('id="older-title"'))
  assert.match(older, /<li><a href="https:\/\/example\.test\/v5\.1\.0">dengjen v5\.1\.0<\/a>[\s\S]*dengjen v5\.0\.0/)
  assert.doesNotMatch(older, />dengjen v6\.0\.1</)
})

test('the older list is left out when there is nothing older', () => {
  assert.doesNotMatch(render([project()]), /Older releases/)
})

test('the page says so when nothing is released', () => {
  assert.match(render([project({ releases: [] })]), /No releases yet\./)
})

test('the page has one h1, no skipped heading level, its address and the feed', () => {
  const html = render([project()])
  const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]))
  assert.equal(levels.filter((level) => level === 1).length, 1)
  levels.slice(1).forEach((level, i) => assert.ok(level <= levels[i] + 1))
  assert.match(html, /<link rel="canonical" href="https:\/\/zirekhq\.github\.io\/releases\/">/)
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" title="ZirekHQ releases" href="\/releases\.xml">/)
})

test('names the projects whose newest release has no highlights', () => {
  const projects = [project(), project({ slug: 'b', name: 'b' }), project({ slug: 'c', name: 'c', releases: [] })]
  assert.deepEqual(projectsWithoutHighlights(projects, SAMPLE), ['b v6.0.1'])
})

test('every entry of highlights.json is for a known project and is complete', () => {
  const slugs = configured.map(({ slug }) => slug)
  for (const [slug, { series, items }] of Object.entries(highlights)) {
    assert.ok(slugs.includes(slug), slug)
    assert.match(series, /^\d+\.\d+$/, slug)
    assert.ok(items.length >= 1 && items.length <= 4, slug)
    items.forEach(({ title, text }) => {
      assert.ok(title && !title.endsWith(':'), slug)
      assert.match(text, /\.$/, `${slug}: ${title}`)
    })
  }
})
