import { couplingSuite } from '@nera-static/test-utils/theme'
import { NON_PEER_PLUGIN_CLASSES, PLUGIN_CLASSES, PUBLIC_CLASSES } from './contract.js'
import { ROOT } from './variants.js'

couplingSuite({
    root: ROOT,
    classes: PUBLIC_CLASSES,
    plugins: { ...PLUGIN_CLASSES, ...NON_PEER_PLUGIN_CLASSES },
    minClasses: 41,
    scopes: { 'nav': '.site-header__nav', 'social-media-links': '.site-footer' },
})
