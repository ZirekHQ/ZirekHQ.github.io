'use strict'

const { esc, renderShell, SITE, ORGANIZATION, DISCUSSIONS_URL } = require('../home/render')
const { LANGUAGES, FEEDS } = require('./posts')

const TEXT = {
  en: { by: 'By', reply: 'Reply to this post', all: 'All posts', also: 'Also in' },
  ku: { by: 'Nivîskar:', reply: 'Bersiva vê nivîsê bide', all: 'Hemû nivîs', also: 'Herwiha bi' },
}

const dateText = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

// Kurmanji dates stay numeric: Node's locale data for `ku` is not reliable across versions.
const time = ({ date, lang }) => `<time datetime="${esc(date)}">${esc(lang === 'en' ? dateText(date) : date.split('-').reverse().join('.'))}</time>`

const draftBadge = (post) => (post.draft ? ' <span class="badge archived">Draft</span>' : '')

const feedsWithPosts = (posts) => [FEEDS.all, ...Object.keys(LANGUAGES).filter((lang) => posts.some((p) => p.lang === lang)).map((lang) => FEEDS[lang])]

const translationLinks = (post, posts) =>
  posts
    .filter((p) => p.slug === post.slug && p.lang !== post.lang)
    .map((p) => `<p>${esc(TEXT[post.lang].also)} <a href="${esc(p.url)}" lang="${esc(p.lang)}" hreflang="${esc(p.lang)}">${esc(LANGUAGES[p.lang])}</a></p>`)
    .join('')

const translations = (post, posts) => posts.filter((p) => p.slug === post.slug)

const alternates = (post, posts) => {
  const all = translations(post, posts)
  return all.length > 1 ? all.map((p) => ({ lang: p.lang, path: p.url })) : []
}

const blogPosting = (post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  datePublished: post.date,
  inLanguage: post.lang,
  url: SITE + post.url,
  image: `${SITE}/assets/social-preview.png`,
  author: { '@type': 'Person', name: post.author },
  publisher: ORGANIZATION,
})

const renderPost = (post, { posts, year }) => {
  const text = TEXT[post.lang]
  const main = `<main id="main" tabindex="-1"><article class="post">
<header><h1>${post.titleHtml}</h1><p class="meta">${esc(text.by)} ${esc(post.author)} · ${time(post)}${draftBadge(post)}</p>${translationLinks(post, posts)}</header>
${post.html}
<footer class="post-footer"><p><a href="${esc(post.discussion ?? DISCUSSIONS_URL)}">${esc(text.reply)}</a></p><p><a href="/blog/">${esc(text.all)}</a></p></footer></article></main>`
  const page = { title: `${post.title} · ZirekHQ`, description: post.description, path: post.url, feeds: feedsWithPosts(posts), type: 'article', alternates: alternates(post, posts), data: blogPosting(post) }
  return renderShell({ page, main, year, lang: post.lang, hasBlog: true })
}

const listItem = (post) => `
<li lang="${esc(post.lang)}"><h2><a href="${esc(post.url)}">${post.titleHtml}</a></h2>
<p class="meta">${time(post)} · ${esc(LANGUAGES[post.lang])}${draftBadge(post)}</p><p>${esc(post.description)}</p></li>`

const feedItem = ({ href, title }) => `<li><a href="${esc(href)}">${esc(title)}</a></li>`

const renderIndex = ({ posts, year }) => {
  const feeds = feedsWithPosts(posts)
  const main = `<main id="main" tabindex="-1"><h1>Blog</h1>
<ul class="feed">${posts.map(listItem).join('')}</ul>
<section id="subscribe" aria-labelledby="subscribe-title"><h2 id="subscribe-title">Subscribe</h2>
<p>Add one of these RSS feeds to a feed reader to get new posts in full.</p>
<ul class="links">${feeds.map(feedItem).join('')}</ul></section></main>`
  const page = { title: 'Blog · ZirekHQ', description: 'News and stories from ZirekHQ.', path: '/blog/', feeds }
  return renderShell({ page, main, year, hasBlog: true })
}

module.exports = { renderPost, renderIndex }
