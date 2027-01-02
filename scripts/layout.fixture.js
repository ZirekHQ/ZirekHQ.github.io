'use strict'

const { parseLayout } = require('./layout')

/** The shape of Antora's 404 page, for tests that render a page without building the docs. */
const DOCS_PAGE = `<!DOCTYPE html>
<html lang="en"><head><title>Page Not Found</title>
<script>theme()</script>
<link rel="stylesheet" href="/_/css/site.css">
<link rel="stylesheet" href="/_/css/zirek.css">
<meta name="own-links" content="zirekhq.github.io">
<link rel="icon" href="/_/img/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/_/img/favicon-180.png">
</head><body class="status-404">
<header class="header"><nav aria-label="Main"><a href="/home/">Docs</a> <a href="/blog/">Blog</a></nav></header>
<script>toggle()</script>
<main class="article">Oops</main>
<footer class="footer"><div class="footer-legal"><p>Copyright</p></div></footer>
<script src="/_/js/site.js"></script>
</body></html>`

module.exports = { DOCS_PAGE, layout: parseLayout(DOCS_PAGE) }
