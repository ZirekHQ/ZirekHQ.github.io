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

const byLanguage = (posts) => Object.keys(LANGUAGES).map((lang) => [lang, posts.filter((p) => p.lang === lang)]).filter(([, group]) => group.length > 0)

const navItem = (post, current) => {
  const here = post.url === current
  return `<li class="nav-item${here ? ' is-current-page' : ''}" data-depth="1"><a class="nav-link" href="${esc(post.url)}"${here ? ' aria-current="page"' : ''}>${post.titleHtml}</a></li>`
}

const navGroup = ([lang, group], current) =>
  `<li class="nav-item is-active" data-depth="0" lang="${esc(lang)}"><span class="nav-text">${esc(LANGUAGES[lang])}</span><ul class="nav-list">${group.map((post) => navItem(post, current)).join('')}</ul></li>`

/** The docs' sidebar, listing the posts. The theme script finds its parts by these class names and ids. */
const sidebar = (posts, current) => `<div class="nav-container"><aside class="nav"><div class="panels">
<div class="nav-panel-menu is-active" data-panel="menu"><nav class="nav-menu" aria-label="Blog posts">
<div class="context" lang="en"><span class="title"><a class="nav-title-link" href="/blog/"${current === '/blog/' ? ' aria-current="page"' : ''}>Blog</a></span></div>
<ul class="nav-list">${byLanguage(posts).map((group) => navGroup(group, current)).join('')}</ul>
<div class="toggle-sm"><button id="nav-toggle-2" class="nav-toggle" aria-label="Toggle navigation" lang="en"></button></div></nav></div>
<div class="nav-collapse"><button id="nav-collapse-toggle" aria-label="Collapse sidebar" lang="en"><span></span></button></div>
</div><div class="nav-resize"></div></aside></div>
<script>try{if(localStorage.getItem('sidebar')==='collapsed')document.body.classList.add('nav-sm')}catch(e){}</script>`

const renderPost = (post, { posts, layout }) => {
  const text = TEXT[post.lang]
  const content = `<article class="doc post">
<header><h1 class="page">${post.titleHtml}</h1><p class="meta">${esc(text.by)} ${esc(post.author)} · ${time(post)}${draftBadge(post)}</p>${translationLinks(post, posts)}</header>
${post.html}
<footer class="post-footer"><p><a href="${esc(post.discussion ?? DISCUSSIONS_URL)}">${esc(text.reply)}</a></p><p><a href="/blog/">${esc(text.all)}</a></p></footer></article>`
  const page = { title: `${post.title} · ZirekHQ`, description: post.description, path: post.url, feeds: feedsWithPosts(posts), type: 'article', alternates: alternates(post, posts), data: blogPosting(post) }
  return renderShell({ page, content, layout, lang: post.lang, sidebar: sidebar(posts, post.url) })
}

const card = (post) => `
<div class="card"><h3><a href="${esc(post.url)}">${post.titleHtml}</a></h3><p>${esc(post.description)}</p><p class="meta">${time(post)}${draftBadge(post)}</p></div>`

const languageSection = ([lang, group]) =>
  `<section lang="${esc(lang)}" aria-labelledby="posts-${esc(lang)}"><h2 id="posts-${esc(lang)}">${esc(LANGUAGES[lang])}</h2><div class="cards">${group.map(card).join('')}</div></section>`

const feedItem = ({ href, title }) => `<li><a href="${esc(href)}">${esc(title)}</a></li>`

const renderIndex = ({ posts, layout }) => {
  const feeds = feedsWithPosts(posts)
  const content = `<article class="doc blog" role="none"><h1 class="page">Blog</h1>
${posts.length === 0 ? '<p>No posts yet.</p>' : byLanguage(posts).map(languageSection).join('')}
<section id="subscribe" aria-labelledby="subscribe-title"><h2 id="subscribe-title">Subscribe</h2>
<p>Add one of these RSS feeds to a feed reader to get new posts in full.</p>
<ul class="links">${feeds.map(feedItem).join('')}</ul></section></article>`
  const page = { title: 'Blog · ZirekHQ', description: 'News and stories from ZirekHQ.', path: '/blog/', feeds }
  return renderShell({ page, content, layout, sidebar: sidebar(posts, '/blog/') })
}

module.exports = { renderPost, renderIndex }
