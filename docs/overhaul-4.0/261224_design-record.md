# Overhaul 4.0: design record

The fourth major overhaul of this website, with changes to Portfolio Studio where the site depends on them. This record holds the design decisions, the reasoning behind them, and what is still undecided. It is updated until the overhaul is complete.

Last updated: 2026-12-26, about 3:10 AM Pacific. All times below are Pacific. The [overhaul plan](261224_overhaul-plan.md) gives the build order. Where the two differ, this record is newer.

## How to read and update this

- **Decided** means the owner chose it. A reason is given only where one was stated.
- **Open** means nothing has been chosen.
- **Suggested** means it was proposed to the owner and has not been accepted. Do not build it as if it were decided.
- **Judgment** marks an opinion that no cited source supports.
- To update: change the sections below, move items out of Open when the owner answers, add a line to the [log](#log), and set the date above. Keep this file free of private material: the repository is public.

## Where things stand

The owner approved building on Dec 25.

| Part | State |
|---|---|
| Home page stored as blocks and its section in Portfolio Studio ([PR 74](https://github.com/raisinbran/raisinbran.github.io/pull/74), [PR 91](https://github.com/raisinbran/raisinbran.github.io/pull/91)) | Merged |
| Site at the root address ([PR 92](https://github.com/raisinbran/raisinbran.github.io/pull/92)) | Merged, and the repository is renamed |
| Smaller Caltrain videos ([PR 95](https://github.com/raisinbran/raisinbran.github.io/pull/95)) | Merged |
| One projects catalog, one page template, one Projects section in Studio ([PR 96](https://github.com/raisinbran/raisinbran.github.io/pull/96), [PR 97](https://github.com/raisinbran/raisinbran.github.io/pull/97), [PR 99](https://github.com/raisinbran/raisinbran.github.io/pull/99)) | Merged |
| Video step in Studio ([PR 98](https://github.com/raisinbran/raisinbran.github.io/pull/98)) | Open draft |
| Bookmark row ([PR 100](https://github.com/raisinbran/raisinbran.github.io/pull/100)) | Merged into `feature/overhaul-4.0`, not on the live site |
| Bookmark behavior ([PR 101](https://github.com/raisinbran/raisinbran.github.io/pull/101)) | Open draft against the feature branch while the design is still changing |
| Loading bloom on the bookmark row ([PR 103](https://github.com/raisinbran/raisinbran.github.io/pull/103)) | Open draft, not on the live site |
| Photography inside the main page | Not built. Waiting for its layout to settle |

## Decided

### Direction

| Decision | Reason |
|---|---|
| The home page needs to change. | It looks sterile, and the shrunken banner photo seems extraneous and useless. |
| Design page work is near-archival and gets little weight. | It has had nothing new since 2018 or 2019 and is not representative of current work. |
| Older projects, especially before 2017, are not over-shown. | Same concern: they do not represent current work. |
| Caltrain must not take much space. It gets no wider bookmark than other projects. | It is not the latest project. |
| No banners or popups, consent banners included. | Standing rule for the site. |
| Proposals are backed by evidence or strong portfolios, and reference sites are judged on stated, objective criteria. | So that a direction does not rest on taste alone without saying so. |

### Page structure

| Decision | Reason |
|---|---|
| One main page of projects. | No separate reason stated. The case made: it puts projects one click from the front page and drops a page with nothing new. |
| Projects run from left to right, newest and most important first. | No reason stated. |
| Portfolio Studio can move projects between the main page and the archive, as an ongoing activity. | Which projects are current will keep changing. |
| Photography is part of that page, not a page of its own. This replaces the Dec 24 choice to keep it separate, which the plan still shows. | No reason stated. |
| Older work is grouped as "Archival Work", one slim bookmark per project. The name must be editable in Studio. "Before 2017" is not used. | Chosen over a grid of cards. "Before 2017" was never asked for. |
| Engineering, Photography and Archival Work have a slightly wider gap between them. | To show they are separate groups. |
| The Photography bookmark sits left of Archival Work. | No reason stated. |
| No counts such as "8 pieces" or "8 projects". | Not liked. |

### Bookmarks

"Bookmarks" are the tall slices that select a project.

| Decision | Reason |
|---|---|
| One menu. A bookmark opens its project directly below. The old horizontal accordion strips go. | Having both at once did not make sense. |
| The open project's bookmark is wider than the others. | To make the selection stand out. |
| The project area is plain light, with no tone accent. | No reason stated. It was chosen over a suggested thin line in the project's color. |
| On scroll or after opening a bookmark, the bar stays at the top, shorter but looking like it did on first load, group titles included. This replaces the Dec 24 shrink to a narrow strip. Growing to full height on hover, also decided Dec 24, has not been withdrawn. | Keeping some height is more striking. |
| The bar has an off-white fill behind it, the old navigation bar's color, and a stripe of that color below, thick enough to hold the enlarged bookmark. This replaces a ruling to thin the stripe. | Page content should not show through the gaps. |
| The open bookmark is slightly larger on the left, right and bottom, and has a drop shadow, not a light border. | Visitors need to tell it apart. |
| Changing the open bookmark is animated: one shrinks as the other grows. | The instant switch was not wanted. |
| Closed bookmarks' photos are grey until the pointer is over the bar. Titles are never grey. | To mark which bookmark is open. |
| The open bookmark's extra height stays modest (Dec 25). | The difference had become "a bit too much". |
| Bookmark titles are centered. | Some looked off center. |
| Photos resize with their bookmark on hover and click. When the whole bar changes height (on scroll, after choosing a project, or on returning home), they keep one zoom, centered, and smaller frames crop from the center. | No reason stated. |
| The small title strip is an optional subtitle, edited in Studio. It shows no years. Caltrain's says "Caltrain" if anything. | No reason stated. |
| Bookmark titles and text can be changed in Studio. | No reason stated. |

### Logo bookmark and home

The design was approved as final on Dec 26.

| Decision | Reason |
|---|---|
| There is no top navigation bar. A logo bookmark is first in the row, set apart by the same gap as the other groups, and is the home control. This replaces the navigation bar rulings of Dec 24 and 25. | **Suggested** reason, accepted with the design: an almost empty bar costs height. |
| Home, which is the first load at the root address or a click on the logo, has no project open and every bookmark extra tall and equal. | No reason stated. |
| The logo bookmark never widens or shows the active shadow. It is as tall as the row's resting height. | No reason stated. |
| The logo and name are both centered, and the name sits on the same line and margins as the other titles. | Mixed alignment looked like a mistake. |

Sizes in the approved drawing, 1440 px wide: the logo bookmark is 82 px wide with 10 px side margins, the name is 15 px bold on two lines, the grape logo is 56 px wide and balanced by visual weight, the fill is `#e9eef1` with a 1.5 px `#bdc8cf` inner border. The row is 420 px tall at home, and 232 px with a project open (262 px for the open one).

### Color

| Decision | Reason |
|---|---|
| The page stays light behind projects. It does not change color with the selected project. | No separate reason stated. The case made for light was that long text reads more easily on it. |

### Loading and phones

| Decision | Reason |
|---|---|
| The loading animation plays only when the main page loads, never when moving between bookmarks. | No reason stated. |
| A bloom of warm light crosses the bookmarks from the left. It is final. | Purpose of the light: "to add some personality to the website while trying to keep it somewhat subdued to enhance and complement, but not overwhelm, the website's experience." **Suggested** reason for this effect, which the owner agreed "does seem best": it reads most like real light and leaves photos sharp. |
| It takes 1.1 seconds. Earlier lengths were 1.8, at most 2, and 1.4 seconds. | No further reason stated. |
| It is smaller and dimmer than first drawn, in the softer orange of the split-tone wash. | The first bloom was too bright and huge. |
| The light is uneven enough not to look mechanical, with no swirling shapes. Its width varies by up to 20%. | It first looked too straight and even, then like computer animation. |
| Some bookmarks lag behind the light, by up to 25% of its time on one bookmark, and never run early. | No reason stated. |
| Titles uncover left to right, pixel by pixel, at the light's leaning trailing edge, with no delay or fade. | No reason stated. |
| Titles appear in the light's color and turn white over 0.2 seconds. | **Suggested**, and chosen over 0.15: at 0.15 the orange reads more like a thin edge than text cooling from the light. |
| A plain shimmer band is not used. | It looked goofy. The wish was for light like sun on a glossy print or on water. |
| On a phone, one line names the current project. Tapping it opens the list over the page without pushing content down. | The list should not take permanent space. |

#### Loading light effects, kept for reuse

The split-tone wash and film breath are not used here. They may be used later, here or in another project. No mockup is in this repository.

| Effect | How it looks | Standing |
|---|---|---|
| Edge-anchored bloom | A soft front of warm light crosses the photos, with a slight lens bend and faint glass streaks. The photo stays sharp. | Used here. |
| Split-tone highlight wash | A wash that is cool blue ahead and turns warm light orange behind. | Kept "in back pocket". |
| Film breath | No light shape. Each photo, left to right, starts brighter, soft and slightly enlarged, then settles. | Kept. **Suggested** reservation: it can pass for slow loading. |

Settings for reuse, from the Dec 26 mockups:

- Split-tone: hard-light blend, rgb(91,127,166) to rgb(232,168,92), core about 100 px and trail 150 px on a 1220 px row, peak alpha about 175 of 255.
- Film breath: brightness 1.45, blur 3 px, scale 1.03, settling over 0.7 seconds.

#### Final bloom settings

Values are for a row 1220 px wide, with `t` in seconds. The site scales positions and speed to the real width so the run stays 1.1 seconds.

- Light center `p(t) = -150 + 1370t + 28 sin(5.5t)`. No CSS easing. It starts when fonts are ready.
- Per bookmark: `t_b = t - late`, where `late` is `[0,0,.7,0,1,0,.45,.85,0,.3,.9,0,.6]` times 0.065. It draws while `0 < t_b < 1.1`.
- Shape: `u = x - p + bend - 0.35 (y - 130)`, with `bend = 55 ((y-110)/170)^2 + 36 (noise(x/240, y/130) - 0.5)`.
- With `G(d,w) = exp(-(d/w)^2)` and `wide = 1 + 0.2 noise(p/190, 4.2)`: core is `G(u, (62 + 16 noise(y/110, 3)) wide)`, tail is `G(u + 105 wide, 95 wide)`.
- Glass streaks: `ray = 0.5 + 0.5 sin((x + 0.55y + 22 noise(x/150, y/120)) / 17)`.
- Strength: `v = min(1, fade (0.8 + 0.4 noise(x/230, y/150)) (0.85 core + 0.4 tail) (0.93 + 0.07 ray))`, with `fade = min(1, 8 t_b, 6 (1.1 - t_b))`.
- Color rgb(214,122,70) to rgb(238,172,104) as `v` goes from 0 to 0.6, alpha `165 v / 255`.
- Drawn at quarter size, smoothed up, clipped to the photos below the 36 px title strip, screen blend.
- Photo under the light: 0.5 s ease-in-out, at 40% grayscale 0.2 and brightness 1.04, then back to rest. Delay is `max(0, time p reaches the bookmark's center - 0.2) + late`.
- Title edge: `x = p(t_b) - 70 - bend + 0.35 (y - 130)`. A gradient clipped to the text: white at `edge - 275 px`, rgb(240,190,135) at `edge - 151`, rgb(238,160,85) at `edge - 6`, clear at `edge + 4`. Sideways titles add 180 degrees to the angle.

The build must also keep titles readable without JavaScript, if the script fails and with reduced motion, and visible after the run, a resize or a hidden tab. Phones show a list, with no bloom unless asked.

### Photography

| Decision | Reason |
|---|---|
| The Photography bookmark expands, animated, into time-of-day sub-bookmarks as tall as other enlarged bookmarks. The one in view activates as the visitor scrolls, and clicking one jumps to it. There may be more than three themes. | It fits Photography into the bookmark design and keeps one continuous run from day to night. |
| Photo sections have no visible headings. They exist only as targets for the sub-bookmarks. | No reason stated. |
| Tags filter the photos under the times of day. The Day, Dusk and Night tags are dropped. | They repeat the times. |
| Tag filters must not make the bookmarks shorter. They sit in their own floating bar just below, not touching. | The bookmarks should keep their height. |
| The background starts at the site's default color in the morning. | The morning brown was not liked and reads as dusk. |

### Videos

| Decision | Reason |
|---|---|
| Studio gets a fixed, non-AI way to make videos smaller, and ships ffmpeg for it. | Wanted: an established method. |
| Sound is off by default in imported videos and can be kept. | No reason stated. |
| The re-encoded Caltrain clips are accepted. | Judged fine. |

### Web address

| Decision | Reason |
|---|---|
| The site is served at `raisinbran.github.io`, and `/design` links redirect there. | Removes `/design` from the address at no cost. |

No new repository named `design` should be created, because that would break the redirect from the old repository address.

### Home editor in Portfolio Studio

| Decision | Reason |
|---|---|
| Layout: block list on the left, the selected block's options on the right, and a small live preview. | Chosen from options shown. |
| The editor reuses existing Studio patterns where they help, and departs from them where needed. | It should not bend too far to the current interface. |

### Privacy in this public repository

- Personal names appear only where the public site already shows them. Cover names in screenshots that go into the repository.
- A certain VK "MIXED" portfolio, used as a reference, is not identified.
- For newer projects, only public material or photos the owner may release are used. They are not named or located here.
- The owner fills in their missing text, dates and photos in Studio once it is ready.

## Open

| Question | State |
|---|---|
| How wide is the bookmark bar? | Leaning slightly wider than the page content, so it does not blend in. Narrower is not ruled out. **Suggested:** wider. |
| Is there something better than sideways titles on slim bookmarks? | **Suggested:** keep them, and widen the one pointed at. |
| Should bookmarks have a shape, such as a notched ribbon? | **Suggested:** keep them square. |
| Do title strips stay on every group, "Archival Work" included? | Not decided. |
| Are the photos at home in color? | Drawn in color, since nothing is selected. No answer yet. |
| How does the logo bookmark work on narrow screens and phones? | Not drawn. |
| Is the open bookmark distinct enough, and does a dark one blend into dark content below? | Raised. Height and shadow have been adjusted since. A thin light outline was proposed, and a white border was then rejected. |
| How does the Photography background get its colors? | It should follow the photos, perhaps as a moving average, and Spotify's album colors were raised as a model. **Suggested:** pick strong colors the way Android's Palette tool does, in the darker variant. It can work in the visitor's browser without Studio. |
| When does the new main page go live? | **Suggested:** when at least two newer projects have content that may be shown. **Judgment.** |
| Is the fixed video setting right (long side 1280 px, 30 frames, 2.5 Mbit/s)? | Not confirmed. |
| When is `npm ci` run in `portfolio-studio/` locally? | Approved on Dec 24, "potentially only after" the app is overhauled. On hold until then. |
| A link to one project leaves it closed on the live page. | Fixed on the prototype branch. Opening projects from the bookmarks is in the draft [PR 101](https://github.com/raisinbran/raisinbran.github.io/pull/101). |

## How the home page directions went

This is the path to the current prototype. The mockups were never on the live site.

1. **Banner and three options (Dec 23).** A: three big photos. B: one edge-to-edge photo. C: a wall of captioned work, the recommended one.
2. **Evidence check.** Sources support removing a decorative banner and showing labeled work early. They do not settle a layout, a number of pieces or a background color. Details and sources: [home page directions findings](../261223_home-page-directions-findings.md).
3. **Trimmed wall, six labeled tiles. Rejected** as "even more genericized". Three big photos and the wall of work had "some promise, but imperfect", and were not to be tunneled on.
4. **Five directions** built from things particular to the owner: reworked photos and wall, sketch beside built object, day-to-night slices, and a fantasy map.
5. **Design and pre-2017 work de-emphasized.** This dropped the directions that leaned on student work. Two replacements were shown: one led by transit work, one by two large photos.
6. **Caltrain kept small.** A layout that leaves room for newer projects was shown. It got no direct answer.
7. **Day-to-night slices** "actually seems pretty cool". A four-page prototype followed, then work on Engineering and Photography.
8. **Bookmarks and one main page (Dec 24).** The slices became the project menu, then the whole site's structure.
9. **Drawings for open choices (Dec 25).** Several rounds settled the bookmark bar and brought Photography onto the main page. Building began alongside.

## Outside references for the open-project design

Read while comparing the project area and long-project navigation:

- [A Spotify album page](https://open.spotify.com/album/0ETFjACtuP2ADo6LFhL6HN) tints its header, fades to a plain background for the long list, and keeps a slim title bar while scrolling.
- [Apple's color guidance](https://developer.apple.com/design/human-interface-guidelines/color) advises using color sparingly. It is about controls, not reading areas.
- [Nielsen Norman Group on sticky headers](https://www.nngroup.com/articles/sticky-headers/) advises keeping them small.

## Log

| Date | Change |
|---|---|
| 2026-12-24 | Record started. Covers Dec 23, 10:50 AM through Dec 24, 9 PM, plus the Home editor layout from Dec 22. |
| 2026-12-25 | Added one main page, the bookmark design, Photography on the main page, videos, and the state of the build. |
| 2026-12-26 | Added the loading light, the three effects, and the final logo bookmark and home state, which replace the navigation bar. |
