'use strict'

const fs = require('node:fs')
const path = require('node:path')
const asciidoctor = require('@asciidoctor/core')()
const { addLangAttributes } = require('../../extensions/lang-roles')
const { decodeHtml, plainText } = require('../html')

const POSTS_DIR = path.resolve(__dirname, '../../blog/posts')
const LANGUAGES = { en: 'English', ku: 'Kurmancî' }
const FEEDS = {
  all: { title: 'ZirekHQ blog', href: '/blog/feed.xml' },
  en: { title: 'ZirekHQ blog in English', href: '/blog/en/feed.xml' },
  ku: { title: 'ZirekHQ blog bi kurmancî', href: '/blog/ku/feed.xml' },
}
const FILE_RX = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ku)\.adoc$/
const DATE_RX = /^\d{4}-\d{2}-\d{2}$/

const includeDrafts = () => process.env.BLOG_DRAFTS === '1'

const required = (doc, name, file) => {
  const value = doc.getAttribute(name)
  if (!value) throw new Error(`${file}: missing :${name}:`)
  return decodeHtml(value)
}

const validDate = (date, file) => {
  const parsed = new Date(`${date}T00:00:00Z`)
  if (!DATE_RX.test(date) || Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(date)) {
    throw new Error(`${file}: :date: must be a real YYYY-MM-DD date`)
  }
  return date
}

/** Parses one post. The file name `<slug>.<lang>.adoc` gives its address and language. */
const parsePost = (file, source) => {
  const match = FILE_RX.exec(file)
  if (!match) throw new Error(`${file}: name posts <slug>.en.adoc or <slug>.ku.adoc`)
  const [, slug, lang] = match
  const doc = asciidoctor.load(source, { safe: 'secure', attributes: { showtitle: false } })
  const title = doc.getDocumentTitle()
  const discussion = doc.getAttribute('discussion')
  if (!title) throw new Error(`${file}: missing title`)
  const draft = doc.hasAttribute('draft')
  const html = addLangAttributes(doc.convert())
  // Converting applies attribute lines found below the header, which would otherwise publish a draft.
  if (!draft && doc.hasAttribute('draft')) throw new Error(`${file}: put :draft: in the header, with no blank line above it`)
  return {
    slug,
    lang,
    title: plainText(title),
    titleHtml: addLangAttributes(title),
    author: required(doc, 'author', file),
    date: validDate(required(doc, 'date', file), file),
    description: required(doc, 'description', file),
    discussion: discussion && decodeHtml(discussion),
    draft,
    url: `/blog/${lang}/${slug}/`,
    html,
  }
}

const byNewest = (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)

const loadPosts = (dir, { drafts = false } = {}) =>
  (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter((file) => file.endsWith('.adoc'))
    .map((file) => parsePost(file, fs.readFileSync(path.join(dir, file), 'utf8')))
    .filter((post) => drafts || !post.draft)
    .sort(byNewest)

module.exports = { loadPosts, parsePost, includeDrafts, POSTS_DIR, LANGUAGES, FEEDS }
