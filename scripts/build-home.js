'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { loadProjects } = require('./home/data')
const { documentedVersions } = require('./home/versions')
const { renderPage, renderProjects } = require('./home/render')
const { renderReleases, projectsWithoutHighlights } = require('./home/releases-page')
const { releasesFeed } = require('./blog/feeds')
const { FEEDS, loadPosts, includeDrafts, POSTS_DIR } = require('./blog/posts')
const { readLayout } = require('./layout')

const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'build/site')
const SNAPSHOT = path.join(ROOT, 'data/snapshot.json')

const readSnapshot = async () => (fs.existsSync(SNAPSHOT) ? JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8')) : undefined)
const writeSnapshot = async (projects) => fs.writeFileSync(SNAPSHOT, `${JSON.stringify(projects, null, 2)}\n`)
const readdir = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : [])

const withPageData = (project) => ({
  ...project,
  versions: project.docsComponent ? documentedVersions(readdir, OUT, project.docsComponent) : [],
})

const feedOf = (projects) =>
  projects
    .flatMap((p) => p.releases.map((r) => ({ ...r, project: p.name })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8)

const main = async () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/projects.json'), 'utf8'))
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN
  const { projects, source, reason } = await loadProjects({ config, fetchFn: globalThis.fetch, token, readSnapshot, writeSnapshot })
  if (reason) console.warn(`landing page: using snapshot (${reason})`)
  const model = { projects: projects.map(withPageData), feed: feedOf(projects), layout: readLayout(OUT), blogFeeds: [FEEDS.all], posts: loadPosts(POSTS_DIR, { drafts: includeDrafts() }) }
  fs.cpSync(path.join(ROOT, 'home'), OUT, { recursive: true })
  fs.writeFileSync(path.join(OUT, 'index.html'), renderPage(model))
  fs.mkdirSync(path.join(OUT, 'projects'), { recursive: true })
  fs.writeFileSync(path.join(OUT, 'projects/index.html'), renderProjects(model))
  fs.mkdirSync(path.join(OUT, 'releases'), { recursive: true })
  fs.writeFileSync(path.join(OUT, 'releases/index.html'), renderReleases(model))
  projectsWithoutHighlights(model.projects).forEach((name) => console.warn(`release highlights: none for ${name} in its release notes or data/highlights.json`))
  fs.writeFileSync(path.join(OUT, 'releases.xml'), releasesFeed(model.feed))
  console.log(`landing page built from ${source} data`)
}

main().catch((err) => { console.error(err.message); process.exit(1) })
