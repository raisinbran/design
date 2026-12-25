# Overhaul 4.0: plan

Date: 2026-12-24. Status: **proposal, waiting for independent review. The owner has decided numbers 1, 11 and 12 in section 6. The rest are open.** It contains no code and changes no other file.

This plan turns the [design record](261224_design-record.md) into a page structure, a data model, Studio screens and a set of pull requests. Where the record says something is open, it stays open here: each gets options, a recommendation, and what would change that recommendation.

## Summary

- **Structure (decided 2026-12-24).** One main page. Newest projects are bookmarks on the left, an Archive bookmark sits at the far right, and Photography keeps its own page.
- **Strongest objection.** Do not publish that page yet. Only one project newer than 2016 has any material, and the owner has decided that project must stay small. The structure can be built now, but it should go live only when at least two newer projects have real content.
- **Data.** One list of projects, each with a `place` of `main` or `archive`. This works for every structure option, so it stays valid if the structure is ever reopened.
- **Delivery.** Six pull requests go straight to `master` and keep today's page structure. The visible changes in them are a pause button on videos, and a sound button on clips that keep their sound. Six more go to a feature branch, which reaches `master` as one final pull request.
- **Videos.** Studio gets a built-in step that makes videos smaller with one fixed setting, and the owner approves each result (section 3.1).
- **Done.** Pull request 1, the smaller Caltrain videos, was merged on 2026-12-25 as `90f552d` (#95).

## How to read this

- **Decided**, **Open** and **Suggested** mean what they mean in the design record.
- **Judgment** marks an opinion that no cited source supports. **Estimate** marks a size that has not been measured.
- File references such as `generate.ts:132` are to `master` at `8bf042d`, before pull request 1 was merged. *Proto* means `proto/daylight-theme` at `acda512`. *PR 91* means that branch at `89117c1`.
- Paths under `portfolio-studio/` are shortened: `schema.ts`, `generate.ts`, `portfolio.ts` and `library.ts` are `backend/catalogs/schema.ts`, `backend/site/generate.ts`, `backend/storage/portfolio.ts` and `shared/library.ts`.
- **[W1]** to **[W14]** are web sources, listed at the end.

### What was not tested

- The prototype was read, not run. No local browser was available, and the prototype is not hosted anywhere. Its pixel figures below are calculated from its CSS.
- The live home page was opened at 1440 x 900 on desktop only. No phone was used.
- Studio's tests and type check were not run. `npm ci` is on hold in the design record (line 114).
- The video step was tried on Linux only, outside Studio. Windows and macOS were not tried.
- The prototype merges into `master` without text conflicts (`git merge-tree`). Nobody has checked that the result looks right.

### Where the design record is out of date

The record should be updated in its own change. Until then, this plan is the current one on these points.

- **Page structure.** Line 23 lists it as open, lines 88-90 say the owner has not decided it, and lines 97, 101 and 106 leave Photography's place open. The owner has since decided: one main page, on 2026-12-24 (section 1.1). Line 113, on what the home page should be, is answered by the same choice.
- Lines 21 and 69 list PR 92 as open and the repository rename as still to do. Both are done: PR 92 is commit `3239e7e`, and the repository is now `raisinbran.github.io`.
- Line 112 describes the prototype's phone behavior as a strip only. Photography now has the suggested slim bar with a list, while Engineering still has the strip (*Proto* `css/daylight.css:435-525` and `300-335`).

## 1. Page structure

### 1.1 One page or three (decided: one main page)

The owner chose option B on 2026-12-24. The comparison stays here as the reason for it.

| | A. Three pages | B. One main page, Photography separate | C. Everything on one page |
|---|---|---|---|
| Main page | Home links to Engineering, Photography and Design | Projects as bookmarks, Archive last | Same as B, plus a Photography bookmark that opens the gallery |
| Older work | Stays, or moves to Design | Inside Archive | Inside Archive |
| Clicks from the front page to a closed project | 2 | 1, or 2 inside Archive | 1, or 2 inside Archive |
| Design page | Still two sections, and looks bare next to the others (record, line 96) | Folded into Archive | Folded into Archive |
| Fits what is decided | Yes | Yes | Conflicts, see 1.2 |
| Works with today's content | Yes | Not yet, see 1.6 | Not yet |

**Chosen: B.** It removes a page that has nothing new, puts projects one click from the front page, and leaves Photography's scroll alone.

B is also cheap to try and cheap to undo. The Home page is already stored as a list of blocks (`schema.ts:174-190`), so the bookmark row can be a new kind of block. Going from three pages to one then means adding that block, removing the cards block, and turning two old pages into redirects.

**What would reopen this:**

- The newer projects cannot be shown publicly. Then A is better, because a main page with one real project looks emptier than today's site.
- A quick test. Show A and B to about five people and ask what the owner does and where the photos are. If they miss Photography in B, look at C again.

### 1.2 Where Photography goes (own page; the bookmark is open)

Option B keeps Photography on its own page, so P3 is ruled out unless the owner reopens it. P1 or P2 is still open.

| Option | For | Against |
|---|---|---|
| **P1. Own page, linked from the navigation bar and from a picture bookmark with an arrow** | Keeps the decided day-to-night scroll intact | One bookmark leaves the page while the others open below |
| P2. Own page, linked from the navigation bar only | Simplest | Loses the picture link that the Home card gives it today |
| P3. A bookmark that opens the gallery on the main page | Truly one page | See below |

**Recommendation: P1.** The bookmark carries an arrow, sits apart from the project bookmarks, and disappears when the row shrinks, because the navigation bar right above it has the same link.

**Objection to P3.** Three facts count against it:

1. **Length.** The 29 photos run about 7,300 px at 1440 x 900 and about 8,500 px at 390 x 844. That is 8 and 10 screens. (Calculated by running `js/photography.js` on the current catalog.)
2. **Two decided rules collide.** The project page color stays light (record, line 44), while Photography darkens as you scroll (line 61). On one page, the background would have to switch when a bookmark is opened.
3. **Two rows want the same spot.** Photography has its own section bookmarks, which also stick under the navigation bar (record, line 61). With the project bookmarks there too, a phone would lose three layers of space to menus.

### 1.3 Where the archive goes (one bookmark; the card grid is open)

Option B puts older work under one Archive bookmark. How it looks once opened is still open.

Six pre-2017 projects and the two Design sections make eight items.

| Option | Result |
|---|---|
| **R1. One Archive bookmark at the far right. It opens a grid of cards, and a card opens its project** | One bookmark of space for all older work |
| R2. The prototype's "Before 2017" group, with every older project as a slim bookmark | Older work takes 37% of the row |
| R3. A separate archive page | Keeps a second page alive for work the owner calls near-archival |

**Recommendation: R1.** R2 goes against the decision not to over-show older projects (record, line 33). In the prototype at 1440 px, the group is about 534 px wide and each older project gets about 86 px (*Proto* `css/daylight.css:169-220`). Below 120 px a title turns sideways (`:244-252`), so all six would. The two Design sections would make it eight.

One caution. "One menu" is decided (record, line 53), and a grid inside Archive is a second level. It is a different thing from the rejected layout, because the cards replace each other instead of repeating the row above. The owner should still see a picture before it is built.

### 1.4 Desktop

> **DRAWING, not a screenshot.** Sizes are approximate. Project names are placeholders.

```
Top of the page, 1440 x 900
+----------------------------------------------------------------------------+
| (logo) Name                                        Projects   Photography  |  navigation bar
+----------------------------------------------------------------------------+
| Name                                                                       |
| One line about the work                                                    |
|                                                                            |
| +----------------------+ +----------+ +----------+ +----------+ +---+ +---+|
| |                      | |          | |          | |          | | A | |   ||
| |  Newest project      | |  Second  | |  Third   | | Caltrain | | r | | P ||
| |  (selected, twice    | |  project | |  project | | 2019-    | | c | | h ||
| |  as wide)            | |          | |          | | 2021     | | h | | o ||
| |  2026                | |  2025    | |  2024    | |          | |   | | ->||
| +----------------------+ +----------+ +----------+ +----------+ +---+ +---+|
|                                                                            |
| Newest project                                                             |  the selected project,
| Text, pictures and video                                                   |  on a plain light page
+----------------------------------------------------------------------------+

After scrolling
+----------------------------------------------------------------------------+
| (logo) Name                                        Projects   Photography  |
+----------------------------------------------------------------------------+
| [Newest project      ] [Second ] [Third  ] [Caltrain] [Archive]            |  48 px strip
+----------------------------------------------------------------------------+
| ...the project continues...                                                |

Archive selected
| [Newest ] [Second ] [Third  ] [Caltrain] [Archive            ]             |
+----------------------------------------------------------------------------+
| Archive                                                                    |
| +-----------+ +-----------+ +-----------+ +-----------+                    |
| | picture   | | picture   | | picture   | | picture   |   a card opens its |
| | title     | | title     | | title     | | title     |   project here,    |
| | year      | | year      | | year      | | year      |   with a link back |
| +-----------+ +-----------+ +-----------+ +-----------+                    |
```

How it behaves:

- **Order.** Studio's list order, first on the left. The prototype sorts by year (*Proto* `generate.ts:82-88`), but the owner wants "newest and most important" on the left (record, line 94), and importance is not a date.
- **Selected.** Twice the width of the others, as the prototype already does (*Proto* `css/daylight.css:206-225`).
- **On load.** The first project is open. An address ending in a project's id opens that project instead.
- **Back button.** The prototype replaces the address and leaves no history (*Proto* `js/daylight.js:207`). On a one-page site, Back after reading three projects would then leave the site. Recommended: add a history entry for each choice. **Judgment.**
- **Opening the shrunken strip.** Hover opens it, as decided. At 1440 x 900 the opened row plus the navigation bar would cover about 54% of the window. Suggested: cap the reopened height at about 200 px. **Judgment**, in line with the advice to keep sticky headers small and never startle the reader [W1].
- **Without JavaScript.** The projects show as a plain accordion. The prototype keeps this, and so should the final version.

### 1.5 Phone

> **DRAWING, not a screenshot.** Sizes are approximate.

```
Top of the page, 390 x 844      After scrolling              Bar tapped
+--------------------------+    +--------------------------+ +--------------------------+
| (logo) Name  Photography |    | (logo) Name  Photography | | (logo) Name  Photography |
+--------------------------+    +--------------------------+ +--------------------------+
| Name                     |    | [pic] Newest project   v | | [pic] Newest project   ^ |
| One line about the work  |    +--------------------------+ +--------------------------+
|                          |    | ...the project           | | [pic] Newest project     |
| [pic] Newest project     |    |    continues...          | | [pic] Second project     |
| [pic] Second project     |    |                          | | [pic] Third project      |
| [pic] Third project      |    |                          | | [pic] Caltrain           |
| [pic] Caltrain           |    |                          | | [pic] Archive            |
| [pic] Archive            |    |                          | +--------------------------+
| [pic] Photography     -> |    |                          | |                          |
|                          |    |                          | |                          |
| Newest project           |    |                          | |                          |
+--------------------------+    +--------------------------+ +--------------------------+
```

| Option | For | Against |
|---|---|---|
| **M1. A vertical list at the top. Once scrolled past, a slim bar names the current project and opens the same list** | Every project is visible without swiping. One tap picks. Photography's sections use the same bar | Looks less like the desktop row |
| M2. The prototype's swipe strip | Closest to desktop | At 390 px it shows the selected bookmark and most of one more. Once shrunken, it takes two taps to pick |

**Recommendation: M1.** Most of its code exists: the prototype's section menu for Photography is this bar (*Proto* `js/daylight.js:274-318`). Only the top-of-page list is new. It also matches the record's suggestion (line 112). A real phone test where people find M2 easier would change this.

**The phone navigation bar has to shrink.** Below 680 px the bar stacks the logo over the links (`css/site.css:89-111`), which comes to about 130 px. Adding the 48 px strip uses about 21% of an 844 px screen before any content. With one or two links, a single row of about 60 px is enough.

### 1.6 Objections

1. **The content is not ready.** Caltrain is the only project after 2016 with material. The three newer ones are placeholders that say "Material to come" (*Proto* `data/engineering-catalog.json`). Publishing now would give the most space to the one project that must not take much (record, line 34). Build it, and hold the last step until at least two newer projects have a picture the owner may publish, a paragraph and a year. The number two is **judgment**.
2. **"Unlisted" is not private.** The website serves `data/engineering-catalog.json` to anyone (checked on the live site), and the repository is public. A project hidden in Studio is still readable once pushed. Text or photos under an NDA must never enter a catalog, even unlisted. Studio should say so next to the control.
3. **Weight.** Caltrain opens on load (`"expanded": true`) and `js/projects.js:154-159` plays its videos at once. Together they are 113 MB. One clip, `IMG_0225_stable3.mp4`, is 76 MB for 5.8 seconds, at about 104 Mbit/s. GitHub Pages has a soft limit of 100 GB a month [W2], which about 880 full loads would reach. **Fixed by pull request 1:** the three clips are now 19 MB.
4. **Looping video has no stop control.** `js/projects.js:144` turns the controls off, and the clips loop. WCAG asks for a way to pause anything that moves for more than five seconds beside other content [W3]. **Fixed by pull request 1.**
5. **Typed-in titles.** In one survey, 35% of portfolio reviewers said they stop when a site uses heavy animation or scroll effects [W4]. Those were reviewers for user experience roles, not engineering. See decision 5.
6. **The strip can hide keyboard focus.** The site leaves 112 px above anything scrolled into view (`css/site.css:128`). The navigation bar and strip together take about 139 px, so a link focused near the top could sit behind the strip. WCAG requires that focused items are not entirely hidden [W5]. The spacing must follow the strip's real height.
7. **One address for many projects.** Google "generally doesn't support" addresses that differ only after the `#` [W6]. Nothing is lost, since today's projects already share one page. It does mean a single project will not appear in search by itself. Separate project pages could be generated later from the same data, and are not part of this plan.

## 2. Data model

### 2.1 Why projects cannot just be moved today

Engineering and Design keep projects in two files with different fields (`schema.ts:60-128`). Moving a project from Engineering to Design would lose:

- its text, because Design has no body
- its videos, because Design takes none (`docs/architecture.md`, "The project editor"). Two of the six pre-2017 projects have videos
- its Unlist setting, which Design also lacks

So "drag a project to another page" needs one shared shape first.

### 2.2 Options

| Option | For | Against |
|---|---|---|
| **D1. One `data/projects-catalog.json`, with a `place` on each project** | A move changes one word. Nothing can be lost | One migration that touches most of Studio's save code |
| D2. Keep two files and convert on every move | Smaller first step | Two shapes to keep equal forever, and every conversion is a chance to lose something |
| D3. Free-form tags | Flexible | Nothing says where a project goes when it has two tags, or none |

**Recommendation: D1.** `place` has two values, `main` and `archive`. They work for each structure:

| Structure | `main` appears on | `archive` appears on |
|---|---|---|
| Today, and option A | Engineering | Design |
| Options B and C | The bookmark row | The Archive bookmark |

A third value is needed only if older engineering work should stay apart from the Design sections.

### 2.3 The shape of a project

This is a description, not final code.

| Field | Meaning | Comes from |
|---|---|---|
| `id` | The page anchor. Never changes, so old links keep working. Must be unique across both places | Both catalogs |
| `place` | `main` or `archive` | New |
| `visible` | False shows as "Unlisted" | Engineering. Design projects start as true |
| `years` | First and last year, or none | New. Filled from the "Year" line in the text |
| `bookmark.title` | Short title. Blank uses the project title | New |
| `bookmark.text` | Small second line. Blank shows the years | New |
| `bookmark.image`, `bookmark.position` | The tall crop | Prototype's `sliceImage` and `slicePosition` |
| `title`, `heading`, `context`, `bodyHtml` | As now. Body may be empty | Both catalogs |
| `cover`, `coverPosition`, `coverSize`, `headerMinHeight`, `hero`, `expanded` | Kept until the horizontal accordion strips go, then removed | Both catalogs |
| `media[]` | Every field that either page uses today, optional where only one uses it | Both catalogs |

Rules:

- **Years become a real field.** The prototype reads them out of the project's text with a pattern (*Proto* `generate.ts:63-68`), so rewording that line would silently move a project. Two projects have no year and sort last by accident. The owner fills those in.
- **Descriptions stay optional.** Design requires a description on every image, but 46 of the 48 Engineering images have an empty one. A strict rule would refuse to open the site. Studio should show "No description" on those items.
- **Display size moves onto the image.** `js/projects.js:15-17` picks a list by page type and then looks up file names. On one page both kinds of project appear together, so the setting must be written on each image. The three file names hard-coded in `js/projects.js:100-102` should use the existing `variant` field.

### 2.4 The bookmark row, the archive label and photo sections

- **The row** is a new Home block, `projects`, allowed once. It holds the Archive bookmark's own title, text and picture, and whether to show the Photography bookmark.
- **Photo sections** are typed into the prototype's script as names and starting file names (*Proto* `js/daylight.js:252-259`). They should be a named list in the photo catalog, with a section on each photo. A starting file name would break when Studio renames that photo. Photos in one section must stay together, and saving checks that.

### 2.5 Migration

The two old files are replaced in one pull request, not converted by the app.

- **Proof that nothing changed.** An existing test saves without edits and compares every file (`backend/storage/portfolio.test.ts:26`). The generated pages must be byte-for-byte the same before and after.
- **The old app meets the new files.** Today's Studio would say "This is not the website folder" (`portfolio.ts:76-80`), because a file it needs is gone. The owner has to update Studio when this merges, so the pull request must say so, and a new installer has to follow it.
- **The new app meets the old files.** It should say "Pull the latest version, then press Reload".
- **Unpublished edits.** Any catalog edits on the owner's computer have to be committed and pushed first, or they will conflict.
- **Undoing it.** Reverting is clean only until the first save with the new version.

## 3. Studio screens

The owner chose the Home editor's layout: a list on the left, options on the right, and a small live preview (record, line 77). PR 91 builds it. This plan uses the same layout for projects instead of inventing another.

> **DRAWING, not a screenshot.**

```
+-------------+---------------------------+--------------------------------------------+
| Home        | [New project title] [Add] |  Preview            ( Desktop | Phone )    |
| Projects  < |                    [^][v] |  +--------------------------------------+  |
| Photography | MAIN PAGE                 |  |  the bookmark row, as it will look   |  |
|             |  [pic] Newest project     |  +--------------------------------------+  |
| ----------- |  [pic] Second project     |--------------------------------------------|
| Library     |  [pic] Caltrain           |  Place      ( Main page | Archive )        |
| Photo       | ARCHIVE                   |  Unlist     [ ]                            |
| Editor      |  [pic] Filtration         |  Bookmark title   [ PTC and signals     ]  |
|             |  [pic] Peeler             |  Bookmark text    [ Caltrain, 2019-2021 ]  |
|             |  [pic] Art                |  Bookmark picture [ Choose ]  Crop [ + ]   |
|             |  [pic] Kitchen (Unlisted) |--------------------------------------------|
|             |                           |  Title, heading, years, text, media ...    |
+-------------+---------------------------+--------------------------------------------+
```

- **One Projects section** replaces Engineering and Design in the sidebar. They already share one editor (`frontend/projects/ProjectsView.tsx`).
- **Moving or tagging.** Both change `place`. Drag a row across the heading, or use the Place control. The up and down buttons also cross the heading, so no move needs a mouse drag. The shared list has no headings yet (`frontend/app/ItemList.tsx`), and Photography needs them too, for its sections.
- **Links.** With PR 91, a Home card can link to one project by page and anchor (*PR 91* `frontend/home/blocks.ts`). Moving a project changes its page, so a move must update those cards too.
- **Undo.** Moves use the existing undo history, because they are ordinary catalog edits.
- **Crop.** Today a position is typed as "50% 50%". A click on the picture is easier. The typed box can stay.
- **Preview.** PR 91's preview runs no scripts (*PR 91* `frontend/home/HomePreview.tsx:97-101`). It can show the tall row but not the shrinking or hover. The bookmark styles therefore have to work before any script runs.
- **Words.** The glossary needs rows for Bookmark, Place, Main page and Archive, and "Design" retires as a page name.
- **Nothing that does nothing.** Bookmark fields appear in Studio only when the site uses them, per the placeholder rule in `AGENTS.md`.

### 3.1 Making videos smaller

The owner asked on 2026-12-24 for "an established, non-ai way to optimize videos/clips for the website", for example in Studio. Today Studio re-encodes imported images but copies videos as they are (`backend/storage/media.ts:19`), has no video encoder among its dependencies, and takes video only for Engineering (`:13`).

**The rule.** Every clip gets the same setting. Nobody picks numbers per clip. The owner compares the result with the original and keeps one of them.

#### The setting

| What | Fixed value | Why |
|---|---|---|
| Format | MP4, H.264 High, 8-bit 4:2:0 | Plays almost everywhere [W8] |
| Quality | x264 CRF 23, preset `slow` | CRF holds quality steady and lets the size vary. 23 is x264's default |
| Peak rate | 2.5 Mbit/s | A ceiling: the picture cannot pass about 19 MB a minute. Kept sound adds about 1 MB a minute |
| Size | Long side at most 1280 px, never enlarged | The Brisbane clip shows at about 534 px wide on a desktop |
| Frame rate | At most 30 | One site clip is 60 |
| Sound | Removed, unless the owner ticks Keep sound. Kept sound is AAC stereo at 128 kbit/s | See "Sound" below |
| Hidden data | Removed | Phone clips can carry the place they were filmed, and a plain copy would publish it |
| Start | Index at the front (`+faststart`) | Playback can start before the download ends |

Measured on Linux with ffmpeg 6.1.1, starting from the six original clips at `8bf042d`:

| Clip | Before | After | Similarity (SSIM, 1 is identical) |
|---|---|---|---|
| Bike Peeler | 7.2 MB | 1.5 MB | 0.994 |
| IMG_4403 | 11.6 MB | 3.7 MB | 0.984 |
| Brisbane to SSF | 31.5 MB | 11.2 MB | 0.945 |
| IMG_0225 (signal panel) | 75.6 MB | 0.7 MB | 0.986 |
| IMG_0935 | 6.3 MB | 0.8 MB | 0.987 |
| Core Manufacture | 4.2 MB | 0.4 MB | 0.998 |
| **All six** | **136.4 MB** | **18.3 MB** | |

SSIM compares each result with the original scaled to the same size and rate, so it does not count detail lost by scaling. Two of the six have a sound track, and both are silent. The longest clip, 36 seconds, took about 70 seconds on two processor threads.

The two clips in pull request 1 were made with their own settings and the owner accepted them. They do not need this step.

#### Sound

The owner decided on 2026-12-25: "Sound can be muted by default in imported videos, but the user should still have an option to retain sound."

"Muted" could mean two things. This plan assumes the first.

| Meaning | For | Against |
|---|---|---|
| **S1. The sound is taken out of the website's copy, unless Keep sound is ticked** | A voice in the background cannot be published by accident. Slightly smaller file | To add sound later, import the clip again. The chosen file still has it |
| S2. The sound stays in the file, and the site plays it silently | Sound can be turned on later | Anyone can download the file and hear it, although the page seems silent |

With **Keep sound** ticked:

- The clip still starts silent on the site, and the visitor gets a sound button beside the pause button. Browsers generally block videos that start by themselves with sound.
- The media item gets a new optional field, `sound`. The generator writes it, and `js/projects.js` and `css/projects.css` add the button. Clips without the field look and behave as they do today.
- Turning sound on for one clip turns it off for the others.
- If the clip has speech, its words belong in the caption, for visitors who cannot hear it. **Judgment.**

Keep sound is greyed out when there is nothing to keep: "Nonfunctional: this clip has no sound." That includes a silent sound track, like the two on the site today.

#### Which encoder

| Option | Added to the installer | Licence | Upkeep | Result |
|---|---|---|---|---|
| **V1. Ship ffmpeg inside Studio** | About 30 MB on Windows, 19 MB on Apple silicon, 29 MB on Linux (compressed size of each `ffmpeg-static` file) | GPL, because of x264 [W9] [W10] | Pin one version, update rarely | Same encoder on all three systems |
| V2. Use an ffmpeg already on the computer | None | None for Studio to meet | The owner installs it on each computer. Versions differ | Unpredictable |
| V3. Use the encoder in Windows or macOS | None | Part of the system | Two separate builds, plus something else for Linux | Differs by system. macOS's `avconvert` documents presets, not a quality number [W11] |
| V4. Use the encoder already inside Electron, with a library to read and write MP4 | Under 1 MB | Permissive library (MPL-2.0) | Follows Electron updates | Worse, see below |

For scale, the installer files from a current build are about 109 MB on Linux and 131 MB on macOS. The Windows build artifact is 333 MB, which appears to hold the program twice, so the installer itself is about half that (**estimate**).

**Decided 2026-12-25: V1.** The owner said "Include ffmpeg." The reasons stay here for the record.

V4 is tempting because it adds almost nothing, so it was tested. The Electron version Studio uses (45.1.0) can encode H.264 on Linux. At the same target bit rate, its picture was clearly worse than x264's on all six clips. Two examples with nearly equal file sizes: SSIM 0.890 against 0.955 on Brisbane at 960 px wide, and 0.929 against 0.984 on IMG_4403. In the frames compared by eye, fine lines and textures were smeared. It also reports no support for HEVC, a format many phones record in. Windows and macOS may use a different encoder there, which was not tested.

What would reopen this: not wanting GPL software shipped with Studio after all. Then V4 is next.

**Licence duties.** This is a reading of the sources, not legal advice.

- **GPL.** Studio starts ffmpeg as a separate program with a command line. The GPL's own FAQ treats that as separate programs, so Studio's code keeps its own licence [W12]. Whoever hands out the ffmpeg file must also provide its source. So each release carries the matching source beside the installers, and Studio's About text names ffmpeg and its licence.
- **H.264 patents.** Via LA's published terms charge no royalty for the first 100,000 encoders a year, and none for internet video that is free to watch [W13]. Its page says the licence itself is the only definitive statement. FFmpeg's own page says private users have little reason for concern [W9].

**One caution about the package.** `ffmpeg-static` 5.3.0 is the simplest source. It downloads the program during `npm ci` and does not check a fingerprint. The Linux file it delivered reports version 7.0.2, although the release is labeled 6.1.1. So the pull request must record the expected SHA-256 of each system's file and fail the build on a mismatch.

#### In Studio

> **DRAWING, not a screenshot.**

```
+--------------------------------------------------------------+
| bridge-test.mov                                       1 of 2 |
|                                                              |
|  +--------------------------+  +--------------------------+  |
|  | original, playing        |  | smaller, same moment     |  |
|  +--------------------------+  +--------------------------+  |
|  Original  48.2 MB              Smaller  3.1 MB              |
|  [ ] Keep sound                                              |
|                                                              |
|             [ Cancel ]  [ Keep original ]  [ Use smaller ]   |
+--------------------------------------------------------------+
```

- **On import.** Studio makes the smaller version in a temporary folder, then shows this window. Nothing enters the website folder until the owner chooses. Images import as they do now.
- **For a clip already on the site.** The Library shows an Optimize button on a video. The same window opens.
- **Use smaller** is the default. If the result is not smaller, Keep original is.
- **Keep sound** is off each time the window opens. Ticking it changes both choices, and the shown sizes follow.
- **Keep original** keeps the picture exactly, but still drops hidden data, and sound unless Keep sound is ticked. ffmpeg can do that without re-encoding. In a test, the location was gone and the picture was unchanged.
- **The chosen file** is only read, never changed or moved.
- **Replacing a clip on the site.** The new file takes the old one's path, so nothing in the catalog changes. The old file goes to the Trash. This happens at once and Undo does not reach it, the same as renaming or deleting a photo today. A `.webm` becomes `.mp4`, so its uses must be repointed through the normal save.
- **New file type.** Import should also accept `.mov`, which phones produce. If such a clip uses HEVC, Keep original is greyed out, because not every browser plays it: "Nonfunctional: some browsers cannot play this format."
- **HDR phone clips** need their colors converted, or they look washed out. The Linux file has the filters for it. The pull request must test this with a real phone clip, or refuse HDR with a clear message.

| Limit | What happens |
|---|---|
| Chosen file over 50 MB | A size warning beside it. GitHub warns above 50 MiB [W14] |
| Chosen file over 100 MB | It cannot be used. GitHub refuses files above 100 MiB [W14] |
| Clip longer than 60 seconds | A length warning. The clip still works |
| One project's videos over 20 MB together | A warning in the project. Same target as pull request 1 |

The 60 seconds and 20 MB are **judgment**.

- **Progress and cancel.** ffmpeg reports its position, so the window shows a percentage. Cancel, or closing Studio, stops it and deletes the temporary file.
- **Failure.** A damaged or unsupported file gives one plain sentence and changes nothing. The other files in the same import go on.
- **Its own queue.** Studio's image jobs run one at a time, and a new one ends the one before (`backend/imaging/jobs.ts:23-24`). Video needs a separate queue, or opening a photo would cancel it.
- **Playback inside Studio.** The app serves only image files to its own window (`backend/storage/images.ts:6`). Video has to be added there, with the same folder checks, and allowed in the window's security policy (`frontend/index.html`).
- **Words.** The window has only labels and sizes. What the setting does goes in the manual, and Optimize gets a row in the glossary.

#### Tests

- The setting is written once, and a test fails if it changes.
- A short clip made during the test comes out as H.264, within the size and frame limits, without sound or location.
- With Keep sound, the same clip has one AAC track and still no location. A clip with a silent track cannot be ticked.
- In the real-browser test, a clip with sound starts silent, its button turns sound on and off, and a clip without sound has no such button.
- The source file's bytes are the same afterwards.
- Cancel, a damaged file and a full import with one bad file leave no stray files.
- Keep original leaves the picture data identical.
- The packaged app on Windows, macOS and Linux runs its own ffmpeg. This matters most on macOS, where the build signs every program inside the app.

## 4. What carries over from the prototype

The branch is a reference. Its commits are not merged. Each piece is moved into the pull request that needs it.

| Piece (*Proto*) | Verdict | Why |
|---|---|---|
| Row, double-width selection, hover widening (`css/daylight.css:160-298`) | Keep | Matches what is decided |
| Sticking and shrinking (`js/daylight.js:50-142`, `css/daylight.css:337-418`) | Keep, with changes | Lower reopened height, focus spacing, history entries |
| Opening a linked project (`js/daylight.js:183-198`) | Keep the behavior, rebuild it | It works around `js/projects.js` closing projects late. Browsers can now keep one open by themselves [W7] |
| Section bar and list for phones (`js/daylight.js:274-318`, `css/daylight.css:435-525`) | Keep and share | Becomes the phone menu for projects too |
| Page color following the photos (`js/daylight.js:217-243`) | Keep | Decided |
| Photo section names (`js/daylight.js:252-259`) | Keep the names, move them to data | See 2.4 |
| Reordering of two dusk photos (`data/media-catalog.json`) | Keep, with the owner's OK | They broke the run from light to dark |
| `slicePosition`, `sliceImage` | Keep, renamed | See 2.3 |
| Year read from the text (`generate.ts:63-68`) | Replace | See 2.3 |
| "Before 2017" group (`generate.ts:99-119`) | Drop if R1 is chosen | See 1.3 |
| Swipe strip on phones (`css/daylight.css:300-335`) | Drop if M1 is chosen | See 1.5 |
| `placeholder` projects | Drop | Placeholders should never reach the live site |
| `!important` in `css/daylight.css:24` and `:51` | Drop | PR 88 removed it from `css/site.css`, so it has nothing left to beat |

## 5. Pull requests

Sizes are **estimates** of changed code and tests, without moved data or generated pages. For scale, the prototype adds 956 lines of CSS and script, and PR 91 is 948 lines.

### 5.1 Straight to `master`

The page structure stays the same after each of these. Number 1 adds a pause button to every video. Numbers 2 to 4, 11 and 12 change nothing a visitor can see until the owner uses them.

The numbers are names, not the order. Numbers 11 and 12 were added last and come after 4.

| # | Content | Size | Needs | Done when |
|---|---|---|---|---|
| 1 | **Video weight. Merged as `90f552d` (#95).** Re-encode the two large Caltrain clips. Load a project's video only when it opens. Add a pause control | About 80, plus 2 videos | Nothing. The owner accepted the new clips on 2026-12-24 | The videos that open with Engineering total under 20 MB, down from 113 MB (a target, **judgment**). Closed projects download no video |
| 2 | **One projects catalog.** The new file, the migration, and all code that reads the old two. Studio keeps its two screens for now | About 700, plus about 730 moved data lines | PR 91 merged | Pages are byte-identical. Every existing test passes |
| 3 | **One project template.** Both pages use the same generated markup. Display size is written on each image | About 350 | 2 | Pages look the same at 1440 and 390 px, before and after |
| 4 | **Projects section in Studio.** Grouped list, Place, Unlist for every project, updated manual and glossary | About 750 | 3 | A project with text and video moves to Archive and back with no change to the files |
| 11 | **Video step in Studio.** The encoder, the import window, Keep sound and the site's sound button, limits, manual and licence text (section 3.1) | About 850 | 4, decisions 10 and 13 | The six original clips, as they were at `8bf042d`, come out within the limits. The packaged app encodes a clip on all three systems. A kept sound can be turned on and off on the site |
| 12 | **Optimize in the Library.** The same window for a clip already on the site | About 250 | 11 | A clip is replaced at the same path, and the old file is in the Trash |

After 4, the owner can already move older projects to the Design page, before the new main page exists.

**Why 11 comes after 4.** Numbers 2 and 4 rewrite the import code and the project screen that it adds to. It has to be done before the owner writes the newer projects, because that is when new clips arrive. It does not wait for anything on the feature branch. With the sound option added, Optimize in the Library is now its own pull request, 12.

### 5.2 To the branch `feature/overhaul-4.0`

The website deploys from `master`, so visible work collects on a feature branch. Each pull request below is reviewed against that branch.

| # | Content | Size | Needs | Can run beside |
|---|---|---|---|---|
| 5 | **Bookmark row.** The Home `projects` block, bookmark fields, years, and the row's look without scripts | About 650 | 4 | |
| 6 | **Bookmark behavior.** Sticking, shrinking, hover, keyboard, links, Back, the phone list and bar, the one-row phone header. Includes a real-browser test | About 900 | 5 | 8 |
| 7 | **Archive.** The last bookmark and its card grid | About 400 | 6 | 8, 9 |
| 8 | **Bookmark editing in Studio.** Title, text, picture and crop, with preview | About 650 | 5 | 6 |
| 9 | **Photography.** Page color, sections from data, and section headings in Studio's photo list | About 950 | 6 | 7 |
| 10 | **Switch-over.** The main page uses the row. The large photo at the top and the cards go. The two old pages become redirects that keep the `#project` part. Unused fields and styles are deleted | About 300, plus deletions | 7, 8, 9, and the content in 1.6 | |

Numbers 1 to 12 are squash-merged and their branches deleted. Then one final pull request takes `feature/overhaul-4.0` to `master`, and merging it publishes the new site. That one should use a merge commit, so each reviewed part can still be undone by itself. Delete the feature branch afterwards. Its review can focus on how the parts work together, since each was already reviewed. It still needs its own approval at its final commit, as `AGENTS.md` requires.

The owner plans to write the newer projects in the finished Studio. So the order at the end is 11, 12 and 8, then that content, then 10.

Photography does not depend on the structure. If the owner wants something visible sooner, 9 can go to `master` by itself after 6.

### 5.3 Checks

- **A real-browser test.** The site's scripts have no such test today. Studio already uses Playwright to launch Electron (`backend/launch.test.ts`), and Electron contains Chromium. The same tool can open the built page at both sizes and check links, keyboard use and the no-JavaScript view. This covers Chromium only.
- **By hand.** Safari and Firefox, and one real phone, before the final pull request.
- **For the owner.** Labeled screenshots of each visible pull request, desktop and phone, because layout is hard to judge from text.

### 5.4 Collisions and risks

| Risk | What to do |
|---|---|
| PR 91 edits `schema.ts`, `generate.ts`, the sidebar, the shared list and the library picker. So does pull request 2 | Merge 91 first. It is four commits behind `master` today |
| Shipping another company's program means passing on its security fixes | It only opens files the owner picks. Check for a new version at each Studio release |
| The dependency pull requests (29, 69, 77, 78, 80, 81 and 90) change Studio's package files | They do not overlap with this plan. Merge them between stages, not during one |
| The feature branch drifts while the owner publishes edits from Studio | Bring `master` into it before each pull request, and regenerate pages instead of merging them by hand |
| The prototype branch keeps changing | Take pieces from a named commit, and state it in the pull request |
| Saving is the riskiest code, because it writes the owner's files | Pull request 2 changes no write logic, only which files are read and written |

## 6. Decisions for the owner

Numbers 1, 11 and 12 are decided. Of the rest, 2 and 3 matter most. Pull requests 2 to 4 need only decision 10. The video step also needs 13.

| # | Question | Recommendation | Blocks |
|---|---|---|---|
| 1 | One main page, or three? | **Decided 2026-12-24: one main page (B)** | None |
| 2 | When may it go live? | When two newer projects have publishable content | 10 |
| 3 | Which projects are on the main page, and in what order? | The newer ones, then Caltrain. Everything before 2017 in Archive | 10 |
| 4 | Should Archive open to a grid of cards? | Yes (R1) | 7 |
| 5 | Should titles type in on load? | No. If yes: once per visit, under a second, off for reduced motion, with the full text already in the page | 6 |
| 6 | Phone: list and slim bar, or swipe strip? | List and slim bar (M1) | 6 |
| 7 | Photography bookmark with an arrow in the row? | Yes (P1) | 5 |
| 8 | Photography colors: the dull mauve, and gold behind blue photos? | Compare two or three versions in screenshots | 9 |
| 9 | Remove the large photo at the top with the switch-over? | Yes. The row replaces it | 10 |
| 10 | Lift the hold on `npm ci`? | Yes, from pull request 2. Otherwise its tests first run on GitHub after a push | 2 |
| 11 | Are the re-encoded Caltrain clips good enough? | **Decided 2026-12-24: yes, use the new clips** | None |
| 12 | Ship ffmpeg inside Studio for the video step? | **Decided 2026-12-25: yes (V1).** It adds about 20 to 30 MB to the installer | None |
| 13 | One fixed picture setting: at most 1280 px, 30 frames, 2.5 Mbit/s? Sound is already decided: off unless kept | Yes. The owner still approves each clip | 11 |

The years for the two undated projects are also the owner's to supply.

## Sources

Repository files were read at the commits named above. Web pages were read through a fetch tool on 2026-12-24 and 25. For some it returned a stored copy, dated in brackets.

- **[W1]** Nielsen Norman Group, sticky headers. <https://www.nngroup.com/articles/sticky-headers/>
- **[W2]** GitHub Docs, GitHub Pages limits (copy of 2026-10-27). <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>
- **[W3]** W3C, "Understanding Success Criterion 2.2.2: Pause, Stop, Hide". <https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide>
- **[W4]** UXfolio, how hiring managers review UX portfolios. Survey limits are described in the [home page findings](../261223_home-page-directions-findings.md). <https://blog.uxfol.io/how-hiring-managers-review-ux-portfolios/>
- **[W5]** W3C, "Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)". <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>
- **[W6]** Search Engine Roundtable, quoting Google's documentation (copy of 2026-10-02). Google's own page refused the fetch, so it was not read directly. <https://www.seroundtable.com/google-dont-use-fragments-url-content-change-37686.html>
- **[W7]** Chrome for Developers, exclusive accordion. Lists support from Chrome 120, Firefox 130 and Safari 17.2. <https://developer.chrome.com/docs/css-ui/exclusive-accordion>
- **[W8]** MDN, WebCodecs codec selection. <https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Codec_selection>
- **[W9]** FFmpeg, "License and Legal Considerations". <https://www.ffmpeg.org/legal.html>
- **[W10]** VideoLAN, x264. <https://www.videolan.org/x264.html>
- **[W11]** `avconvert` manual page, unofficial copy. <https://keith.github.io/xcode-man-pages/avconvert.1.html>
- **[W12]** GNU GPL FAQ, read from a mirror. <https://ftp.gwdg.de/pub/gnu/www/licenses/gpl-faq.html>
- **[W13]** Via LA, AVC/H.264 license fees (stored copy, date unknown). <https://www.via-la.com/licensing-2/avc-h-264/avc-h-264-license-fees>
- **[W14]** GitHub Docs, large files (copy of 2026-12-21). <https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github>

The encoder sizes, licences and versions come from the npm registry and the `ffmpeg-static` release files, read on 2026-12-25. Installer sizes are this repository's build artifacts from the same day.
