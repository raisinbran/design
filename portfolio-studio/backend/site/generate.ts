import type { Catalogs } from "../catalogs/schema";
import { photoSrc } from "../../shared/library";

type Engineering = Catalogs["engineering"];
type Archive = Catalogs["archive"];
type Home = Catalogs["home"];

const escapeText = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]!,
  );
const escapeAttribute = (text: string) => escapeText(text).replace(/'/g, "&#x27;");

function figcaption(caption: string, credit: string): string {
  if (!caption && !credit) return "";
  const main = caption ? `<span class="caption-main">${escapeText(caption)}</span>` : "";
  return `<figcaption>${main}${credit ? `<small>${escapeText(credit)}</small>` : ""}</figcaption>`;
}

const image = (src: string, alt: string) =>
  `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}" loading="lazy" decoding="async">`;

function engineeringProject(project: Engineering["projects"][number]): string {
  const size = project.coverSize ? `; background-size: ${project.coverSize}` : "";
  const cover = `background-image: url('${project.cover}'); background-position: ${project.coverPosition}${size}`;
  const figures = project.media.map((media) => {
    const style = media.position
      ? ` style="--media-position: ${escapeAttribute(media.position)}"`
      : "";
    const poster = media.poster ? ` poster="${escapeAttribute(media.poster)}"` : "";
    const content =
      media.kind === "image"
        ? image(media.src, media.alt)
        : `<video muted autoplay loop playsinline preload="metadata"${poster}><source src="${escapeAttribute(media.src)}" type="video/mp4"></video>`;
    const variant = media.variant ? ` ${escapeAttribute(media.variant)}` : "";
    return `<figure class="project-media${variant}"${style}>${content}${figcaption(media.caption, media.credit)}</figure>`;
  });
  return (
    `<details class="project${project.hero ? " project--hero" : ""}" id="${project.id}"${project.expanded ? " open" : ""}>` +
    `<summary class="project-header"><span class="project-header-bg" style="${escapeAttribute(cover)}" aria-hidden="true"></span>` +
    `<span class="project-header-shade" aria-hidden="true"></span><span class="project-header-text">${escapeText(project.title)}</span>` +
    `<span class="project-chevron-wrap" aria-hidden="true"><span class="project-chevron"></span></span></summary>` +
    // The slices replace the banner that names the project, so css/daylight.css shows the name here.
    `<div class="project-body"><h2 class="project-name">${escapeText(project.title)}</h2>` +
    `<h2>${escapeText(project.heading)}</h2>` +
    (project.context ? `<p class="lead">${escapeText(project.context)}</p>` : "") +
    `<hr class="project-title-divider"><div class="project-prose">${project.bodyHtml}</div>` +
    `<div class="project-gallery" data-justified-gallery>${figures.join("")}</div></div></details>`
  );
}

// Tone runs from 0 (day) to 1 (night). Each row is the last year of work and its tone; years between
// rows are blended. 2024 is gold and 2021 is grape, the two middle colors of css/daylight.css.
const YEAR_TONES: [number, number][] = [
  [2026, 0],
  [2024, 1 / 3],
  [2021, 2 / 3],
  [2016, 1],
];
const FIRST_RECENT_YEAR = 2017;

/** The years on the project's "Year" line, or null for a project without one. */
function projectYears(project: Engineering["projects"][number]) {
  const line = /<strong>Year<\/strong>[^<]*/.exec(project.bodyHtml)?.[0] ?? "";
  const years = line.match(/\d{4}/g);
  return years && { label: years.join("-"), last: Number(years.at(-1)) };
}

function yearTone(year: number): number {
  if (year < FIRST_RECENT_YEAR) return 1;
  const next = YEAR_TONES.findIndex(([from]) => from <= year);
  if (next === 0) return 0;
  const [newerYear, newerTone] = YEAR_TONES[next - 1];
  const [olderYear, olderTone] = YEAR_TONES[next];
  return olderTone + ((year - olderYear) / (newerYear - olderYear)) * (newerTone - olderTone);
}

/** The selector above the projects: newest first, with all work before FIRST_RECENT_YEAR in one group. */
function engineeringSlices(projects: Engineering["projects"]): string {
  // A project without a Year line sorts last and joins the older group.
  const dated = projects
    .map((project) => ({ project, years: projectYears(project) }))
    .sort(
      (a, b) =>
        Number(b.project.placeholder ?? false) - Number(a.project.placeholder ?? false) ||
        (b.years?.last ?? 0) - (a.years?.last ?? 0),
    );
  const slice = ({ project, years }: (typeof dated)[number], band = "") => {
    const cover = `background-image: url('${project.sliceImage ?? project.cover}'); background-position: ${project.slicePosition ?? project.coverPosition}`;
    // A placeholder has no picture; css/daylight.css stripes it.
    const picture = project.placeholder ? "" : ` style="${escapeAttribute(cover)}"`;
    return (
      `<a class="slice" href="#${project.id}" data-tone="${(project.placeholder ? 0 : yearTone(years?.last ?? 0)).toFixed(3)}"${project.placeholder ? " data-placeholder" : ""}${project.expanded ? ' aria-current="true"' : ""} draggable="false">` +
      `<span class="slice-cover"${picture} aria-hidden="true"></span>${band}` +
      `<span class="slice-text"><b>${escapeText(project.title)}</b>${years && !band ? escapeText(years.label) : ""}</span></a>`
    );
  };
  const isRecent = ({ project, years }: (typeof dated)[number]) =>
    project.placeholder === true || (years !== null && years.last >= FIRST_RECENT_YEAR);
  const older = dated.filter((entry) => !isRecent(entry));
  const name = `Before ${FIRST_RECENT_YEAR}`;
  const count = `${older.length} ${older.length === 1 ? "project" : "projects"}`;
  return [
    `<nav class="slices" aria-label="Projects, newest first">`,
    ...dated.filter(isRecent).map((entry) => {
      const label = entry.project.placeholder ? "Placeholder" : entry.years?.label;
      return slice(entry, `<span class="slice-band">${label}</span>`);
    }),
    ...(older.length
      ? [
          `<div class="slice-group" role="group" aria-label="${name}, ${count}">`,
          `<p class="slice-band" aria-hidden="true">${name} <small>${count}</small></p>`,
          `<div class="slice-row">`,
          ...older.map((entry) => slice(entry)),
          `</div>`,
          `</div>`,
        ]
      : []),
    `</nav>`,
  ].join("\n");
}

function archiveCollection(collection: Archive["collections"][number]): string {
  const cover = `background-image:url("${collection.cover}");background-position:${collection.coverPosition};background-size:${collection.coverSize}`;
  const figures = collection.media.map((media) => {
    const ratio = media.displayRatio === null ? "" : ` data-display-ratio="${media.displayRatio}"`;
    const crop = media.cropMode === "square" ? ' data-crop-mode="square"' : "";
    const style =
      media.position === "50% 50%"
        ? ""
        : ` style="--media-position:${escapeAttribute(media.position)}"`;
    return `<figure class="project-media"${ratio}${crop} ${style}>${image(media.src, media.alt)}${figcaption(media.caption, media.credit)}</figure>`;
  });
  return [
    `<details class="project" id="${collection.id}"${collection.expanded ? " open" : ""}>`,
    `<summary class="project-header" style="min-height:${escapeAttribute(collection.headerMinHeight)}">`,
    `<span class="project-header-bg" style="${escapeAttribute(cover)}" aria-hidden="true"></span>`,
    `<span class="project-header-shade" aria-hidden="true"></span>`,
    `<span class="project-header-text">${escapeText(collection.title)}</span>`,
    `<span class="project-chevron-wrap" aria-hidden="true"><span class="project-chevron"></span></span>`,
    `</summary>`,
    `<div class="project-body"><h2>${escapeText(collection.heading)}</h2>` +
      (collection.context ? `<p class="lead">${escapeText(collection.context)}</p>` : "") +
      `<hr class="project-title-divider"><div class="project-gallery" data-justified-gallery>${figures.join("\n")}</div></div>`,
    `</details>`,
  ].join("\n");
}

/** The home page's cards reuse the project banner, as links with a preview in place of the cover. */
function homeEntry(entry: Home["entries"][number], photography: Catalogs["photography"]): string {
  const { preview } = entry;
  const first = photography.photos.find((photo) => photo.visible);
  const sources = preview.type === "fixed" ? preview.images : first ? [photoSrc(first)] : [];
  const position =
    preview.type === "fixed"
      ? ` style="--preview-position:${escapeAttribute(preview.position)}"`
      : "";
  const slides =
    preview.crossfade && preview.type === "fixed"
      ? ` data-slides="${escapeAttribute(JSON.stringify(preview.images))}"`
      : "";
  return [
    `<a class="project-header home-entry" href="${escapeAttribute(entry.href)}">`,
    `<span class="home-entry-preview project-header-bg" data-home-preview="${preview.type === "photography" ? "photography" : "fixed"}"${preview.crossfade ? " data-crossfade" : ""}${slides}${position} aria-hidden="true">` +
      (sources[0]
        ? `<img src="${escapeAttribute(sources[0])}" alt="" loading="lazy" decoding="async">`
        : "") +
      `</span>`,
    `<span class="project-header-shade" aria-hidden="true"></span>`,
    `<span class="project-header-text">${escapeText(entry.title)}` +
      (entry.description ? `<small>${escapeText(entry.description)}</small>` : "") +
      `</span>`,
    `<span class="home-entry-arrow" aria-hidden="true">\u2192</span>`,
    `</a>`,
  ].join("\n");
}

/** Rebuilds the text between the page's two markers for `name` and keeps every other byte. */
function replaceRegion(page: string, name: string, source: string, items: string[]): string {
  const start = `<!-- portfolio-studio:${name} start: generated from ${source}; edits here are replaced on save -->`;
  const end = `<!-- portfolio-studio:${name} end -->`;
  const from = page.indexOf(start);
  const to = page.indexOf(end);
  if (
    from < 0 ||
    to < from ||
    page.indexOf(start, from + 1) >= 0 ||
    page.indexOf(end, to + 1) >= 0
  ) {
    throw new Error(`The page needs exactly one "${start}" followed by one "${end}"`);
  }
  return (
    page.slice(0, from + start.length) +
    "\n" +
    items.map((item) => item + "\n").join("") +
    page.slice(to)
  );
}

export function engineeringPage(page: string, catalog: Engineering): string {
  const visible = catalog.projects.filter((project) => project.visible);
  const source = "data/engineering-catalog.json";
  const withSlices = replaceRegion(page, "engineering-slices", source, [
    engineeringSlices(visible),
  ]);
  return replaceRegion(withSlices, "engineering", source, visible.map(engineeringProject));
}

export function archivePage(page: string, catalog: Archive): string {
  return replaceRegion(
    page,
    "archive",
    "data/archive-catalog.json",
    catalog.collections.map(archiveCollection),
  );
}

export function homePage(
  page: string,
  catalog: Home,
  photography: Catalogs["photography"],
): string {
  const { hero } = catalog;
  const intro =
    `<header class="site-section-intro" aria-label="Introduction">\n<h1>${escapeText(catalog.title)}</h1>` +
    (catalog.tagline
      ? `\n<p class="site-section-description">${escapeText(catalog.tagline)}</p>`
      : "") +
    `\n</header>`;
  const main = [
    `<main id="main" class="pilot-main home-main">`,
    `<figure class="home-hero"><img src="${escapeAttribute(hero.src)}" alt="${escapeAttribute(hero.alt)}" width="${hero.width}" height="${hero.height}" style="object-position:${escapeAttribute(hero.position)}" fetchpriority="high"></figure>`,
    `<nav class="home-entries" aria-label="Explore the portfolio">`,
    ...catalog.entries.map((entry) => homeEntry(entry, photography)),
    `</nav>`,
    `</main>`,
  ];
  return replaceRegion(page, "home", "data/home-catalog.json", [intro, ...main]);
}

export function photographyScript(catalog: Catalogs["photography"]): string {
  const photos = catalog.photos.map(({ locked, ...photo }) => photo);
  return (
    "// GENERATED FROM data/media-catalog.json. DO NOT EDIT THIS FILE DIRECTLY.\n" +
    `window.PORTFOLIO_PHOTOS = ${JSON.stringify(photos, null, 2)};\n` +
    `window.PHOTO_TAG_LABELS = [${catalog.photoTags.map((tag) => JSON.stringify(tag)).join(", ")}];\n`
  );
}

/** js/projects.js reads prominence by lowercase file name. */
export function archiveSettingsScript(catalog: Archive): string {
  const entries = catalog.collections
    .flatMap((collection) => collection.media)
    .filter((media) => media.prominence !== "normal")
    .map((media) => [fileKey(media.src), media.prominence])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return (
    "// GENERATED FROM data/archive-catalog.json. DO NOT EDIT THIS FILE DIRECTLY.\n" +
    `window.ARCHIVE_PHOTO_PROMINENCE = Object.freeze(${JSON.stringify(Object.fromEntries(entries))});\n`
  );
}

// The same key as mediaFilename in js/projects.js.
function fileKey(src: string): string {
  const name = src.split("/").pop()!;
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}
