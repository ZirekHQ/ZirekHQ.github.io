'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { esc, SITE } = require('./home/render')
const { loadPosts, POSTS_DIR } = require('./blog/posts')

const OUT = path.resolve(__dirname, '../build/site')
const SITEMAP = 'sitemap-site.xml'

const lastmod = (date) => (date ? `<lastmod>${esc(date)}</lastmod>` : '')

const urlEntry = ({ url, date }) => `<url><loc>${esc(SITE + url)}</loc>${lastmod(date)}</url>`

/** The landing page, the projects and releases pages and the published blog. Antora writes the sitemaps of the docs. */
const siteSitemap = (posts) => {
  const blog = posts.length === 0 ? [] : [{ url: '/blog/', date: posts[0].date }, ...posts]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[{ url: '/' }, { url: '/projects/' }, { url: '/releases/' }, ...blog].map(urlEntry).join('\n')}
</urlset>
`
}

const addToIndex = (index) => {
  if (!index.includes('</sitemapindex>')) throw new Error('sitemap.xml is not a sitemap index')
  return index.includes(SITEMAP) ? index : index.replace('</sitemapindex>', `<sitemap>\n<loc>${SITE}/${SITEMAP}</loc>\n</sitemap>\n</sitemapindex>`)
}

const addToRobots = (robots) => (/^Sitemap:/m.test(robots) ? robots : `${robots.trimEnd()}\nSitemap: ${SITE}/sitemap.xml\n`)

const edit = (file, change) => {
  const full = path.join(OUT, file)
  fs.writeFileSync(full, change(fs.readFileSync(full, 'utf8')))
}

const main = () => {
  fs.writeFileSync(path.join(OUT, SITEMAP), siteSitemap(loadPosts(POSTS_DIR)))
  edit('sitemap.xml', addToIndex)
  edit('robots.txt', addToRobots)
  console.log('seo: added the landing page and blog to the sitemap')
}

if (require.main === module) main()

module.exports = { siteSitemap, addToIndex, addToRobots }
