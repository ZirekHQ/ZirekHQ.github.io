'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { loadPosts, includeDrafts, POSTS_DIR, LANGUAGES, FEEDS } = require('./blog/posts')
const { renderPost, renderIndex } = require('./blog/render')
const { blogFeed } = require('./blog/feeds')

const OUT = path.resolve(__dirname, '../build/site')

const write = (url, content) => {
  const file = path.join(OUT, url.endsWith('/') ? `${url}index.html` : url)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

const main = () => {
  const posts = loadPosts(POSTS_DIR, { drafts: includeDrafts() })
  fs.rmSync(path.join(OUT, 'blog'), { recursive: true, force: true })
  if (posts.length === 0) return console.log('blog: no published posts, nothing written')
  const model = { posts, year: new Date().getFullYear() }
  posts.forEach((post) => write(post.url, renderPost(post, model)))
  write('/blog/', renderIndex(model))
  // Drafts can show up in a preview build, but never in a feed.
  const published = posts.filter((post) => !post.draft)
  write(FEEDS.all.href, blogFeed(FEEDS.all, published))
  Object.keys(LANGUAGES).forEach((lang) => write(FEEDS[lang].href, blogFeed(FEEDS[lang], published.filter((p) => p.lang === lang), lang)))
  console.log(`blog: wrote ${posts.length} posts`)
}

main()
