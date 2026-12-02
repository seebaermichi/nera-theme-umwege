import { describe, it } from 'vitest'
import { expectCleanBuild } from '@nera-static/test-utils'
import { mirrorFixture } from '@nera-static/test-utils/theme'
import { ROOT } from './variants.js'

// The fixture's own config/validate.yaml is the strict one: every output
// rule at error but a11y-target-blank, because the theme opens external
// links in a new tab (validate.test.js holds it to that). The mirror takes
// the image cache the global setup warmed, so the photographs are not
// encoded again.
describe('the fixture site on this theme', () => {
    it('builds, checks and validates clean', async () => {
        const { site } = mirrorFixture({ root: ROOT, name: 'strict', cache: true })
        await expectCleanBuild(site, { root: ROOT })
    })
})
