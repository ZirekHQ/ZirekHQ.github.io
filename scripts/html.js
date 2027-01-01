'use strict'

const { decodeHTMLStrict } = require('entities')

/** Turns character references such as `&amp;` and `&#8217;` into the characters they stand for, once. */
const decodeHtml = (text) => decodeHTMLStrict(text)

const plainText = (html) => decodeHtml(html.replace(/<[^<>]*>/g, ''))

module.exports = { decodeHtml, plainText }
