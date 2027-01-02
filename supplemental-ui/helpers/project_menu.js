'use strict'

/** The Projects menu: every group with the documented projects in it, in the order of the docs component titles. */
module.exports = ({ data }) => {
  const { keys, components } = data.root.site
  const groupOf = (name) => keys.projects.find((project) => project.docsComponent === name)?.group
  return keys.projectGroups
    .map(({ key, title }) => ({ title, components: Object.values(components).filter(({ name }) => groupOf(name) === key) }))
    .filter((group) => group.components.length > 0)
}
