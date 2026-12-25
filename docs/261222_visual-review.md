# Portfolio visual review (2026-12-22)

Method: rendered every page at 1440 px and 390 px from a local checkout of raisinbran/design (same files GitHub Pages serves; the live host was blocked in my sandbox), plus read the HTML/CSS/JS. Written feedback only, no code changes. Photography was captured mid-lazy-load, so its grey tiles are a screenshot artifact; I judge it from the loaded rows and the CSS.

## Top improvements, ranked by impact
1. **Rebuild the home page on the shared page system** (details below). Biggest inconsistency and the biggest editability problem.
2. **Fix the home entry grid.** At desktop it is 2 columns with 3 cards, so Design sits alone on a second row with a big empty hole beside it. Use 3 equal columns (or a 1-wide + 2-stacked layout) at >=900 px.
3. **Consolidate CSS layers.** site.css has 56 `!important`, photography.css 34, projects.css 10. Class names like `r63-`, `r76-`, `r38-` and selectors like `html body .site-section-intro > h1` are patch-on-patch. Move tokens (font, ink, line, accent, gutter, max width) to one `:root` in site.css and delete the per-page copies.
4. **Make Design match Engineering.** It is the same accordion but weaker (see per-page notes).
5. **Mobile header.** The nav stacks the three links under the brand, using about 90 px of vertical space on every page. A single row with a smaller brand, or a compact menu, gives the content that space back.
6. **Photography loading polish.** Grey placeholders are plain flat boxes; add aspect-ratio-correct, softly tinted placeholders and a fade-in so scrolling never shows a wall of grey.

## Shared issues
- **Two width systems.** Home uses `.container` (1120 px minus 48), the rest use `--site-shell-max` 1200 / gutter 32. Edges nearly line up on desktop but not at tablet and phone widths.
- **Header layers.** Every page loads site.css over its own page CSS, and the nav/intro are overridden with `!important`, so a change in one place often does nothing.
- **Footer and nav markup is copy-pasted** into each HTML file (footer.html exists but is not included). One edit means four edits.
- **Image assets.** Some gallery images are full-size JPG/JPEG (`.JPG`, `_sd`, `_edit` mixes). Consistent webp plus width/height attributes would reduce layout shift.
- **Typography is consistent in family (Inter) but not in scale.** Home body copy is ~13 px muted; Engineering prose is ~15 px. Pick one prose size.
- **Bullets use the character `▸` inside paragraphs with `<br>`** on Engineering. Real `<ul>` lists would give proper wrapping and hanging indents, especially on mobile where long lines wrap under the glyph.
- **Dead/legacy files** (`rsncalculator-*`, `_archive_1_week`, `init.php`, `weebly.*`) clutter the root; not visual, but they make it harder to see what is live.

## Home page (priority)
**Visual inconsistencies**
- No `<h1>` or title block. Every other page opens with a large light-weight title plus a one-line subtitle; home opens with an edge-to-edge-in-container photo, then a hairline, then a small grey tagline ("At the intersection of engineering and design..."). The tagline is the closest thing to a page voice and it is the smallest text on the page.
- Cards: thin 1 px bordered white boxes with a ~34 px title. Engineering/Design pages use full-width image banners with white text on a shade and a chevron. Home looks like a different site. The photo-banner treatment (same `project-header` look) would carry the visual language over.
- Three previews at three aspect ratios (portrait-ish train, soft fog photo, dark illustration). Force one ratio (e.g. 4:3 or 3:2) so the row is even. The fog photo is low contrast and reads as a blank grey tile.
- Two large photos (hero and "field image") with no caption or text between them; the second one is purely decorative and repeats the hero subject (same guideway). It adds ~550 px of scroll and no information. Cut it or replace with an about/contact block.
- Hero image has an embedded watermark that shows in the corner on both large photos.
- Entry label arrow `↗` implies an external link; these are internal. Use `→`.
- Mobile: same stack works, but the hero is cropped to a thin strip right under the cramped two-row header.

**Structure / why it is hard to edit**
- Home is a hand-written `index.html` with its own stylesheet (`home.css`, 689 lines, first rule is a copy of the `:root` tokens and a `.nav` rule set that the home markup no longer appears to use). The other pages are generated from `data/*.json` between `portfolio-studio:... start/end` markers, but `index.html` has no such markers, so Portfolio Studio cannot edit it.
- Content is hard-coded in two places: card titles/descriptions in HTML, and preview image lists inside `js/home.js` (arrays of paths for engineering and design; photography pulled from the catalog). Changing a card means editing HTML and JS.
- The hero and field images live in `assets/homepage-2026/`, outside the `images/` folder and media catalog used by everything else, so the Media Library cannot see them.

**Recommendations to bring it into the same system**
1. Add `data/home-catalog.json` with: hero (image, alt, position), intro text, and a list of entries (title, description, href, preview source: `{type: "fixed", images:[...]}` or `{type: "catalog", tag: "..."}`), plus the optional closing image. Generate `index.html` between start/end markers exactly like Engineering and Design.
2. Give home the same header block as the other pages: `site-section-intro` with an `h1` (e.g. "Brandon J. Chen") and the tagline as the subtitle, then the hero. Drop `.hero-feature`, `.nav`, `.label`, `.r63/.r76` styles.
3. Render the entry list using the existing accordion banner look (`project-header` component), but as links with a cropped photo background and the arrow instead of a chevron, so all pages share one component and one set of hover/focus rules.
4. Move hero/field images into the Media Library so they are editable and get the same size/webp treatment.
5. Move `home.js` preview selection to read the same JSON (an `images` list per entry) instead of hard-coded arrays; keep the crossfade, but let it be optional per entry.
6. Delete `home.css` once the above uses site.css/projects.css; if some rules stay, keep them under 80 lines and tokenized.

## Engineering (quality bar)
Strong: clear title block, cohesive banner accordions, good gallery rhythm, readable prose width. Remaining polish:
- Collapsed banner heights vary per project (roughly 55-70 px in my render) because each uses its own `background-size`/position, so the stack looks slightly uneven. Fix one height and tune only the focal point.
- Banner text sits over busy images; the shade is uneven (e.g. Filtration, Peeler where the right half is bright). A consistent left-weighted gradient fixes legibility.
- Open card prose runs about 900 px wide (too long for 15 px text); cap at ~70ch or use a two-column layout (facts on the left: year, role; story on the right).
- The "Year ▸ 2019-2021" metadata would read better as a small definition list.
- Mobile: chevron button overlaps long titles ("Positive Train Control and Signal Systems", "Automotive Filtration Systems"); reserve right padding. Hyphenation mid-word ("sys-temwide") looks noisy; disable `hyphens:auto` on the mobile bullet list.
- Gallery on desktop is justified-row and good. Not verified: whether captions are visible on touch devices (CSS has a `hover:none` rule worth checking).

## Photography (close to bar)
- Filter pills are very small and low contrast (about 11 px); the active pill is good. Bigger hit target (36 px) and a visible count would help.
- Justified rows look good. Last row is left-aligned and short, which leaves a ragged edge; let it fill to a minimum width or hold the last row.
- Placeholders are flat grey boxes; use dominant-colour or blur-up.
- I did not test clicking a photo; if there is no lightbox/enlarge view, that is the biggest feature gap.
- The page has no photo captions or metadata unlike Engineering's figcaptions.

## Design (furthest from the bar of the content pages)
- Page is mostly empty: two closed banners and about 350 px of white above the footer (page height equals viewport). Open one section by default (like Engineering's first card) so the page is not blank.
- Banners are taller than Engineering's (160 px vs 128 px vs 55 px collapsed) with inline `min-height:10em`/`8em`, so the two do not match each other or Engineering. Use one banner height.
- The Industrial Design banner has a white-fading sketch with white text on the left half; contrast is poor. Needs the same shade as Engineering.
- Title "Design (archival work)" is long and it duplicates the nav label; the h1 should be "Design" and "archival work" belongs in the subtitle.
- Opened sections repeat the section name as an `h2` immediately below the banner that already says it. Drop the h2 or give the banner a different label.
- Image `alt` attributes are used as captions (e.g. "2018. Inkscape/Adobe Illustrator."), so assistive tech gets dates, not descriptions.
- Page has Google Analytics and a stray comment (`Font Awesome Brand Icons:`) in the head, unlike the other pages; the head is structured differently, so meta/OG tags are inconsistent across pages.

## Suggested order of work
1. Design page quick fixes (title, banner heights, shade, first section open): small, immediate.
2. Token/CSS consolidation (one `:root`, remove `!important` stacks): enables everything else.
3. Home page data-driven rebuild (home-catalog.json + generated block + shared header and banner component).
4. Mobile header and Engineering banner padding.
5. Photography placeholders, pill sizing, last row.
