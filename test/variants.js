// The fixture variants the global setup builds once per run, and the values
// the tests read back from them.
import fs from 'node:fs'
import path from 'node:path'
import { listFiles, loadYaml, writeFiles } from '@nera-static/test-utils'
import { appendYaml } from '@nera-static/test-utils/theme'

export const ROOT = path.resolve(import.meta.dirname, '..')
export const SITE = path.join(ROOT, 'test', 'site')

export const OVERRIDE = { token: 'color.accent', value: '#006400' }

// A site token the theme does not define, with a value that would close the rule.
export const INJECTED = { token: 'color.injected', value: 'red}body{display:none' }

// What the fixture's footer-extra override prints.
export const MARKER = '<!-- fixture: footer-extra override-->'

export const BASE_PATH = '/sub'

// The fixture's search page (plugin-search), in both languages: its sources
// and the pages they build.
export const SEARCH_SOURCES = ['config/search.yaml', 'pages/search.md', 'pages/de/suche.md']
export const SEARCH_PAGES = ['search.html', path.join('de', 'suche.html')]

// `extra_css` of the overrides variant: one same-origin entry, then every
// form that points at another host or is not root-absolute.
export const EXTRA_CSS = [
    '/css/site.css',
    'https://example.org/x.css',
    '//example.org/y.css',
    '/\\example.org/z.css',
    '/\t/example.org/t.css',
    '/\r/example.org/r.css',
    '/\n/example.org/n.css',
    'css/relative.css',
]

export const VARIANTS = {
    // The fixture as committed.
    default: null,
    // Tokens: a changed accent and a site token with `}`; same origin only:
    // `extra_css` entries pointing at other hosts; a shorter home list. JSON
    // is YAML, and it writes the tab, CR and LF of EXTRA_CSS as escapes.
    overrides: (site) => writeFiles(site, {
        'config/theme.yaml': `${JSON.stringify({
            tokens: { color: { accent: OVERRIDE.value, injected: INJECTED.value } },
            extra_css: EXTRA_CSS,
            blog: { home_posts: 2 },
            footer_links: loadYaml(path.join(SITE, 'config', 'theme.yaml')).footer_links,
        }, null, 4)}\n`,
    }),
    // Without plugins: no plugin dependency, no vendor copies, no seam
    // overrides (every seam at the theme's default), no search page, page
    // type or config, and no .neraignore (without plugin-images the
    // originals are what the pages show).
    noplugins: (site) => {
        const pkgFile = path.join(site, 'package.json')
        const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf-8'))
        delete pkg.dependencies
        writeFiles(site, {
            'package.json': `${JSON.stringify(pkg, null, 4)}\n`,
            '.neraignore': null,
            ...Object.fromEntries(SEARCH_SOURCES.map((file) => [file, null])),
        })
        for (const dir of ['vendor', 'partials', 'pages']) {
            fs.rmSync(path.join(site, 'theme', 'views', dir), { recursive: true, force: true })
        }
    },
    // Every post on the home, so the posts without a picture are among the cards.
    allposts: (site) => {
        const file = path.join(site, 'config', 'theme.yaml')
        fs.writeFileSync(file, fs.readFileSync(file, 'utf-8').replace(/home_posts: \d+/, 'home_posts: 30'))
    },
    // Subdirectory deploy.
    sub: (site) => appendYaml(site, 'app.yaml', `base_path: ${BASE_PATH}`),
    // No `lang` in config/app.yaml and none in the English pages: their
    // <html lang> falls back to `en`.
    lang: (site) => {
        const edit = (file, change) => fs.writeFileSync(file, change(fs.readFileSync(file, 'utf-8')))
        edit(path.join(site, 'config', 'app.yaml'), (text) => text.replace(/^lang: .*\n/m, ''))
        for (const file of listFiles(path.join(site, 'pages'), ['.md'])) {
            edit(path.join(site, 'pages', file), (text) => text.replace(/^lang: en\n/m, ''))
        }
    },
    // Two translations entries but pages in one language only (what
    // `nera new --lang` leaves behind): no other language to link.
    onelang: (site) => fs.rmSync(path.join(site, 'pages', 'de'), { recursive: true, force: true }),
}
