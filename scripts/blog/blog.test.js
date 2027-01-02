'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { loadPosts, parsePost, POSTS_DIR, FEEDS } = require('./posts')
const { renderPost, renderIndex } = require('./render')
const { blogFeed, releasesFeed } = require('./feeds')
const { renderPage } = require('../home/render')
const { layout } = require('../layout.fixture')
const { siteSitemap, addToIndex, addToRobots } = require('../seo')

const source = (over = '') => `= It's a <test> & more
:author: A Writer
:date: 2026-12-31
:description: About "this"
${over}
Read link:/home/[the docs] and link:?a=1&b=2[a query].

== Part

[.lang-ku]#Werger# text.
`
const post = (over, file = 'first-post.en.adoc') => parsePost(file, source(over))
const model = (posts) => ({ posts, layout })

test('a post takes its address and language from the file name', () => {
  const { url, lang, title, draft } = post('', 'first-post.ku.adoc')
  assert.deepEqual({ url, lang, title, draft }, { url: '/blog/ku/first-post/', lang: 'ku', title: 'It’s a <test> & more', draft: false })
})

test('a bad file name, date or missing field stops the build', () => {
  assert.throws(() => post('', 'First.adoc'), /name posts/)
  assert.throws(() => parsePost('a.en.adoc', source().replace('2026-12-31', '2026-02-30')), /real YYYY-MM-DD/)
  assert.throws(() => parsePost('a.en.adoc', source().replace(/:description:.*\n/, '')), /missing :description:/)
})

test('drafts are left out unless asked for, and newer posts come first', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  fs.writeFileSync(path.join(dir, 'old.en.adoc'), source().replace('2026-12-31', '2026-01-01'))
  fs.writeFileSync(path.join(dir, 'new.en.adoc'), source())
  fs.writeFileSync(path.join(dir, 'secret.en.adoc'), source(':draft:\n'))
  assert.deepEqual(loadPosts(dir).map((p) => p.slug), ['new', 'old'])
  assert.equal(loadPosts(dir, { drafts: true }).length, 3)
})

test('a :draft: line below the header stops the build', () => {
  assert.throws(() => parsePost('a.en.adoc', source('\n:draft:\n')), /put :draft: in the header/)
})

test('links to a section inside a post have a target', () => {
  assert.match(post('\nSee <<_part>>.\n').html, /id="_part"/)
})

test('a post page sets its language, has one h1 and marks Kurmanji words', () => {
  const html = renderPost(post('', 'first-post.ku.adoc'), model([]))
  assert.match(html, /<html lang="ku">/)
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1)
  assert.match(html, /<span lang="ku"/)
  assert.match(html, /href="\/blog\/">Blog</)
})

test('a post links to its own discussion, or to Discussions', () => {
  const own = post(':discussion: https://example.test/d/1\n')
  assert.match(renderPost(own, model([own])), /href="https:\/\/example\.test\/d\/1">Reply to this post/)
  assert.match(renderPost(post(), model([])), /ZirekHQ\.github\.io\/discussions">Reply to this post/)
})

test('translations of a post link to each other', () => {
  const posts = [post(), post('', 'first-post.ku.adoc')]
  assert.match(renderPost(posts[0], model(posts)), /href="\/blog\/ku\/first-post\/" lang="ku"/)
})

test('the index escapes titles and lists the feeds in use', () => {
  const html = renderIndex(model([post()]))
  assert.match(html, /&lt;test&gt; &amp; more/)
  assert.match(html, /href="\/blog\/en\/feed\.xml"/)
  assert.doesNotMatch(html, /href="\/blog\/ku\/feed\.xml"/)
})

test('the blog feed carries the whole post with absolute links', () => {
  const xml = blogFeed(FEEDS.en, [post()], 'en')
  assert.match(xml, /<content:encoded><!\[CDATA\[/)
  assert.match(xml, /href="https:\/\/zirekhq\.github\.io\/home\/"/)
  assert.match(xml, /first-post\/\?a=1&amp;b=2"/)
  assert.match(xml, /<pubDate>Thu, 31 Dec 2026 00:00:00 GMT<\/pubDate>/)
})

test('the blog feed leaves links in code samples as written', () => {
  const p = parsePost('a.en.adoc', source('\n----\n<a href="page.html">x</a>\n----\n'))
  assert.match(blogFeed(FEEDS.en, [p], 'en'), /&lt;a href="page\.html"&gt;/)
})

test('the releases feed names each release and escapes its link', () => {
  const xml = releasesFeed([{ project: 'p', tag: 'v1.0.0', date: '2026-10-06T00:00:00Z', url: 'https://example.test/?a&b' }])
  assert.match(xml, /<description>p v1\.0\.0 is out\. The release notes are on GitHub\.<\/description>/)
  assert.match(xml, /\?a&amp;b/)
})

test('named character references in a title become their characters', () => {
  const p = parsePost('a.en.adoc', source().replace("It's a <test> & more", 'Werger &copy; &mdash; news'))
  assert.equal(p.title, 'Werger © — news')
})

test('the landing page names the blog feed and shows the newest post in each language', () => {
  const posts = [post(), post('', 'first-post.ku.adoc'), post('', 'older.en.adoc')]
  const html = renderPage({ projects: [], feed: [], layout, blogFeeds: [FEEDS.all], posts })
  assert.match(html, /type="application\/rss\+xml" title="ZirekHQ blog" href="\/blog\/feed\.xml"/)
  assert.match(html, /<p class="news">.*\/blog\/en\/first-post\/.*\/blog\/ku\/first-post\/" lang="ku"/)
  assert.doesNotMatch(html, /\/older\//)
  const marked = parsePost('a.en.adoc', source().replace("It's a <test> & more", 'With [.lang-ku]#Werger#'))
  assert.match(renderPage({ projects: [], feed: [], layout, posts: [marked] }), /<p class="news">.*With <span lang="ku"/)
})

test('the sidebar lists the posts by language and marks the current one', () => {
  const posts = [post(), post('', 'first-post.ku.adoc')]
  const html = renderPost(posts[1], model(posts))
  assert.match(html, /<li class="nav-item is-active" data-depth="0" lang="ku"><span class="nav-text">Kurmancî/)
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1)
  assert.match(html, /is-current-page" data-depth="1"><a class="nav-link" href="\/blog\/ku\/first-post\/" aria-current="page"/)
})

test('the blog page is there before the first post', () => {
  assert.match(renderIndex(model([])), /No posts yet\./)
})

test('formatted titles render, and stay plain in metadata and feeds', () => {
  const p = parsePost('a.en.adoc', source().replace("It's a <test> & more", 'A *bold* [.lang-ku]#Werger#'))
  assert.equal(p.title, 'A bold Werger')
  const html = renderPost(p, model([p]))
  assert.match(html, /<h1 class="page">A <strong>bold<\/strong> <span lang="ku"/)
  assert.match(html, /<title>A bold Werger · ZirekHQ<\/title>/)
})

test('attributes and links are escaped exactly once', () => {
  const p = parsePost('a.en.adoc', source(':discussion: https://example.test/?a=1&b=2\n').replace('A Writer', 'Alice & Bob'))
  assert.equal(p.author, 'Alice & Bob')
  const html = renderPost(p, model([p]))
  assert.match(html, /By Alice &amp; Bob/)
  assert.match(html, /\?a=1&amp;b=2">Reply/)
  const quoted = { ...p, html: '<a href="https://example.test/?q=&#8220;x&#8221;">q</a>' }
  assert.match(blogFeed(FEEDS.en, [quoted], 'en'), /\?q=%E2%80%9Cx%E2%80%9D"/)
})

test('the English header and footer are marked as English on a Kurmanji page', () => {
  const html = renderPost(post('', 'first-post.ku.adoc'), model([]))
  assert.match(html, /<header lang="en" class="header">/)
  assert.match(html, /<footer lang="en" class="footer">/)
  assert.match(html, /href="#main" lang="en"/)
})

test('a post describes itself to search engines and names its translations', () => {
  const posts = [post(), post('', 'first-post.ku.adoc')]
  const html = renderPost(posts[0], model(posts))
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)[1])
  assert.equal(data['@type'], 'BlogPosting')
  assert.equal(data.headline, posts[0].title)
  assert.doesNotMatch(html, /<test>/)
  assert.match(html, /hreflang="ku" href="https:\/\/zirekhq\.github\.io\/blog\/ku\/first-post\/"/)
  assert.doesNotMatch(renderPost(posts[0], model([posts[0]])), /hreflang=/)
})

test('the sitemap holds the landing page, and the blog once it has posts', () => {
  assert.doesNotMatch(siteSitemap([]), /blog/)
  assert.match(siteSitemap([]), /<loc>https:\/\/zirekhq\.github\.io\/<\/loc>/)
  assert.match(siteSitemap([post()]), /<loc>[^<]*\/blog\/en\/first-post\/<\/loc><lastmod>2026-12-31</)
})

test('the sitemap index and robots.txt are extended once', () => {
  const index = addToIndex('<sitemapindex></sitemapindex>')
  assert.match(index, /sitemap-site\.xml/)
  assert.equal(addToIndex(index), index)
  const robots = addToRobots('User-agent: *\nAllow: /\n')
  assert.match(robots, /^Sitemap: https:\/\/zirekhq\.github\.io\/sitemap\.xml$/m)
  assert.equal(addToRobots(robots), robots)
})

test('every post in the repository parses', () => {
  assert.doesNotThrow(() => loadPosts(POSTS_DIR, { drafts: true }))
})
