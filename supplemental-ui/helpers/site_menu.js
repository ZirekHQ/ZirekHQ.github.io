'use strict'

/**
 * The entries of one top menu, from the groups in this site's own docs/modules/ROOT/nav.adoc: the last group is
 * "community" and the groups before it are "learn". Pages that extensions/menus.js added count as "learn".
 */
module.exports = (menu, { data }) => {
  const trees = data.root.site.components.home.latest.navigation
  const groups = trees.flatMap(({ items = [] }) => items).filter(({ items = [] }) => items.length > 0)
  const community = groups.filter(({ generated }) => !generated).at(-1)
  return (menu === 'community' ? [community] : groups.filter((group) => group !== community)).flatMap(({ items }) => items)
}
