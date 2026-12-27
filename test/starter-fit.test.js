// §S15 "Starter fit", with the page contents of §S11.7 (Umwege): the home
// shows the title and lead, the three newest posts with a picture as prints,
// the newest post as the boarding pass and the next `blog.home_posts` posts
// as cards, the first as post-card--featured (the pass is not counted,
// decided 2026-11-24); the tags as stamps; the highlight list; the about
// block. The archive groups by year with a count; a tag page has one <h1>;
// a post shows its tags, its series with the current part marked, its facts
// and the prev/next of plugin-page-pagination; a post without a picture
// renders no empty media element.
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { attr, countTags, elementByClass, page, pages, stripTags, tags } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

const builds = inject('builds')
const pub = builds.default.public
const sections = (html, className) => html.split(`<section class="${className}"`).slice(1).map((s) => s.split('</section>')[0])
const datetimes = (html) => tags(html, 'time').map((a) => attr(a, 'datetime'))
const isDescending = (list) => list.every((value, i) => i === 0 || list[i - 1] >= value)
const cardHrefs = (html) => tags(html, 'a').filter((a) => /post-card__link/.test(a)).map((a) => attr(a, 'href'))

describe('Starter fit: home', () => {
    const html = page(pub, 'index.html')

    it('shows the page title as the one <h1> and the lead on the petrol hero', () => {
        const hero = elementByClass(html, 'section', 'home-hero')
        expect(hero).toMatch(/<h1 class="home-hero__title">Detours worth the trip\.<\/h1>/)
        expect(hero).toMatch(/<p class="home-hero__lead">Umwege is German for the long way round\./)
        expect(countTags(html, 'h1')).toBe(1)
    })

    it('shows the pictures of the three newest posts with a picture as prints, captioned with their location', () => {
        const aside = elementByClass(html, 'div', 'home-hero__aside')
        expect(tags(aside, 'a').map((a) => attr(a, 'href'))).toEqual([
            '/posts/dolomites-without-a-car.html',
            '/posts/norwegian-coast-by-ferry.html',
            '/posts/erg-chebbi-before-the-sun.html',
        ])
        expect(countTags(aside, 'picture')).toBe(3)
        expect([...aside.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1])).toEqual(['Italy', 'Norway', 'Morocco'])
    })

    it('skips posts without a picture for the prints', () => {
        // allposts lists every post, but the prints still need a picture each
        const aside = elementByClass(page(builds.allposts.public, 'index.html'), 'div', 'home-hero__aside')
        expect(countTags(aside, 'a')).toBe(3)
        expect(countTags(aside, 'picture')).toBe(3)
    })

    it('shows the newest post as the boarding pass: label, date, title, its four facts, picture and Read more', () => {
        const [pass] = sections(html, 'home-pass')
        expect(html).toContain('<section class="home-pass" aria-label="Latest post">')
        expect(pass).toMatch(/<p><span>Latest post<\/span><time datetime="2026-11-12">November 12, 2026<\/time><\/p>/)
        expect(pass).toMatch(new RegExp(/<h2><a href="\/posts\/dolomites-without-a-car\.html">/.source
            + /Nine days in the Dolomites without a car<\/a><\/h2>/.source))
        expect(stripTags(elementByClass(pass, 'dl', 'home-pass__facts'))).toBe('Duration 9 days Getting there Night train On foot 132 km Spent €780')
        expect(pass).toMatch(/<picture>[\s\S]*alt="A mountain village in the snow/)
        expect(pass).toMatch(new RegExp(/<a class="button button--primary" /.source
            + /href="\/posts\/dolomites-without-a-car\.html">Read more<\/a>/.source))
    })

    for (const [lang, home, prefix] of [['en', 'index.html', '/posts/'], ['de', 'de/index.html', '/de/posts/']]) {
        it(`${lang}: lists the five posts after the pass's (home_posts: 5), newest first, the first featured`, () => {
            const [list] = sections(page(pub, home), 'post-list')
            expect(cardHrefs(list)).toEqual([
                'norwegian-coast-by-ferry',
                'erg-chebbi-before-the-sun',
                'jaipur-before-the-buses',
                'djerba-in-february',
                'more-churches-than-cafes',
            ].map((slug) => `${prefix}${slug}.html`))
            expect(countTags(list, 'article')).toBe(5)
            expect(list.match(/post-card--featured/g)).toEqual(['post-card--featured'])
            expect(list).toMatch(/<li class="post-list__item">\s*<article class="post-card post-card--featured">/)
        })
    }

    it('counts home_posts after the pass: the default of 7 and a site override', () => {
        expect(cardHrefs(sections(page(builds.overrides.public, 'index.html'), 'post-list')[0])).toEqual([
            '/posts/norwegian-coast-by-ferry.html',
            '/posts/erg-chebbi-before-the-sun.html',
        ])
        const all = sections(page(builds.allposts.public, 'index.html'), 'post-list')[0]
        expect(countTags(all, 'article')).toBe(13)
    })

    it('gives a card its picture with the location chip, title, description and the first three facts', () => {
        const [list] = sections(html, 'post-list')
        const first = list.split('<li class="post-list__item">')[1]
        expect(first).toMatch(new RegExp(/<div class="post-card__media">\s*<picture>/.source
            + /[\s\S]*<img class="post-card__image"[^>]*alt="A small ferry crossing a fjord/.source))
        expect(first).toMatch(new RegExp(/<span class="post-card__location">/.source
            + /<svg [^>]*aria-hidden="true"[\s\S]*?<\/svg>Norway<\/span>\s*<\/div>/.source))
        expect(first).toMatch(new RegExp(/<h3 class="post-card__title">/.source
            + /<a class="post-card__link" href="\/posts\/norwegian-coast-by-ferry\.html">/.source
            + /Nine ferries up the Norwegian coast<\/a><\/h3>/.source))
        expect(first).toMatch(/<p class="post-card__excerpt">Bergen to Tromsø without one long-distance bus/)
        expect(stripTags(elementByClass(first, 'ul', 'post-card__facts'))).toBe('14 days Ferry €1,320')
        expect(first).not.toMatch(/<time/)
    })

    it('shows a card without a picture with no media element', () => {
        const [list] = sections(page(builds.allposts.public, 'index.html'), 'post-list')
        const card = list.split('<li class="post-list__item">').find((item) => item.includes('packing-list'))
        expect(card).not.toContain('post-card__media')
        expect(card).not.toContain('<picture')
        expect(card).toMatch(/<p class="post-card__excerpt">Everything I take for three weeks/)
    })

    it('headings are t() keys: Recent posts with the more link All posts, Tags over the stamps', () => {
        const [list] = sections(html, 'post-list')
        expect(list).toMatch(new RegExp(/^>\s*<h2 class="post-list__title">Recent posts<\/h2>/.source
            + /<a class="post-list__more" href="\/archive\.html">All posts<\/a>/.source))
        expect(html).toMatch(/<section>\s*<h2>Tags<\/h2>\s*<section class="tag-cloud">/)
    })

    it('shows the highlight list: the tag as heading, the titles of the four newest posts with it', () => {
        const list = elementByClass(html, 'section', 'home-highlight')
        expect(list).toMatch(/^\s*<div>\s*<h2>Road notes<\/h2>/)
        expect(tags(list, 'a').map((a) => attr(a, 'href'))).toEqual([
            '/posts/packing-list.html',
            '/posts/night-trains-worth-the-bunk.html',
            '/posts/what-a-trip-costs.html',
            '/posts/booking-ferries.html',
        ])
        expect(list).toContain('>Three weeks in seven kilos: my packing list</a>')
        expect(list).not.toMatch(/<picture|\/tags\//)
    })

    it('shows the about block: initials, label, name, bio, Read more to author.href', () => {
        const about = elementByClass(html, 'section', 'home-about')
        expect(about).toMatch(/<span class="home-about__mark" aria-hidden="true">LS<\/span>/)
        expect(about).toMatch(/<p>About the author<\/p>\s*<h2>Lena Sommer<\/h2>\s*<p>Bookseller from Freiburg/)
        expect(about).toMatch(/<a class="button" href="\/about\.html">Read more<\/a>/)
        expect(elementByClass(page(pub, 'de/index.html'), 'section', 'home-about')).toMatch(/href="\/de\/ueber-mich\.html">Weiterlesen</)
    })

    it('renders no featured series (§S11.3: Umwege shows none)', () => {
        expect(html).not.toContain('home-series')
    })

    it('leaves out the highlight and about blocks without their keys', () => {
        const plain = page(builds.overrides.public, 'index.html')
        expect(plain).not.toContain('home-highlight')
        expect(plain).not.toContain('home-about')
    })

    it('without plugins keeps the prints and the pass readable, and renders no empty Tags heading', () => {
        const plain = page(builds.noplugins.public, 'index.html')
        expect(stripTags(elementByClass(plain, 'div', 'home-hero__aside'))).toBe('ItalyNorwayMorocco')
        expect(plain).toMatch(/<h2><a href="\/posts\/dolomites-without-a-car\.html">/)
        expect(plain).not.toContain('tag-cloud')
        // the heading is there, theme.css hides a section without the cloud
        expect(plain).toMatch(/<section>\s*<h2>Tags<\/h2>\s*<\/section>/)
    })
})

describe('Starter fit: post', () => {
    const html = page(pub, 'posts/dolomites-without-a-car.html')

    it('shows the header on the band: series line, location chip, author line with published and updated, title, lead', () => {
        const header = elementByClass(html, 'header', 'post__header')
        expect(header).toMatch(/^\s*<p class="post__series">Series: Alps without a car · Part 3<\/p>/)
        expect(header).toMatch(/<p class="post__location"><svg [^>]*aria-hidden="true"[\s\S]*?<\/svg>Italy<\/p>/)
        expect(header).toMatch(new RegExp(/<span class="post-author__mark" aria-hidden="true">LS<\/span>/.source
            + /<span class="post__author post-author__name">Lena Sommer<\/span>/.source))
        expect(header).toMatch(/Published <time class="post__date" datetime="2026-11-12">November 12, 2026<\/time>/)
        expect(header).toMatch(/Updated <time class="post__updated" datetime="2026-11-15">November 15, 2026<\/time>/)
        expect(header).toMatch(new RegExp(/<h1 class="post__title">/.source
            + /Nine days in the Dolomites without a car<\/h1>\s*<p class="post__lead">/.source
            + /Everyone told me you need one\./.source))
    })

    it('renders the cover through post-media, eagerly, right after the header', () => {
        expect(html).toMatch(new RegExp(/<\/header>\s*<div class="post__media">\s*<picture>[\s\S]*?/.source
            + /<img class="post__image" [^>]*alt="A mountain village in the snow[^"]*"[^>]*loading="eager"/.source))
    })

    it('renders no media element for a post without a picture', () => {
        const plain = page(pub, 'posts/packing-list.html')
        expect(plain).not.toContain('post__media')
        expect(plain).not.toMatch(/<picture|<img/)
        expect(plain).not.toContain('post__location')
    })

    it('shows its facts as four tiles under the cover, before the text', () => {
        const facts = elementByClass(html, 'dl', 'post-facts')
        expect(tags(facts, 'dt').length).toBe(4)
        expect(stripTags(facts)).toBe('Duration 9 days Getting there Night train On foot 132 km Spent €780')
        expect(html.indexOf('class="post-facts"')).toBeGreaterThan(html.indexOf('class="post__media"'))
        expect(html.indexOf('class="post-facts"')).toBeLessThan(html.indexOf('class="post__body"'))
    })

    it('outputs the route as an ordered list, the paired pictures and the yellow box from content', () => {
        const body = elementByClass(html, 'div', 'post__body')
        expect(body).toMatch(new RegExp(/<ol>\s*<li><strong>Day 1: Berlin to Bolzano<\/strong>/.source
            + / Night train via Munich, 11 hours<\/li>/.source))
        expect(countTags(body.split('<ol>')[1].split('</ol>')[0], 'li')).toBe(5)
        expect(body).toMatch(/<p>\s*<picture>[\s\S]*?<\/picture>\s*<picture>[\s\S]*?<\/picture>\s*<\/p>/)
        expect(body).toMatch(/<blockquote>\s*<p><strong>Worth knowing<\/strong> The guest card/)
    })

    it('shows its tags through the post-tags seam', () => {
        const postTags = elementByClass(html, 'div', 'post__tags')
        expect(postTags).toMatch(/<section class="tag-links">/)
        expect(tags(postTags, 'a').map((a) => attr(a, 'href'))).toEqual(['/tags/italy.html', '/tags/mountains.html', '/tags/first-snow.html', '/tags/without-a-car.html', '/tags/night-trains.html'])
    })

    it('lists the parts of its series, the current one marked', () => {
        const part = page(pub, 'posts/hut-to-hut-val-gardena.html')
        expect(part).toMatch(/<nav class="post-series" aria-label="Series">/)
        const series = elementByClass(part, 'nav', 'post-series')
        expect(series).toContain('<h2 class="post-series__title">Alps without a car</h2>')
        const items = series.split('<li ').slice(1)
        expect(items.length).toBe(3)
        expect(items[0]).toMatch(new RegExp(/^class="post-series__item"><span>01<\/span>/.source
            + /<a href="\/posts\/south-tyrol-wrong-season\.html">/.source))
        expect(items[1]).toMatch(new RegExp(/^class="post-series__item post-series__item--current"><span>/.source
            + /02<\/span><a href="\/posts\/hut-to-hut-val-gardena\.html" aria-current="page">/.source))
        expect(page(pub, 'de/posts/hut-to-hut-val-gardena.html')).toContain('<p class="post__series">Serie: Alps without a car · Teil 2</p>')
    })

    it('renders no series block or line and no facts for a post without them', () => {
        const plain = page(pub, 'posts/packing-list.html')
        expect(plain).not.toContain('post__series')
        expect(plain).not.toContain('post-series')
        expect(plain).not.toContain('post-facts')
    })

    it('shows previous / next from plugin-page-pagination, with the older post first', () => {
        const pagination = elementByClass(page(pub, 'posts/jaipur-before-the-buses.html'), 'div', 'post__pagination')
        expect(pagination).toMatch(/<nav class="page-pagination" aria-label="Pagination">/)
        expect(pagination).toMatch(new RegExp(/page-pagination__link--previous" /.source
            + /href="\/posts\/djerba-in-february\.html">Djerba in February, alone on the beach</.source))
        expect(pagination).toMatch(new RegExp(/page-pagination__link--next" /.source
            + /href="\/posts\/erg-chebbi-before-the-sun\.html">Erg Chebbi before the sun</.source))
    })

    it('links the feed through the feed-link seam', () => {
        expect(html).toMatch(/<link rel="alternate" type="application\/atom\+xml" href="\/feed\.xml"/)
        expect(page(pub, 'de/index.html')).toMatch(/<link rel="alternate" type="application\/atom\+xml" href="\/de\/feed\.xml"/)
    })
})

describe('Starter fit: archive, tag page, default page', () => {
    for (const [lang, archive, word] of [['en', 'archive.html', 'posts'], ['de', 'de/archiv.html', 'Reisen']]) {
        it(`${lang}: the archive groups the posts by year, newest first, with <n> ${word}`, () => {
            const html = page(pub, archive)
            const years = sections(html, 'post-archive__year')
            const counts = [5, 4, 3, 2]
            expect(years.map((s) => Number(/<h2>(\d{4})/.exec(s)[1]))).toEqual([2026, 2025, 2024, 2023])
            years.forEach((section, i) => {
                const dates = datetimes(section)
                expect(dates.length).toBe(counts[i])
                for (const date of dates) expect(date.startsWith(String(2026 - i))).toBe(true)
                expect(section).toMatch(new RegExp(`<span class="post-archive__count">${counts[i]} ${word}</span>`))
            })
            expect(isDescending(datetimes(html))).toBe(true)
            expect(html).toMatch(/<section class="tag-cloud">/)
        })
    }

    it('shows each archive row with its picture, title, location and day and month', () => {
        const [year] = sections(page(pub, 'archive.html'), 'post-archive__year')
        const row = year.split('<li class="post-archive__item">')[1]
        expect(row).toMatch(/^\s*<div>\s*<picture>[\s\S]*alt="A mountain village in the snow/)
        expect(row).toMatch(new RegExp(/<p><a href="\/posts\/dolomites-without-a-car\.html">/.source
            + /Nine days in the Dolomites without a car<\/a><span>Italy<\/span><\/p>/.source))
        expect(row).toMatch(/<time datetime="2026-11-12">Nov 12<\/time>/)
        // a post without a picture gets no empty media element
        const plain = page(pub, 'archive.html').split('<li class="post-archive__item">').find((item) => item.includes('packing-list'))
        expect(plain).toMatch(/^\s*<p><a href/)
    })

    it('renders every generated tag page with exactly one <h1>, through pages/tag.pug', () => {
        const tagPages = pages(pub).filter(({ file }) => /^(de\/)?tags\//.test(file))
        expect(tagPages.length).toBe(26)
        for (const { file, html } of tagPages) {
            expect(countTags(html, 'h1'), file).toBe(1)
            expect(html, file).toMatch(/<section class="tag-page">\s*<section class="tag-overview">/)
        }
        const italy = page(pub, 'tags/italy.html')
        expect(italy).toMatch(/<h1 class="tag-overview__title">Italy<\/h1>/)
        expect(countTags(italy, 'article')).toBe(3)
        expect(italy).toMatch(/<time class="tag-overview__item-date" datetime="2026-11-12">November 12, 2026<\/time>/)
        expect(page(pub, 'de/tags/italien.html')).toMatch(/<html lang="de">/)
    })

    it('without plugin-tags a tag page falls back to the title on the band and the body', () => {
        const source = fs.readFileSync(path.join(ROOT, 'views', 'partials', 'tag-overview.pug'), 'utf-8')
        expect(source.split('\n').filter((line) => line.trim() && !line.startsWith('//-'))).toEqual([
            'header.page__header',
            '    h1.page__title= meta.title || app.name',
            '.page__body',
            '    != content',
        ])
    })

    it('renders a default page as header and body, nothing beside them', () => {
        const html = page(pub, 'about.html')
        const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)[1]
        expect(main).toMatch(new RegExp(/^\s*<header class="page__header">\s*<h1 class="page__title">/.source
            + /Hello, I am Lena\.<\/h1>\s*<p class="page__lead">Bookseller from Freiburg/.source))
        expect(main.replace(/<header class="page__header">[\s\S]*?<\/header>/, '')).toMatch(/^\s*<div class="page__body">[\s\S]*<\/div>\s*$/)
        expect(main).not.toMatch(/<aside/)
    })
})

describe('Starter fit: external links open in a new tab', () => {
    it('opens external links in a new tab (plugin-link-attributes, social links), internal ones not', () => {
        const html = page(pub, 'about.html')
        const body = elementByClass(html, 'div', 'page__body')
        const external = tags(body, 'a').filter((a) => /^https?:/.test(attr(a, 'href')))
        expect(external.length).toBeGreaterThan(0)
        for (const a of external) {
            expect(attr(a, 'target')).toBe('_blank')
            expect(attr(a, 'rel')).toBe('noopener noreferrer')
        }
        for (const a of tags(html, 'a').filter((a) => /^\//.test(attr(a, 'href')))) expect(attr(a, 'target')).toBeUndefined()
        const footer = elementByClass(html, 'footer', 'site-footer')
        const social = tags(footer, 'a').filter((a) => /social-media-links__link/.test(a))
        expect(social.length).toBe(2)
        for (const a of social) expect(attr(a, 'target')).toBe('_blank')
        // and nothing opens a new tab without the plugins
        for (const { file, html: built } of pages(builds.noplugins.public)) expect(built, file).not.toContain('target="_blank"')
    })

    it('marks every link that opens a new tab with an arrow, in CSS only', () => {
        const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8')
        expect(css).toMatch(/a\[target='_blank'\]::after\s*\{[^}]*content: '\\00a0\\2197'/)
    })

    it('says it in words in content links only (new_tab_hint), in the page\'s language', () => {
        for (const [file, hint] of [['about.html', '(opens in new tab)'], ['de/ueber-mich.html', '(öffnet in neuem Tab)']]) {
            const external = [...page(builds.default.public, file).matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)]
                .filter(([, attrs]) => /^https?:/.test(attr(attrs, 'href')))
            const isSocial = ([, attrs]) => /social-media-links__link/.test(attrs)
            const content = external.filter((link) => !isSocial(link))
            const social = external.filter(isSocial)
            expect(content.length, file).toBeGreaterThan(0)
            for (const [, , inner] of content) {
                expect(inner.match(/<span class="nera-new-tab-hint"/g), file).toHaveLength(1)
                expect(stripTags(inner).endsWith(` ${hint}`), file).toBe(true)
            }
            expect(social.length, file).toBeGreaterThan(0)
            for (const [, , inner] of social) expect(inner, file).not.toContain('nera-new-tab-hint')
        }
    })

    it('keeps the arrow out of the name of a link with the hint, and of no other link', () => {
        const rules = [...fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
            .matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, prelude, body]) => [prelude.trim(), body])
        const every = rules.findIndex(([selector]) => selector === 'a[target=\'_blank\']::after')
        const hinted = rules.findIndex(([selector]) => selector === 'a:has(> .nera-new-tab-hint)::after')
        // same specificity, so the later rule wins
        expect(hinted).toBeGreaterThan(every)
        expect(rules[hinted][1]).toContain('content: \'\\00a0\\2197\' / \'\';')
        // the empty alternative text appears nowhere else on the arrow
        expect(rules.filter(([, body]) => /\\2197' \//.test(body))).toHaveLength(1)
        expect(rules[every][1]).toContain('content: \'\\00a0\\2197\';')
    })
})

describe('Starter fit: the cover on a phone (§S13; measured 350×263 at 390 px)', () => {
    const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
    const phone = css.slice(css.indexOf('@media (max-width: 900px)'))
    const rule = (text, selector) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter(([, prelude]) => prelude.split(',').map((x) => x.trim()).includes(selector))
        .map(([, , body]) => body).join('\n')

    it('sizes the cover by one rule only: the img at 4:3, no height on the media or the picture', () => {
        expect(rule(phone, '.post__media img')).toMatch(/aspect-ratio: 4 \/ 3/)
        for (const selector of ['.post__media', '.post__media picture', '.post__media > picture']) {
            expect(rule(css, selector), selector).not.toMatch(/(^|[^-])height/)
        }
    })
})

describe('Starter fit: a page shorter than the window', () => {
    const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
    const rule = (selector) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter(([, prelude]) => prelude.split(',').map((x) => x.trim()).includes(selector))
        .map(([, , body]) => body).join('\n')

    it('ends with the footer at the window\'s bottom: body is a column at least the window high, main grows', () => {
        const body = rule('body')
        expect(body).toMatch(/display: flex/)
        expect(body).toMatch(/flex-direction: column/)
        expect(body).toMatch(/min-height: 100vh/)
        expect(body).toMatch(/min-height: 100dvh/)
        expect(rule('.site-main')).toMatch(/flex: 1 0 auto/)
    })

    it('keeps every band at the full width: no band is a row or shrinks across', () => {
        for (const selector of ['body', '.site-header', '.site-main', '.site-footer']) {
            expect(rule(selector), selector).not.toMatch(/align-items|margin-inline: auto|margin: 0 auto/)
        }
    })
})
