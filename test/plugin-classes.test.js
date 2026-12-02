import { pluginClassesSuite } from '@nera-static/test-utils/theme'
import { COMPUTED, PLUGIN_CLASSES } from './contract.js'
import { ROOT } from './variants.js'

pluginClassesSuite({ root: ROOT, plugins: PLUGIN_CLASSES, computed: COMPUTED })
