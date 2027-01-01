# Changelog

All notable changes to `@nera-static/theme-umwege` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the theme follows [semantic versioning](https://semver.org/) over its contract (see the README).

## [2.1.0] - 2027-01-01

### Changed

-   The peer range of the optional `@nera-static/plugin-images` is `^1.1.1` (was `^1.0.3`), the first version without `cheerio`, whose current release depends on a vulnerable `domutils`. It requires Node.js 22.12 or later, like the theme. No change to views, styles, classes or `config/theme.yaml`.

## [2.0.1] - 2026-12-27

### Fixed

-   Screen readers no longer read out the arrow (`↗`) of a link that already says in words that it opens a new tab, that is, a link with the hidden `new_tab_hint` of `@nera-static/plugin-link-attributes` 3.2.0 or later. The arrow stays visible. Links without the hint, such as the footer's social media links, keep the arrow in their accessible name as before.

## [2.0.0] - 2026-12-02

The theme on the conventions every Nera theme shares, and on the current majors of the plugins it styles. Its look, markup, public classes, tokens and `config/theme.yaml` keys are unchanged.

### Changed

-   **BREAKING**: the object that holds the theme's internal helpers is `neraTheme` (was `themeUmwege`), the name every Nera theme uses. It is not part of the contract, but a layout or partial your site copied from the theme and that calls `themeUmwege.…` fails the build until it says `neraTheme.…` (see Migration).
-   **BREAKING**: the stylesheet's own custom properties carry the theme's prefix `--umwege-`: `--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-text`, `--border`, `--focus`, `--sun`, `--coral`, `--sky`, `--font-body`, `--font-heading`, `--font-mono`, `--base`, `--measure`, `--width`, `--radius`, `--space`, `--band-soft`, `--blush`, `--ink-red`, `--ink-brown`, `--ink-blue`, `--shadow` and `--gutter` are now `--umwege-bg`, `--umwege-surface`, … `--umwege-gutter`. They are internal, but a site's `custom.css` that read or set one of them (for example `color: var(--sun)`) no longer reaches the theme's value until it uses the new name (see Migration). They can no longer collide with a site's own properties of the same name. The public `--theme-*` tokens are unchanged.
-   **BREAKING**: the optional peers are `@nera-static/plugin-search` `^3.0.0` (was `^2.3.0`) and `@nera-static/plugin-social-media-links` `^3.0.0` (was `^2.3.0`). Their markup and classes are the same as before, so the theme styles them unchanged; a site still on an older major of one of them gets a peer conflict from npm until it updates that plugin.
-   `pageLang(page)` trims the page's and the site's `lang` and falls back to `en`, and `<html lang>` is now `pageLang({ meta })`: the page's trimmed `lang`, else the site's, else `en`, as before for every site that sets a `lang`. A page in a site without any `lang` used to get `undefined` from `pageLang`; it now counts as English, and such a site sees it: the home's prints, boarding pass, cards and highlight list, the archive and the language switch count its pages as English; dates are formatted in English instead of the build machine's locale (`19. November 2026` becomes `November 19, 2026`, the archive's `19. Nov.` becomes `Nov 19`); the brand link points to the English home page (`/index.html`) instead of `/`; and the footer's legal links and the home's "Read more" link to the author now render where `footer_links` or `author.href` give a `{ en: … }` map (a plain path rendered before too).
-   The default of `color.bg` is written `#fff` (was `#ffffff`), the same colour; the inline token rule shows the short form.
-   The README's "Search" section follows plugin-search 3.0.0: `npx nera-search` publishes the template only, `include_script: false` in `config/search.yaml` drops the template's script tag, the `scripts-extra.pug` override loads `/_nera/search.js`, where every build puts the plugin's script, and `search_no_results` translates the "no results" message.
-   `CHANGELOG.md` is in the package.
-   Internal: `npm run lint` runs `nera-stan`, the tests use the theme suites of `@nera-static/test-utils`, and `npm test` runs the suite once (`npm run test:watch` watches). Two pairs of rules that repeated a selector (`body`, `.home-highlight`) are merged, with the same result. No published file names an internal spec section any more.

### Added

-   `theme.css` styles `search__empty`, the "no results" message `@nera-static/plugin-search`'s client shows when a query matches nothing: muted text (`color.muted` on `color.bg`, 6.3:1) under the input. It sets no `display`, so the client's `hidden` attribute stays in charge, and takes no space while it is empty. Its text is the template's `search_no_results` translation, `No results` without one.

### Migration from v1.x

1.  Search your site's `theme/views/` for the old name and rename it:

    ```bash
    grep -rn 'themeUmwege' theme/views
    ```

    ```pug
    //- before
    each href in themeUmwege.extraCss()
    //- after
    each href in neraTheme.extraCss()
    ```

    A site that only fills the seams and never copied a theme file has nothing to change.

2.  Search your own CSS for the theme's old property names and add the prefix:

    ```bash
    grep -rnE -- '--(bg|surface|text|muted|accent|accent-text|border|focus|sun|coral|sky|font-body|font-heading|font-mono|base|measure|width|radius|space|band-soft|blush|ink-red|ink-brown|ink-blue|shadow|gutter)([^a-z0-9-]|$)' theme/assets
    ```

    It finds both a property your CSS reads and one it sets:

    ```css
    /* before */
    :root { --sun: #ffd84d; }
    .note { background: var(--sun); }
    /* after */
    :root { --umwege-sun: #ffd84d; }
    .note { background: var(--umwege-sun); }
    ```

    Better still, read the public token (`var(--theme-color-sun)`), which no theme renames. To change a colour, font or size, set its token in `config/theme.yaml` as before.

3.  Update the plugins the theme styles, if your site uses them, to the majors it now names, and follow each plugin's own migration:

    ```bash
    npm install @nera-static/plugin-search@^3.0.0 @nera-static/plugin-social-media-links@^3.0.0
    ```

    With plugin-search 3, delete `theme/assets/js/search.js`, republish the template (`npx nera-search` after deleting `theme/views/vendor/plugin-search/`), set `include_script: false` in `config/search.yaml` and load `/_nera/search.js` in your `scripts-extra.pug` instead of `/js/search.js` (the README's "Search" section shows the override). To translate the "no results" message, add `search_no_results` to your translations.

## [1.1.1] - 2026-11-26

### Fixed

-   Search results stay inside a narrow window: the results grid has a `minmax(0, 1fr)` track and its rows break long words (`overflow-wrap: anywhere`), so at 390 px a row with hits no longer runs 11–43 px past the right edge. Wide windows are unchanged.

## [1.1.0] - 2026-11-25

### Added

-   `@nera-static/plugin-search` `^2.3.0` as an optional peer, styled when present: the input as a framed pill at the measure with its clear button as a petrol cross, the results as the archive's sand rows (title in Fraunces, snippet in DM Sans), the match in ink on sun, and an empty results list that takes no room (before a query, and when nothing matches). The classes are `search__title`, `search__input`, `search__results`, `search__item`, `search__link`, `search__description` and `search__highlight`. The theme adds no view, seam, key or `t()` key and no JavaScript.
-   README: a "Search" section with the setup, ready to copy — the `scripts-extra.pug` override that loads the plugin's script on the search page only, a `pages/search.pug` page type, `config/search.yaml` with one index per language, the search pages and the menu item.

### Fixed

-   On an archive row turned sun by hover, the location line is set in ink: muted on sun reaches only 4.3:1.
-   A page shorter than the window, such as the search page or a tag page with few posts, ends with the footer at the window's bottom instead of leaving white below it: the body is a column at least as high as the window, and main takes the rest.

## [1.0.1] - 2026-11-24

### Changed

-   README: where pictures are cut, a second case — a landscape whose subject sits at its lower edge, cropped to 2:1 at the bottom (`ratio=2:1&focus=50,100`) so the post's cover keeps it.

## [1.0.0] - 2026-11-24

### Added

-   The "Umwege" blog theme for travel writers, trips with facts, a route and places: `views/`, `assets/css/theme.css`, `config/theme.yaml` and self-hosted webfonts, presentation only — no JavaScript, no third-party request.
-   Page types `pages/home.pug` (the hero on a petrol band with the pictures of the three newest posts as tilted prints, the newest post as a boarding pass with its facts, the next posts as cards with location and fact chips, the first one wide, the tags as passport stamps, the highlight list on coral, the about block), `pages/post.pug` (header on the petrol band with the location chip and author line, a cover overlapping the band, the facts as four coloured tiles, the ordered list styled as the route, tags, series list, prev/next), `pages/archive.pug` (posts by year with a count, rows with picture, title, location and day and month, the stamps at the end), `pages/tag.pug` and `pages/default.pug` — the same page types as `@nera-static/theme-stack`, `@nera-static/theme-ansitz` and `@nera-static/theme-blog`.
-   The shell `layouts/layout.pug` with the blocks `head`, `header`, `main`, `footer` and `scripts`, and the partials `head.pug`, `tokens.pug`, `helpers.pug`, `header.pug`, `lang-switch.pug`, `footer.pug`, `scripts.pug`, `page-header.pug`, `post-card.pug`, `home-highlight.pug`, `home-series.pug` (renders nothing in Umwege) and `home-about.pug`.
-   The seams `head-extra.pug`, `feed-link.pug`, `nav-main.pug`, `footer-extra.pug`, `scripts-extra.pug`, `post-media.pug`, `card-media.pug`, `post-tags.pug`, `post-pagination.pug`, `tag-overview.pug` and `tag-cloud.pug`.
-   Tokens: the sixteen of the Nera themes plus `color.sun`, `color.coral` and `color.sky`. Keys `blog.home_posts` (the cards after the boarding pass, which is not counted), `blog.featured_series` (declared, not rendered), `blog.highlight_tag`, `author.name`, `author.bio`, `author.href`. Frontmatter `image`, `image_alt`, `location`, `tags`, `series`, `series_part`, `facts`.
-   `t()` keys: `Skip to content`, `Main navigation`, `Language`, `Legal`, `Recent posts`, `All posts`, `Latest post`, `Published`, `Updated`, `Series`, `Part`, `About the author`, `Read more`, `Tags`, `posts`.
-   Fonts: Fraunces (variable weight and optical size, upright and italic) and DM Sans (variable weight), Latin and Latin Extended, from the `@fontsource-variable` packages 5.3.0, under the SIL Open Font License 1.1, in `assets/fonts/umwege/` with their licence texts. Code uses the system's monospace font.
-   Links that open a new tab are marked with an arrow (`↗`, in CSS on `a[target="_blank"]`), so the change of context is visible (WCAG 3.2.5). The theme sets no `target` itself: a site opens external links in a new tab with `@nera-static/plugin-link-attributes` (links in page content) and `open_in_new_tab: true` in plugin-social-media-links (footer). Such a site turns off `nera check`'s opt-in rule `a11y-target-blank`; the README shows the setup.
-   Optional peers, styled when present: `@nera-static/plugin-images` `^1.0.3`, `plugin-navigation` `^3.1.0`, `plugin-page-pagination` `^2.4.0`, `plugin-social-media-links` `^2.3.0`, `plugin-tags` `^3.4.1`.
