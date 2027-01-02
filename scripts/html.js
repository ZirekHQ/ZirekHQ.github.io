'use strict'

const { decodeHTMLStrict } = require('entities')

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (text = '') => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c])

/** Turns character references such as `&amp;` and `&#8217;` into the characters they stand for, once. */
const decodeHtml = (text) => decodeHTMLStrict(text)

const plainText = (html) => decodeHtml(html.replace(/<[^<>]*>/g, ''))

module.exports = { esc, decodeHtml, plainText }
