'use strict'

const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const assert = require('node:assert/strict')
const { addUnlistedPages, withoutProject } = require('../extensions/menus')
const componentLogo = require('../supplemental-ui/helpers/component_logo')
const projectMenu = require('../supplemental-ui/helpers/project_menu')
const siteMenu = require('../supplemental-ui/helpers/site_menu')
const projects = require('../data/projects.json')
const projectGroups = require('../data/project-groups.json')

const entry = (url) => ({ content: url, url, urlType: 'internal' })
const page = (url, navtitle, attributes = {}) => ({ pub: { url }, src: { stem: url }, asciidoc: { navtitle, attributes } })
const menu = () => [{ items: [entry('/p/index.html'), { content: 'Guide', items: [entry('/p/guide/a.html')] }, { content: 'Work on it', items: [entry('/p/b.html#part')] }] }]
const START = '/p/index.html'

const context = (site) => ({ data: { root: { site: { keys: { projects, projectGroups }, ...site } } } })
const documented = projects.filter((p) => p.docsComponent)

test('a page that nav.adoc leaves out goes in a last group under its title', () => {
  const trees = menu()
  addUnlistedPages(trees, [page('/p/z.html', 'Last'), page('/p/new.html', 'New page')], START)
  const more = trees[0].items.at(-1)
  assert.equal(more.content, 'More')
  assert.deepEqual(more.items.map(({ content, url }) => [content, url]), [['New page', '/p/new.html'], ['Last', '/p/z.html']])
})

test('a page in a folder joins the entries of that folder', () => {
  const trees = menu()
  addUnlistedPages(trees, [page('/p/guide/b.html', 'B')], START)
  assert.deepEqual(trees[0].items[1].items.map(({ url }) => url), ['/p/guide/a.html', '/p/guide/b.html'])
  assert.equal(trees[0].items.length, 3)
})

test('a page joins its folder when that folder is at the top level of the menu', () => {
  const trees = [{ items: [entry(START), entry('/p/guide/a.html')] }]
  addUnlistedPages(trees, [page('/p/guide/b.html', 'B')], START)
  assert.deepEqual(trees[0].items.map(({ url }) => url), [START, '/p/guide/a.html', '/p/guide/b.html'])
})

test('listed, start and hidden pages are not added', () => {
  const trees = menu()
  const pages = [page(START, 'Start'), page('/p/b.html', 'B'), page('/p/h.html', 'H', { 'page-menu': 'hidden' })]
  assert.deepEqual(addUnlistedPages(trees, pages, START), [])
  assert.deepEqual(trees, menu())
})

test('a component without a menu is left alone', () => {
  assert.deepEqual(addUnlistedPages([], [page('/p/a.html', 'A')], START), [])
})

test('names the docs components that projects.json lacks', () => {
  assert.deepEqual(withoutProject([{ name: 'home' }, { name: 'dengjen' }, { name: 'nobody' }], projects), ['nobody'])
})

test('every documented project has a logo and a group that exists', () => {
  for (const { docsComponent, group } of documented) {
    const logo = componentLogo(docsComponent, context())
    assert.ok(logo && fs.existsSync(path.join(__dirname, '../supplemental-ui/img', logo)), docsComponent)
    assert.ok(projectGroups.some(({ key }) => key === group), docsComponent)
  }
  assert.equal(componentLogo('home', context()), undefined)
})

test('the Projects menu lists each documented project once, in its group', () => {
  const components = Object.fromEntries(['home', ...documented.map((p) => p.docsComponent)].map((name) => [name, { name }]))
  const groups = projectMenu(context({ components }))
  assert.deepEqual(groups.map(({ title }) => title), ['Screen readers', 'Speech synthesis', 'Translation'])
  assert.deepEqual(groups.flatMap((g) => g.components.map(({ name }) => name)).sort(), documented.map((p) => p.docsComponent).sort())
})

test('the top menus follow the groups of the home menu', () => {
  const group = (content, ...urls) => ({ content, items: urls.map(entry) })
  const navigation = [{ items: [entry('/home/'), group('Start', '/a'), group('More to learn', '/b'), group('Take part', '/c')] }]
  const urls = (name) => siteMenu(name, context({ components: { home: { latest: { navigation } } } })).map(({ url }) => url)
  assert.deepEqual(urls('learn'), ['/a', '/b'])
  assert.deepEqual(urls('community'), ['/c'])
  navigation[0].items.push({ ...group('More', '/d'), generated: true })
  assert.deepEqual(urls('learn'), ['/a', '/b', '/d'])
  assert.deepEqual(urls('community'), ['/c'])
})
