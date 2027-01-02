'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { buildIndex } = require('../extensions/blog-search')
const { parsePost } = require('./blog/posts')

const source = `= Em kompîteran fêrî kurmancî dikin
:author: A
:date: 2027-01-01
:description: D

Destpêk.

== Berdewamkirina karê kesekî din

Ekranxwîn û "deng".
`
const docsPage = {
  out: {}, contents: '<html><body><article class="doc"><h1 class="page">Install</h1><p>Run dengjen.</p></article></body></html>',
  src: { component: 'dengjen', version: '', stem: 'install' }, pub: { url: '/dengjen/install.html' },
}
const catalog = { getPages: (filter) => [docsPage].filter(filter), getComponents: () => [{ name: 'dengjen', versions: [{ version: '', title: 'dengjen' }] }] }
const { index, store } = buildIndex({ env: {} }, catalog, [parsePost('first.ku.adoc', source)])
const search = (query) => [...new Set(index.search(query).map(({ ref }) => store.documents[ref.split('-')[0]].url))]

test('search finds blog posts and docs pages', () => {
  assert.deepEqual(search('ekranxwîn'), ['/blog/ku/first/'])
  assert.deepEqual(search('dengjen'), ['/dengjen/install.html'])
  assert.equal(store.componentVersions['blog/'].title, 'Blog')
})

test('search finds words that end in an accented letter, typed with or without the accent', () => {
  for (const word of ['kurmancî', 'kurmanci', 'fêrî', 'feri', 'karê', 'deng']) assert.deepEqual(search(word), ['/blog/ku/first/'], word)
})

test('a hit in a section links to that section', () => {
  const [{ hash }] = Object.values(store.documents).find((d) => d.component === 'blog').titles
  assert.equal(hash, '_berdewamkirina_karê_kesekî_din')
})
