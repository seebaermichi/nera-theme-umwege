// §S15 "Contrast": the eight default pairs of §S2.7 and Umwege's added pairs
// of §S13, computed from config/theme.yaml, each reach 4.5:1 (WCAG 2.2
// relative luminance) and match the ratios §S13 records.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, loadYaml } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

// The defaults are written in the short form where one exists (`#fff`);
// the contrast helper reads `#rrggbb` only.
const long = (hex) => hex.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')
const color = Object.fromEntries(Object.entries(loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.color)
    .map(([name, value]) => [name, long(value)]))

// [fg, bg, ratio recorded in §S13]
const PAIRS = [
    ['text', 'bg', 16.2],
    ['text', 'surface', 13.6],
    ['muted', 'bg', 6.3],
    ['muted', 'surface', 5.3],
    ['accent', 'bg', 10.0],
    ['accent', 'surface', 8.4],
    ['accent_text', 'accent', 9.1],
    ['focus', 'bg', 5.9],
    // Umwege's added pairs (§S13): ink on the second colours, sun on petrol
    ['text', 'sun', 11.0],
    ['text', 'coral', 5.1],
    ['text', 'sky', 12.7],
    ['sun', 'accent', 6.8],
]

describe('Contrast', () => {
    for (const [fg, bg, recorded] of PAIRS) {
        it(`${fg} on ${bg} reaches 4.5:1 (§S13: ${recorded})`, () => {
            const ratio = contrast(color[fg], color[bg])
            expect(ratio).toBeGreaterThanOrEqual(4.5)
            expect(Math.abs(ratio - recorded)).toBeLessThan(0.15)
        })
    }
})
