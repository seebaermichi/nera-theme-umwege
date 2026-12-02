import { inject } from 'vitest'
import { subdirectorySuite } from '@nera-static/test-utils/theme'
import { BASE_PATH } from './variants.js'

const builds = inject('builds')

subdirectorySuite({
    publicDir: builds.sub.public,
    basePath: BASE_PATH,
    minUrls: 501,
    fonts: { dir: 'fonts/umwege', count: 6 },
})
