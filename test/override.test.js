import { inject } from 'vitest'
import { overrideSuite } from '@nera-static/test-utils/theme'
import { MARKER } from './variants.js'

const builds = inject('builds')

// noplugins drops every seam override of the fixture, footer-extra included
overrideSuite({
    overridden: builds.default.public,
    fallback: builds.noplugins.public,
    marker: MARKER,
    minPages: 38,
})
