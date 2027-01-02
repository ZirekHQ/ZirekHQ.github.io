'use strict'

const { esc } = require('./html')

const langAttr = (lang) => (lang ? ` lang="${esc(lang)}"` : '')

const item = ({ href, html, current }) =>
  `<li class="nav-item${current ? ' is-current-page' : ''}" data-depth="1"><a class="nav-link" href="${esc(href)}"${current ? ' aria-current="page"' : ''}>${html}</a></li>`

const group = ({ title, lang, items }) =>
  `<li class="nav-item is-active" data-depth="0"${langAttr(lang)}><span class="nav-text">${esc(title)}</span><ul class="nav-list">${items.map(item).join('')}</ul></li>`

// On a phone the menu covers the page, so it closes when a link leads to a section of the same page.
const CLOSE_ON_SECTION = `document.querySelector('.nav-menu').addEventListener('click',function(e){if(e.target.closest('a[href^="#"]')&&document.querySelector('.nav-container').classList.contains('is-active'))document.getElementById('nav-toggle-1').click()})`

/**
 * The docs' sidebar, for pages that Antora does not build. The theme script finds its parts by these
 * class names and ids.
 */
const sidebar = ({ title, href, label, current, groups }) => `<div class="nav-container"><aside class="nav"><div class="panels">
<div class="nav-panel-menu is-active" data-panel="menu"><nav class="nav-menu" aria-label="${esc(label)}">
<div class="context" lang="en"><span class="title"><a class="nav-title-link" href="${esc(href)}"${current ? ' aria-current="page"' : ''}>${esc(title)}</a></span></div>
<ul class="nav-list">${groups.map(group).join('')}</ul>
<div class="toggle-sm"><button id="nav-toggle-2" class="nav-toggle" aria-label="Toggle navigation" lang="en"></button></div></nav></div>
<div class="nav-collapse"><button id="nav-collapse-toggle" aria-label="Collapse sidebar" lang="en"><span></span></button></div>
</div><div class="nav-resize"></div></aside></div>
<script>try{if(localStorage.getItem('sidebar')==='collapsed')document.body.classList.add('nav-sm')}catch(e){}${CLOSE_ON_SECTION}</script>`

module.exports = { sidebar }
