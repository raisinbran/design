# Overhaul 4.0: design record

The fourth major overhaul of this website, with changes to Portfolio Studio where the site depends on them. This record holds the design decisions, the reasoning behind them, and what is still undecided. It is updated until the overhaul is complete.

Last updated: 2026-12-24, about 9 PM Pacific. All times below are Pacific.

## How to read and update this

- **Decided** means the owner chose it. A reason is given only where one was stated.
- **Open** means nothing has been chosen.
- **Suggested** means the assistant proposed it and the owner has not accepted it. Do not build it as if it were decided.
- **Judgment** marks an opinion that no cited source supports.
- To update: change the sections below, move items out of Open when the owner answers, add a line to the [log](#log), and set the date above. Keep this file free of private material: the repository is public.

## Where things stand

| Part | State |
|---|---|
| Home page stored as blocks (stage 1 of the Home editor, [PR 74](https://github.com/raisinbran/design/pull/74)) | Merged |
| Home section in Portfolio Studio (stage 2, [PR 91](https://github.com/raisinbran/design/pull/91)) | Open pull request |
| Site at the root address ([PR 92](https://github.com/raisinbran/design/pull/92)) | Open pull request |
| Day-to-night theme and bookmarks ([`proto/daylight-theme`](https://github.com/raisinbran/design/tree/proto/daylight-theme)) | Prototype only, not on the live site |
| Page structure (one main page or three) | Open |

## Decided

### Direction

| Decision | Reason |
|---|---|
| The home page needs to change. | It looks sterile, and the shrunken banner photo seems extraneous and useless. |
| Design page work is near-archival and gets little weight. | It has had nothing new since 2018 or 2019 and is not representative of current work. |
| Older projects, especially before 2017, are not over-shown. | Same concern: they do not represent current work. |
| Caltrain must not take much space. | It is not the latest project. Newer ones are not on the site yet. |
| No banners or popups, consent banners included. | Standing rule for the site. |
| Proposals are backed by evidence or strong portfolios, and reference sites are judged on stated, objective criteria. | So that a direction does not rest on taste alone without saying so. |

### Theme

| Decision | Reason |
|---|---|
| Carry the day-to-night idea and hover behavior further than the home page, as a prototype. | The "day to night" home direction seemed "pretty cool". |
| Prototype it on Engineering and Photography without losing content. | Unclear whether Engineering could keep its projects in the new form, and Photography is designed very differently today. |
| The page color stays light on Engineering. It does not change with the selected project. | No separate reason stated. The assistant had argued that long text reads more easily on light. |
| The navigation bar does not change color. It stays off-white for now. | Accepted with "sure", after asking for reasoning. The reasoning given: it stays neutral while the page changes tone, and the logo and text already suit it. **Judgment.** |

### Projects as "bookmarks"

"Bookmarks" are the tall slices that select a project.

| Decision | Reason |
|---|---|
| One menu. A bookmark opens its project directly below. The old horizontal accordion strips go. | Having both at once did not make sense. |
| The project area is plain light, with no tone accent. | No reason stated. The assistant had suggested a thin line in the project's color instead. |
| The bookmarks stay fixed at the top, like part of the navigation bar. They shrink to a narrow height and grow to full height on hover. | Scrolling down a long project and all the way back up to pick another is not ideal. |

### Photography

| Decision | Reason |
|---|---|
| Keep one continuous day-to-night scroll. Each theme gets a sub-bookmark that becomes active as its section is reached, and clicking one jumps to that section. There may be more than three themes. | It keeps the whole day-to-night run, which separate bookmarks per time of day would have broken up. |

### Web address

| Decision | Reason |
|---|---|
| Serve the site at `raisinbran.github.io`, with `/design` redirecting. Redirects for subpages are optional. | Removes `/design` from the address at no cost. Only the main page is likely to have been bookmarked. |

The repository has to be renamed to `raisinbran.github.io` after PR 92 merges. No new repository named `design` should be created afterwards, because that would break the redirect from the old repository address.

### Home editor in Portfolio Studio

These were chosen on 2026-12-22, before this record starts, and still apply.

| Decision | Reason |
|---|---|
| Layout: block list on the left, the selected block's options on the right, and a small live preview. | Chosen from options shown. |
| The editor reuses existing Studio patterns where they help, and departs from them where needed. | It should not bend too far to the current interface. |

### Privacy in this public repository

- Personal names appear only where the public site already shows them. Cover names in screenshots.
- A certain VK "MIXED" portfolio, used as a reference, is not identified.
- For newer projects, only public material or photos the owner may release are used.

## Open

### Site structure: the larger overhaul

The owner is considering this and has **not** decided it.

- Treat most current Engineering projects as archive, since most are over a decade old and from student years. They might move to the Design page, or sit under one bookmark at the far right.
- Let Portfolio Studio move projects between pages by dragging or tagging, as an ongoing activity.
- Possibly make one main page nearly the only page, with the selected project's bookmark double width and standing out, and bookmark titles typing in from left to right on load. Newest and most important would be on the left.
- Bookmark titles and text editable in Studio, with the app's layout and experience overhauled to match.
- If the three pages stay, whether each has enough to feel alive. The Design page has two sections and looks bare next to the others.
- If Photography stays separate, the navigation bar keeps two page buttons on the right. It is also open whether two quite different experiences are acceptable, though the site is not meant to win awards.

**Suggested** (all judgment):

- One main page with the archive as the last bookmark, Photography separate, and Design folded into the archive. Photography has 29 photos and is browsed by scrolling, not by opening projects.
- Two layouts are acceptable if both share the navigation bar, fonts, colors, day-to-night idea and hover feel.
- Objection: moving pre-2017 work out today would leave Engineering with only Caltrain, so a row of bookmarks needs the newer projects first.
- Typewriter titles are fine if quick, run once and respect reduced motion.

The sub-bookmark design above may make Photography fit a single page too. That has not been decided.

### Other open questions

| Question | State |
|---|---|
| How does all of this work on a phone, which has no hover? | **Suggested:** a slim bar naming the current section, opening a top-to-bottom list when tapped. The prototype now opens the shrunken strip on a first tap and picks on a second. |
| What should the home page be? | No layout is approved. The day-to-night slices are the only direction received warmly. |
| Run `npm ci` in `portfolio-studio/` to test the generator change? | Approved, "potentially only after" the app is overhauled. On hold. |
| Three newer projects | Likely to be added. The test branch holds placeholders with no material. |
| A link to one project scrolls to it but leaves it closed on the live Engineering page. | Fixed on the test branch only. |
| Photography prototype: the color turns a dull mauve between gold and grape, and the gold is strong behind blue daytime photos. | Noted, not answered. |

## How the home page directions went

This is the path to the current prototype. The mockups were never on the live site.

1. **Banner and three options (Dec 23).** A: three big photos. B: one edge-to-edge photo. C: a wall of captioned work, which the assistant recommended.
2. **Evidence check.** Sources support removing a decorative banner and showing labeled work early. They do not settle a layout, a number of pieces or a background color. Details and sources: [home page directions findings](../261223_home-page-directions-findings.md).
3. **Trimmed wall, six labeled tiles. Rejected** as "even more genericized". Three big photos and the wall of work had "some promise, but imperfect", and were not to be tunneled on.
4. **Five directions** built from things particular to the owner: reworked photos and wall, sketch beside built object, day-to-night slices, and a fantasy map.
5. **Design and pre-2017 work de-emphasized.** This dropped the directions that leaned on student work. Two replacements were shown: one led by transit work, one by two large photos.
6. **Caltrain kept small.** A layout that leaves room for newer projects was shown. It got no direct answer.
7. **Day-to-night slices** "actually seems pretty cool". A four-page prototype followed, then work on Engineering and Photography.

## Outside references for the open-project design

Read while comparing the project area and long-project navigation:

- [A Spotify album page](https://open.spotify.com/album/0ETFjACtuP2ADo6LFhL6HN) tints its header, fades to a plain background for the long list, and keeps a slim title bar while scrolling.
- [Apple's color guidance](https://developer.apple.com/design/human-interface-guidelines/color) advises using color sparingly. It is about controls, not reading areas.
- [Nielsen Norman Group on sticky headers](https://www.nngroup.com/articles/sticky-headers/) advises keeping them small.

## Log

| Date | Change |
|---|---|
| 2026-12-24 | Record started. Covers Dec 23, 10:50 AM through Dec 24, 9 PM, plus the Home editor layout from Dec 22. |
