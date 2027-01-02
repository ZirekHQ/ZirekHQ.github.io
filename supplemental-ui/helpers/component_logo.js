'use strict'

/** The logo of the project that a docs component belongs to, from data/projects.json (see extensions/menus.js). */
module.exports = (name, { data }) => data.root.site.keys.projects.find((project) => project.docsComponent === name)?.logo
