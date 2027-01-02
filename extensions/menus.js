'use strict'

const PROJECTS = require('../data/projects.json')
const GROUPS = require('../data/project-groups.json')

const SITE_COMPONENT = 'home'
const REST = 'More'

const withoutHash = (url) => url.split('#')[0]
const folderOf = (url) => url.slice(0, url.lastIndexOf('/') + 1)
const isListed = (page) => page.asciidoc?.attributes?.['page-menu'] !== 'hidden'

const entriesOf = (items) => items.flatMap((item) => [item, ...entriesOf(item.items ?? [])])

/** The deepest list with a page from the same folder, so `guide/new.adoc` joins the other guide pages. */
const listForFolder = (list, folder) =>
  list.reduce((found, item) => found ?? listForFolder(item.items ?? [], folder), undefined) ??
  (list.some(({ url, urlType }) => urlType === 'internal' && folderOf(url) === folder) ? list : undefined)

const toEntry = (page) => ({ content: page.asciidoc?.navtitle ?? page.title ?? page.src.stem, url: page.pub.url, urlType: 'internal' })

const restOf = (list) => {
  const last = list.at(-1)
  if (last?.generated) return last.items
  const rest = { content: REST, items: [], generated: true }
  list.push(rest)
  return rest.items
}

/**
 * Adds the pages that no entry in `nav.adoc` links to. A page in a folder joins that folder's entries; any other
 * goes in a last group, "More". Returns the added pages.
 */
const addUnlistedPages = (trees, pages, startUrl) => {
  const tree = trees.at(-1)
  if (!tree) return []
  const linked = new Set(entriesOf(trees).filter(({ url }) => url).map(({ url }) => withoutHash(url)))
  const unlisted = pages
    .filter((page) => page.pub.url !== startUrl && !linked.has(page.pub.url) && isListed(page))
    .sort((a, b) => a.pub.url.localeCompare(b.pub.url))
  const root = folderOf(startUrl)
  const targets = unlisted.map((page) => {
    const folder = folderOf(page.pub.url)
    return folder === root ? undefined : trees.reduce((found, { items = [] }) => found ?? listForFolder(items, folder), undefined)
  })
  unlisted.forEach((page, i) => (targets[i] ?? restOf(tree.items ??= [])).push(toEntry(page)))
  return unlisted
}

const withoutProject = (components, projects) => {
  const known = new Set([SITE_COMPONENT, ...projects.map((p) => p.docsComponent)])
  return components.map(({ name }) => name).filter((name) => !known.has(name))
}

/**
 * Builds the menus from what the site already knows: gives the templates the projects and their groups from
 * `data/`, and lists pages that a project's `nav.adoc` leaves out.
 */
function register () {
  const logger = this.getLogger('menus')
  this.on('playbookBuilt', ({ playbook }) => {
    playbook.site.keys = { ...playbook.site.keys, projects: PROJECTS, projectGroups: GROUPS }
  })
  this.on('contentClassified', ({ contentCatalog }) => {
    const missing = withoutProject(contentCatalog.getComponents(), PROJECTS)
    if (missing.length > 0) throw new Error(`data/projects.json has no project with docsComponent: ${missing.join(', ')}`)
  })
  this.on('navigationBuilt', ({ contentCatalog, navigationCatalog }) => {
    for (const { name, versions } of contentCatalog.getComponents()) {
      for (const { version, url } of versions) {
        const trees = navigationCatalog.getNavigation(name, version) ?? []
        const pages = contentCatalog.getPages((page) => page.out && page.src.component === name && page.src.version === version)
        for (const page of addUnlistedPages(trees, pages, url)) {
          logger.info(`added to the ${name} ${version} menu: ${page.src.relative}`)
        }
      }
    }
  })
}

module.exports = { register, addUnlistedPages, withoutProject }
