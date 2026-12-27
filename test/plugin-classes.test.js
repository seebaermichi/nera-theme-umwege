import { pluginClassesSuite } from '@nera-static/test-utils/theme'
import { COMPUTED, NON_PEER_PLUGIN_CLASSES, PLUGIN_CLASSES } from './contract.js'
import { ROOT } from './variants.js'

pluginClassesSuite({
    root: ROOT,
    plugins: { ...PLUGIN_CLASSES, ...NON_PEER_PLUGIN_CLASSES },
    computed: COMPUTED,
})
