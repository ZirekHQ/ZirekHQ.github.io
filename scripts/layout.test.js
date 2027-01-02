'use strict'

const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const assert = require('node:assert/strict')
const { parseLayout } = require('./layout')
const { DOCS_PAGE } = require('./layout.fixture')

const partial = (name) => fs.readFileSync(path.join(__dirname, `../supplemental-ui/partials/${name}.hbs`), 'utf8')

test('takes the shared parts of a docs page and leaves its content', () => {
  const layout = parseLayout(DOCS_PAGE)
  assert.match(layout.head, /theme\(\)[\s\S]*site\.css[\s\S]*zirek\.css/)
  assert.match(layout.header, /<header class="header">[\s\S]*toggle\(\)/)
  assert.match(layout.footer, /<footer[\s\S]*site\.js/)
  assert.match(layout.icons, /favicon\.ico[\s\S]*favicon-180/)
  assert.doesNotMatch(Object.values(layout).join(''), /Oops|Page Not Found/)
})

test('a docs page without one of the parts stops the build', () => {
  assert.throws(() => parseLayout(DOCS_PAGE.replace(/<header[\s\S]*<\/header>/, '')), /no header/)
  assert.throws(() => parseLayout(DOCS_PAGE.replace(/<footer[\s\S]*<\/footer>/, '')), /no footer/)
})

test('the shared header links every part of the site', () => {
  const header = partial('header-content')
  for (const target of ['/projects/', '/projects/#releases', '/home/get-started.html', '/home/why.html', '/blog/', '/home/contribute.html']) {
    assert.ok(header.includes(`href="{{{siteRootPath}}}${target}"`), target)
  }
  assert.doesNotMatch(header, /href="#"/)
})

test('every documented project has a logo in the menu', () => {
  const componentLogo = require('../supplemental-ui/helpers/component_logo')
  const projects = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/projects.json'), 'utf8'))
  for (const { docsComponent } of projects.filter((p) => p.docsComponent)) {
    const logo = componentLogo(docsComponent)
    assert.ok(logo && fs.existsSync(path.join(__dirname, '../supplemental-ui/img', logo)), docsComponent)
  }
})

test('the menu groups projects as the projects page does', () => {
  const projectGroup = require('../supplemental-ui/helpers/project_group')
  const projects = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/projects.json'), 'utf8'))
  for (const { docsComponent, group } of projects.filter((p) => p.docsComponent)) assert.equal(projectGroup(docsComponent), group, docsComponent)
  assert.equal(projectGroup('home'), undefined)
})

test('the shared footer has a place for the visit-counter note', () => {
  assert.match(partial('footer-content'), /<\/div>\s*<\/footer>/)
})

test('docs pages have a skip link and its target', () => {
  assert.match(partial('header-content'), /class="skip-link" href="#main"/)
  assert.match(partial('main'), /<main id="main"[^>]*tabindex="-1"/)
})
