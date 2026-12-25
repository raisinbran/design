import type { Catalogs } from "../catalogs/schema";
import { photoSrc } from "../../shared/library";

type Projects = Catalogs["projects"];
type Project = Projects["projects"][number];
type Home = Catalogs["home"];
type CardsBlock = Extract<Home["blocks"][number], { type: "cards" }>;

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

function engineeringProject(project: Project): string {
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
        : `<video controls muted loop playsinline preload="none"${poster}><source src="${escapeAttribute(media.src)}" type="video/mp4"></video>`;
    const variant = media.variant ? ` ${escapeAttribute(media.variant)}` : "";
    return `<figure class="project-media${variant}"${style}>${content}${figcaption(media.caption, media.credit)}</figure>`;
  });
  return (
    `<details class="project${project.hero ? " project--hero" : ""}" id="${project.id}"${project.expanded ? " open" : ""}>` +
    `<summary class="project-header"><span class="project-header-bg" style="${escapeAttribute(cover)}" aria-hidden="true"></span>` +
    `<span class="project-header-shade" aria-hidden="true"></span><span class="project-header-text">${escapeText(project.title)}</span>` +
    `<span class="project-chevron-wrap" aria-hidden="true"><span class="project-chevron"></span></span></summary>` +
    `<div class="project-body"><h2>${escapeText(project.heading)}</h2>` +
    (project.context ? `<p class="lead">${escapeText(project.context)}</p>` : "") +
    `<hr class="project-title-divider"><div class="project-prose">${project.bodyHtml}</div>` +
    `<div class="project-gallery" data-justified-gallery>${figures.join("")}</div></div></details>`
  );
}

function archiveProject(project: Project): string {
  const cover = `background-image:url("${project.cover}");background-position:${project.coverPosition};background-size:${project.coverSize ?? "cover"}`;
  const figures = project.media.map((media) => {
    const ratio = media.displayRatio == null ? "" : ` data-display-ratio="${media.displayRatio}"`;
    const crop = media.cropMode === "square" ? ' data-crop-mode="square"' : "";
    const style =
      !media.position || media.position === "50% 50%"
        ? ""
        : ` style="--media-position:${escapeAttribute(media.position)}"`;
    return `<figure class="project-media"${ratio}${crop} ${style}>${image(media.src, media.alt)}${figcaption(media.caption, media.credit)}</figure>`;
  });
  return [
    `<details class="project" id="${project.id}"${project.expanded ? " open" : ""}>`,
    `<summary class="project-header" style="min-height:${escapeAttribute(project.headerMinHeight ?? "8em")}">`,
    `<span class="project-header-bg" style="${escapeAttribute(cover)}" aria-hidden="true"></span>`,
    `<span class="project-header-shade" aria-hidden="true"></span>`,
    `<span class="project-header-text">${escapeText(project.title)}</span>`,
    `<span class="project-chevron-wrap" aria-hidden="true"><span class="project-chevron"></span></span>`,
    `</summary>`,
    `<div class="project-body"><h2>${escapeText(project.heading)}</h2>` +
      (project.context ? `<p class="lead">${escapeText(project.context)}</p>` : "") +
      `<hr class="project-title-divider"><div class="project-gallery" data-justified-gallery>${figures.join("\n")}</div></div>`,
    `</details>`,
  ].join("\n");
}

/** The home page's cards reuse the project banner, as links with a preview in place of the cover. */
function homeEntry(
  entry: CardsBlock["entries"][number],
  photography: Catalogs["photography"],
): string {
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

const shown = (catalog: Projects, place: Project["place"]) =>
  catalog.projects.filter((project) => project.place === place && project.visible);

// The markers and the archive settings header still name the two old catalogs, so that replacing
// those with one left the generated files byte for byte the same.
export function engineeringPage(page: string, catalog: Projects): string {
  return replaceRegion(
    page,
    "engineering",
    "data/engineering-catalog.json",
    shown(catalog, "main").map(engineeringProject),
  );
}

export function archivePage(page: string, catalog: Projects): string {
  return replaceRegion(
    page,
    "archive",
    "data/archive-catalog.json",
    shown(catalog, "archive").map(archiveProject),
  );
}

type HomeBlock = Home["blocks"][number];

function homeBlock(
  block: HomeBlock,
  photography: Catalogs["photography"],
  leading: boolean,
): string[] {
  if (block.type === "image")
    return [
      `<figure class="home-hero"><img src="${escapeAttribute(block.src)}" alt="${escapeAttribute(block.alt)}" width="${block.width}" height="${block.height}" style="object-position:${escapeAttribute(block.position)}" ${leading ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></figure>`,
    ];
  if (block.type === "cards" && block.entries.length)
    return [
      `<nav class="home-entries" aria-label="Explore the portfolio">`,
      ...block.entries.map((entry) => homeEntry(entry, photography)),
      `</nav>`,
    ];
  return [];
}

/** The intro is the page title and sits above `<main>`; the other blocks follow in order inside it. */
export function homePage(
  page: string,
  catalog: Home,
  photography: Catalogs["photography"],
): string {
  const intro = catalog.blocks.find((block) => block.type === "intro");
  const header = intro
    ? [
        `<header class="site-section-intro" aria-label="Introduction">\n<h1>${escapeText(intro.title)}</h1>` +
          (intro.tagline
            ? `\n<p class="site-section-description">${escapeText(intro.tagline)}</p>`
            : "") +
          `\n</header>`,
      ]
    : [];
  // Only the first image is likely above the fold, so only it loads at high priority.
  const firstImage = catalog.blocks.find((block) => block.type === "image");
  return replaceRegion(page, "home", "data/home-catalog.json", [
    ...header,
    `<main id="main" class="pilot-main home-main">`,
    ...catalog.blocks.flatMap((block) => homeBlock(block, photography, block === firstImage)),
    `</main>`,
  ]);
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
export function archiveSettingsScript(catalog: Projects): string {
  const entries = shown(catalog, "archive")
    .flatMap((project) => project.media)
    .filter((media) => media.prominence && media.prominence !== "normal")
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
