'use strict'

// The menu's groups, by docs component. The same groups as data/projects.json, which a UI helper cannot read.
const GROUPS = {
  'dengjen-nvda': 'screen-readers',
  'nvda-addon-testkit': 'screen-readers',
  'dengjen-werger': 'translation',
  home: undefined,
}

module.exports = (name) => (Object.hasOwn(GROUPS, name) ? GROUPS[name] : 'speech-synthesis')
