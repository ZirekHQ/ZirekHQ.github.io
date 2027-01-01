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

const renderPost = (post, { posts, layout }) => {
  const text = TEXT[post.lang]
  const content = `<article class="doc post">
<header><h1 class="page">${post.titleHtml}</h1><p class="meta">${esc(text.by)} ${esc(post.author)} · ${time(post)}${draftBadge(post)}</p>${translationLinks(post, posts)}</header>
${post.html}
<footer class="post-footer"><p><a href="${esc(post.discussion ?? DISCUSSIONS_URL)}">${esc(text.reply)}</a></p><p><a href="/blog/">${esc(text.all)}</a></p></footer></article>`
  const page = { title: `${post.title} · ZirekHQ`, description: post.description, path: post.url, feeds: feedsWithPosts(posts), type: 'article', alternates: alternates(post, posts), data: blogPosting(post) }
  return renderShell({ page, content, layout, lang: post.lang })
}

const listItem = (post) => `
<li lang="${esc(post.lang)}"><h2><a href="${esc(post.url)}">${post.titleHtml}</a></h2>
<p class="meta">${time(post)} · ${esc(LANGUAGES[post.lang])}${draftBadge(post)}</p><p>${esc(post.description)}</p></li>`

const feedItem = ({ href, title }) => `<li><a href="${esc(href)}">${esc(title)}</a></li>`

const renderIndex = ({ posts, layout }) => {
  const feeds = feedsWithPosts(posts)
  const content = `<article class="doc post" role="none"><h1 class="page">Blog</h1>
${posts.length === 0 ? '<p>No posts yet.</p>' : `<ul class="feed">${posts.map(listItem).join('')}</ul>`}
<section id="subscribe" aria-labelledby="subscribe-title"><h2 id="subscribe-title">Subscribe</h2>
<p>Add one of these RSS feeds to a feed reader to get new posts in full.</p>
<ul class="links">${feeds.map(feedItem).join('')}</ul></section></article>`
  const page = { title: 'Blog · ZirekHQ', description: 'News and stories from ZirekHQ.', path: '/blog/', feeds }
  return renderShell({ page, content, layout })
}

module.exports = { renderPost, renderIndex }
