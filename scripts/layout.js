'use strict'

const fs = require('node:fs')
const path = require('node:path')

const PAGE = '404.html'

const capture = (html, pattern, part) => {
  const match = pattern.exec(html)
  if (!match) throw new Error(`${PAGE} has no ${part}; did the docs UI bundle change?`)
  return match[1]
}

/**
 * Splits the docs' 404 page into the parts every page shares. Antora renders that page with
 * root-relative links and no sidebar, so its header and footer fit any page of the site.
 */
const parseLayout = (html) => ({
  head: capture(html, /(<script>(?:(?!<\/script>)[\s\S])*<\/script>\s*(?:<link rel="stylesheet"[^>]*>\s*)+)/, 'theme script and stylesheets'),
  meta: capture(html, /(<meta name="own-links"[^>]*>)/, 'own-links'),
  icons: capture(html, /((?:<link rel="(?:icon|apple-touch-icon)"[^>]*>\s*)+)/, 'icons'),
  header: capture(html, /<body[^>]*>([\s\S]*?<\/header>[\s\S]*?)<main/, 'header'),
  footer: capture(html, /<\/main>([\s\S]*?<footer[\s\S]*?)<\/body>/, 'footer'),
})

const readLayout = (out) => {
  const file = path.join(out, PAGE)
  if (!fs.existsSync(file)) throw new Error(`${file} is missing; build the docs first with "npm run build"`)
  return parseLayout(fs.readFileSync(file, 'utf8'))
}

module.exports = { parseLayout, readLayout }
