# Site revision roadmap (second major revision)

Status: proposal, 2026-12-22. Nothing here is implemented. Findings come from [261222_visual-review.md](261222_visual-review.md) and a read of the repo, the live pages and Portfolio Studio. Decisions marked **owner** were stated by the site owner; everything else is a recommendation.

## Decisions already made (owner)
- The Design page title "Design (archival work)" is intentional.
- Legacy images that have not been ported to the newer format are intentionally left as they are. Do not report them as defects.
- Social share images (Open Graph) were never requested. Do not add them.
- The home layout must be able to change over time, so a block-based editor stays on the table.
- Remove existing `!important` rules and stop new ones.
- No bylines, co-author lines or attribution text in commits, PRs or repo files.

## 1. Site cleanup (small PRs, each with before/after desktop and mobile screenshots)
1. **Tokens in one place.** One `:root` in `css/site.css` for font, ink, line, accent, shell width and gutter. Remove the copies in `home.css`, `photography.css`, `projects.css`.
2. **Remove `!important`.** Counts today: `site.css` 56, `photography.css` 34, `projects.css` 10, `home.css` 4. Add a CI check that fails when any file's count rises above a stored baseline; lower the baseline as each file is cleaned.
3. **Generate nav and footer into every page** (between markers, like the project lists) instead of copy-pasting into each HTML file.
4. **Mobile header** on one row; reserve right padding so banner titles cannot run under the chevron.
5. **Design page**: one banner height shared with Engineering (Design overrides it inline at 10em and 8em; Engineering uses 5em), per-project crops, a section open by default.
6. **Repo root**: archive or remove `rsncalculator-*`, `_archive_1_week`, `init.php`, `weebly.*`.
7. **Engineering polish**: even banner heights, left-weighted shade, prose width cap, real lists for the bullet text, hyphenation off on mobile.
8. **Photography polish**: larger filter pills, last-row handling, tinted placeholders while images load, a check that an enlarged view exists.
9. **Accessibility**: contrast of filter pills and banner text; meaningful alt text on Engineering gallery images (about 50 are empty) and on Design (dates are used as alt text).
10. **Layout shift**: width and height attributes on gallery images (48 Engineering images lack them).
11. **Head tidy-up**: Engineering has no meta description; only Design links a favicon (the icon sits in `/design/`, browsers look at the domain root); Design still loads Google Analytics and the other pages do not. Check intent.

## 2. Media protection (owner's requested protections vs what exists)
Exists:
- Studio writes EXIF Artist/Copyright and XMP rights into every image it adds or replaces, including the PLUS `DataMining` AI/ML-training-prohibited marker and usage-terms text (`portfolio-studio/backend/imaging/render.ts`, defaults in `settings.ts`). Of 103 image files traced to the live pages, 98 carry it; the exceptions are two logo PNGs and three small webp home-preview thumbnails.
- Corner watermark (Studio, and the one-time batch in `docs/maintenance/site-watermark-README.md`).
- `js/site.js` blocks the context menu and dragging on content images and videos and turns off video download and picture-in-picture. This deters casual copying only.
- "© 2026 Brandon J. Chen" in every footer.

Missing or undocumented:
- No `robots.txt`, `ai.txt`, `llms.txt`, `noai`/`noimageai` meta tags, `tdm-reservation` tag, LICENSE or terms page. A `robots.txt` only works at the domain root, so it would have to live in a `raisinbran.github.io` user-site repository, not here.
- No visible rights or anti-AI wording on any page.
- The policy is not described in `README.md` or `AGENTS.md`, so a future agent has no instruction to keep it.
- GitHub Pages cannot send `X-Robots-Tag` headers.
- Metadata and `noai` tags are opt-out signals honoured only by cooperative crawlers; the watermark is the only protection that survives copying.

Proposed:
1. Add `<meta name="robots" content="noai, noimageai">` to every page (generated with the shared head).
2. Add a short rights note to the footer or a small page.
3. Write the policy into `AGENTS.md` (what exists, what must not be removed).
4. CI check that every image referenced by a live page still carries the rights marker; fix the 3 webp thumbnails.
5. Optional: `robots.txt` with AI-crawler rules in the user-site repo.

## 3. Home page
Problems: no title block, bordered cards unlike the banner style of other pages, three previews with different ratios, orphaned Design card at desktop widths, two large photos that repeat each other, `home.css` carries its own tokens. `index.html` has no Portfolio Studio markers, card text is in HTML, preview lists are in `js/home.js`, and the hero images live in `assets/homepage-2026/` outside the media catalog.

Editor options:

| | Form on a fixed layout | Block-based layout editor |
|---|---|---|
| Edits | Text, photos, links | Also add, remove, reorder and restyle sections |
| Layout change later | Needs code | Done in the app |
| Build size | Small | Larger: block model, renderer per block, reorder UI |
| Risk | Very low | Moderate; constrained options keep it responsive |
| Free-form placement | No | No (and not recommended) |

Recommendation: the owner wants the layout to evolve, so build the block model, in stages: (1) data model and generator with 3-4 block types matching today's page (hero, intro text, card row, image band), producing the same visible page; (2) a list editor with up/down and an options panel; (3) drag and drop last. Stage 1 is a prerequisite for any Home editor, so it is not wasted if the plan changes.

The editor belongs **inside Portfolio Studio**, as a Home section next to Photography, Engineering and Design, writing `data/home-catalog.json` and regenerating the marked region of `index.html` on Save, like the other sections.

## 4. Portfolio Studio consistency (audit)
Scope read: `portfolio-studio/frontend/` (about 4,900 lines across Photography, Engineering, Archive/Design, Media, Photo Editor, Settings, Help) and `docs/architecture.md`.

Shared today: one sidebar, one Save/Preview/Reload bar, one unsaved-edits store with undo (`app/editor.ts`), and shared `ItemList`, `EditorColumns`, `RichText`, `Notices`, `LibraryPicker`. Mantine is used throughout.

Divergences found:
1. **Terminology.** The sidebar says "Design", the code and data say "archive". The Photo Editor's destination field is labelled "Pages", while Media says "Show files on" and Photography uses tags. Items are "photos", "projects", "files" and "media" depending on the screen. The Engineering "Media" sub-section and the top-level "Media" tool are different things with the same name. A one-page glossary would settle the words.
2. **Parallel implementations.** `EngineeringView.tsx` (421 lines) and `ArchiveView.tsx` (403) are separate copies of the same pattern (project list, cover path and position, heading, context, expanded, caption, credit, alt text). Fields drift: Engineering has Hero, Visible, Body, Poster path; Design has Crop mode, Prominence, Image path. Same concept, different options.
3. **Ordering.** Photography uses drag and drop (`@dnd-kit`, its own code plus an arrangement tool and locks); Engineering and Design use "Move up/down" buttons and the shared `ItemList`. Drag, lock and auto-arrange exist in only one section.
4. **Layout.** Photography and Media use a list-plus-detail layout with a search box; Engineering and Design use list-plus-editor columns without search; the Photo Editor is a full-screen tool with its own header (`Title order=3`), and Media edits through a modal.
5. **Save model.** Photography, Engineering and Design edit unsaved state in the shared store and save with Ctrl+S. Photo Editor's Add and Edit Image require saved edits first, and Media applies changes through separate actions. Users must learn two models.
6. **Feature parity gaps.** Search exists only in Photography and Media. Add-from-library exists in Engineering and Design only. Undo/redo is global in the store but also separately built into the Photo Editor. Photography has tags and locks that no other section has.
7. **Styling.** About 25 inline `style` props and 30 dimmed-text uses across the views rather than shared components.

What it takes to make them coherent before adding Home/blocks (rough order):
1. Write a short glossary and rename UI labels (and, later, code) to match: Design not archive; one word for item types; one name for the Media tool vs per-project media.
2. Extract a shared **ProjectEditor** for Engineering and Design: same fields, options toggled per page, so new options appear in both.
3. Standardise the list: one reorder component (drag plus keyboard/button) used by Photography, Engineering, Design and, later, Home blocks.
4. Define one page template: list pane (search, add, reorder) plus detail pane, with the same header, empty state and Remove placement.
5. Decide one save model and show unsaved state the same way everywhere (Media and Photo Editor included, or clearly marked as "saves immediately").
6. A parity checklist doc: which section supports search, library picker, undo, reorder, preview; fill the gaps or record why not.
7. Only then add Home, built from the shared pieces (list, detail pane, block option panels). The block renderer should share its option components with the shared project editor.

Each step is a small PR and can be done without changing the generated website.

## 5. Other considerations for the revision
- Visual regression check in CI: screenshots of each page at two widths for every PR (also gives reviewers before/after images).
- Local preview in one command (`python3 -m http.server 8000` in the repo folder), since GitHub Pages only serves the main branch.
- About page and résumé link; the résumé PDF is in the repo but no page links it.
- Deep links open the matching project (`#collapseBolt` already exists).
- Copy the existing strip-attribution workflow (`tools/strip_attribution.py`) from scrb or Photo-Mapper so tool-added PR footers are removed automatically.
- A rule: no new page-specific CSS file or `!important` without review.

## Suggested order
1. CI guards (`!important` baseline, rights-marker check, strip-attribution workflow).
2. Design page quick fixes, tokens, nav/footer generation, mobile header.
3. Studio coherence steps 1-6.
4. Home block model and renderer, then the Home section in Studio.
5. Engineering and Photography polish, accessibility and layout-shift work.
