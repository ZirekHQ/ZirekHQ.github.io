'use strict'

const LOGOS = {
  'dengjen-nvda': 'dengjen-nvda-logo.png',
  'nvda-addon-testkit': 'nvda-addon-testkit-logo.png',
  'dengjen':'dengjen-logo.png',
  'dengjen-tashkeel': 'dengjen-tashkeel-logo.png',
  'dengjen-werger': 'dengjen-werger-logo.png',
  'edeng': 'edeng-logo.png',
  'espeak-ng-oxide': 'espeak-ng-oxide-logo.png',
  'piper-rs': 'dengjen-piper-rs-logo.png',
  'voice-models': 'voice-models-logo.png',
}

module.exports = function componentLogo (name) {
  return Object.hasOwn(LOGOS, name) ? LOGOS[name] : undefined
}
