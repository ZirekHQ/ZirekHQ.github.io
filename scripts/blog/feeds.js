'use strict'

const { esc, SITE } = require('../home/render')
const { decodeHtml } = require('../html')

const rfc822 = (date) => new Date(date).toUTCString()

const absoluteTag = (tag, page) =>
  tag.replace(/\b(href|src)="([^"]*)"/g, (_, name, url) => `${name}="${esc(new URL(decodeHtml(url), page).href)}"`)

/** Feed readers have no base address, so links in a post's HTML become absolute. */
const absoluteLinks = (html, page) => html.replace(/<[a-z][^<>]*>/gi, (tag) => absoluteTag(tag, page))

const cdata = (html) => `<![CDATA[${html.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`

const element = (name, value) => (value ? `<${name}>${esc(value)}</${name}>` : '')

const content = (html) => (html ? `<content:encoded>${cdata(html)}</content:encoded>` : '')

const item = ({ title, link, date, description, html, author, lang }) => `
<item><title>${esc(title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid>
<pubDate>${rfc822(date)}</pubDate>${element('dc:creator', author)}${element('dc:language', lang)}
<description>${esc(esc(description))}</description>${content(html)}</item>`

const channel = ({ title, link, self, description, lang, items }) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel><title>${esc(title)}</title><link>${esc(SITE + link)}</link>
<atom:link href="${esc(SITE + self)}" rel="self" type="application/rss+xml"/>
<description>${esc(description)}</description>${element('language', lang)}${items.map(item).join('')}
</channel></rss>
`

const postItem = (post) => {
  const link = SITE + post.url
  return { ...post, link, html: absoluteLinks(post.html, link) }
}

const blogFeed = (feed, posts, lang) =>
  channel({
    title: feed.title,
    link: '/blog/',
    self: feed.href,
    description: 'News and stories from ZirekHQ, speech and screen-reader software for under-served languages.',
    lang,
    items: posts.map(postItem),
  })

const releasesFeed = (releases) =>
  channel({
    title: 'ZirekHQ releases',
    link: '/releases/',
    self: '/releases.xml',
    description: 'New versions of ZirekHQ software.',
    lang: 'en',
    items: releases.map((r) => ({ title: `${r.project} ${r.tag}`, link: r.url, date: r.date, description: `${r.project} ${r.tag} is out. The release notes are on GitHub.` })),
  })

module.exports = { blogFeed, releasesFeed }
