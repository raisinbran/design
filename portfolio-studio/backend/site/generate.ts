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

/** One project on either page. */
function projectMarkup(project: Project): string {
  const size = project.coverSize ? `; background-size: ${project.coverSize}` : "";
  const cover = `background-image: url("${project.cover}"); background-position: ${project.coverPosition}${size}`;
  const height = project.headerMinHeight
    ? ` style="min-height:${escapeAttribute(project.headerMinHeight)}"`
    : "";
  const figures = project.media.map((media) => {
    const ratio = media.displayRatio == null ? "" : ` data-display-ratio="${media.displayRatio}"`;
    const crop = media.cropMode === "square" ? ' data-crop-mode="square"' : "";
    // js/projects.js reads this to give the image more or less of a gallery row.
    const prominence =
      media.prominence && media.prominence !== "normal"
        ? ` data-prominence="${media.prominence}"`
        : "";
    const style =
      !media.position || media.position === "50% 50%"
        ? ""
        : ` style="--media-position: ${escapeAttribute(media.position)}"`;
    const poster = media.poster ? ` poster="${escapeAttribute(media.poster)}"` : "";
    const content =
      media.kind === "image"
        ? image(media.src, media.alt)
        : `<video controls muted loop playsinline preload="none"${poster}><source src="${escapeAttribute(media.src)}" type="video/mp4"></video>`;
    const variant = media.variant ? ` ${escapeAttribute(media.variant)}` : "";
    return `<figure class="project-media${variant}"${ratio}${crop}${prominence}${style}>${content}${figcaption(media.caption, media.credit)}</figure>`;
  });
  return [
    `<details class="project${project.hero ? " project--hero" : ""}" id="${project.id}"${project.expanded ? " open" : ""}>`,
    `<summary class="project-header"${height}>`,
    `<span class="project-header-bg" style="${escapeAttribute(cover)}" aria-hidden="true"></span>`,
    `<span class="project-header-shade" aria-hidden="true"></span>`,
    `<span class="project-header-text">${escapeText(project.title)}</span>`,
    `<span class="project-chevron-wrap" aria-hidden="true"><span class="project-chevron"></span></span>`,
    `</summary>`,
    `<div class="project-body"><h2>${escapeText(project.heading)}</h2>` +
      (project.context ? `<p class="lead">${escapeText(project.context)}</p>` : "") +
      `<hr class="project-title-divider">` +
      (project.bodyHtml ? `<div class="project-prose">${project.bodyHtml}</div>` : "") +
      `<div class="project-gallery" data-justified-gallery>${figures.join("\n")}</div></div>`,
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

function projectsPage(page: string, name: string, catalog: Projects, place: Project["place"]) {
  const shown = catalog.projects.filter((project) => project.place === place && project.visible);
  return replaceRegion(page, name, "data/projects-catalog.json", shown.map(projectMarkup));
}

export const engineeringPage = (page: string, catalog: Projects) =>
  projectsPage(page, "engineering", catalog, "main");

export const archivePage = (page: string, catalog: Projects) =>
  projectsPage(page, "archive", catalog, "archive");

type HomeBlock = Home["blocks"][number];
type ProjectsBlock = Extract<HomeBlock, { type: "projects" }>;

function bookmark(
  kind: string,
  href: string,
  image: string | undefined,
  position: string,
  title: string,
  text: string,
): string {
  return (
    `<a class="bookmark${kind}" href="${escapeAttribute(href)}">` +
    (image
      ? `<img src="${escapeAttribute(image)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeAttribute(position)}">`
      : "") +
    `<span class="bookmark-text">${escapeText(title)}` +
    (text ? `<small>${escapeText(text)}</small>` : "") +
    `</span></a>`
  );
}

const yearsText = ({ years }: Project) =>
  !years ? "" : years.first === years.last ? `${years.first}` : `${years.first}\u2013${years.last}`;

/** Main projects in list order, the first twice as wide, then Photography and the archive group. */
function bookmarkRow(
  block: ProjectsBlock,
  photography: Catalogs["photography"],
  projects: Projects,
): string[] {
  const listed = (place: Project["place"]) =>
    projects.projects.filter((project) => project.place === place && project.visible);
  const shown = listed("main");
  const archived = listed("archive");
  const photo = photography.photos.find((each) => each.visible);
  const projectBookmark = (project: Project, kind: string, page: string) =>
    bookmark(
      kind,
      `${page}#${project.id}`,
      project.bookmark?.image || project.cover,
      project.bookmark?.position || project.coverPosition,
      project.bookmark?.title || project.title,
      project.bookmark?.text || yearsText(project),
    );
  return [
    `<nav class="bookmarks" aria-label="Projects">`,
    ...shown.map((project, at) =>
      projectBookmark(project, at === 0 ? " bookmark--first" : "", "engineeringdesign.html"),
    ),
    ...(block.photography
      ? [
          bookmark(
            " bookmark--photography",
            "photography.html",
            photo && photoSrc(photo),
            "50% 50%",
            "Photography \u2192",
            "",
          ),
        ]
      : []),
    ...(archived.length
      ? [
          `<div class="bookmarks-archive" role="group" aria-label="${escapeAttribute(block.archiveTitle)}">`,
          `<span class="bookmarks-archive-title" aria-hidden="true">${escapeText(block.archiveTitle)}</span>`,
          `<div class="bookmarks-archive-row">`,
          ...archived.map((project) =>
            projectBookmark(project, " bookmark--archive", "creativedesign.html"),
          ),
          `</div>`,
          `</div>`,
        ]
      : []),
    `</nav>`,
    // js/projects.js lays out the galleries and videos; the first project starts open.
    `<div id="pilot-projects" class="bookmark-projects">`,
    ...shown.map((project, at) => projectMarkup({ ...project, expanded: at === 0 })),
    `</div>`,
  ];
}

function homeBlock(
  block: HomeBlock,
  photography: Catalogs["photography"],
  leading: boolean,
  projects: Projects,
): string[] {
  if (block.type === "projects") return bookmarkRow(block, photography, projects);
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
  projects: Projects,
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
    ...catalog.blocks.flatMap((block) =>
      homeBlock(block, photography, block === firstImage, projects),
    ),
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
