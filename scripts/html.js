'use strict'

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' }

/** Turns character references such as `&amp;` and `&#8217;` into the characters they stand for, once. */
const decodeHtml = (text) =>
  text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (ref, dec, hex, name) => {
    if (dec) return String.fromCodePoint(Number(dec))
    if (hex) return String.fromCodePoint(Number.parseInt(hex, 16))
    return NAMED[name] ?? ref
  })

const plainText = (html) => decodeHtml(html.replace(/<[^<>]*>/g, ''))

module.exports = { decodeHtml, plainText }
