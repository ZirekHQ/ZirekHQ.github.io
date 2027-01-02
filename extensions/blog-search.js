'use strict'

const path = require('node:path')
const { createRequire } = require('node:module')
const { generateIndex } = require('@antora/lunr-extension')
const { loadPosts, includeDrafts, POSTS_DIR } = require('../scripts/blog/posts')

// The same copy of Lunr that the Antora extension builds the index with.
const lunr = createRequire(require.resolve('@antora/lunr-extension'))('lunr')

const COMPONENT = 'blog'
const INDEX_PATH = 'search-index.js'

const withoutAccents = (word) => word.normalize('NFD').replace(/\p{M}/gu, '')

/**
 * Lunr's own trimmer cuts every character outside a-z off the ends of a word, so "kurmancî" is
 * indexed as "kurmanc" and a search for it finds nothing. This one keeps letters of any alphabet
 * and also indexes the word without accents, so "kurmanci" finds it too.
 */
const trimmer = (token) => {
  const word = token.toString().replace(/^[^\p{L}\p{M}\p{N}_]+|[^\p{L}\p{M}\p{N}_]+$/gu, '')
  const plain = withoutAccents(word)
  const kept = token.update(() => word)
  return plain === word ? kept : [kept, kept.clone(() => plain)]
}

// Lunr warns about a function without a name. Only the search side of the index is saved, and this is not in it.
lunr.Pipeline.registerFunction(trimmer, 'zirekTrimmer')

/** A post in the shape the index generator expects of an Antora page. */
const toPage = (post) => ({
  out: {},
  contents: `<html><body><article class="doc"><h1 class="page">${post.titleHtml}</h1>${post.html}</article></body></html>`,
  src: { component: COMPONENT, version: '', stem: post.slug },
  pub: { url: post.url },
})

const withPosts = (contentCatalog, posts) => ({
  getPages: (filter) => [...contentCatalog.getPages(filter), ...posts.map(toPage).filter(filter)],
  getComponents: () => [...contentCatalog.getComponents(), { name: COMPONENT, versions: [{ version: '', title: 'Blog' }] }],
  getComponent: (name) => contentCatalog.getComponent(name),
})

const buildIndex = (playbook, contentCatalog, posts, logger = { info: () => undefined }) => {
  const original = lunr.trimmer
  lunr.trimmer = trimmer
  try {
    return generateIndex(playbook, withPosts(contentCatalog, posts), { logger })
  } finally {
    lunr.trimmer = original
  }
}

/** Adds the blog posts to the search index. List it after `@antora/lunr-extension`, which writes the index. */
function register () {
  this.on('beforePublish', ({ playbook, contentCatalog, siteCatalog }) => {
    const file = siteCatalog.getFiles().find((it) => it.out.path === INDEX_PATH)
    if (!file) throw new Error(`${path.basename(__filename)} must come after @antora/lunr-extension in the playbook`)
    const index = buildIndex(playbook, contentCatalog, loadPosts(POSTS_DIR, { drafts: includeDrafts() }))
    file.contents = generateIndex.createIndexFile(index).contents
  })
}

module.exports = { register, buildIndex }
