import type { Catalogs } from "../../backend/api/api";
import { isVideo, PLACE_PAGE, repairLibrary, usesByFile } from "../../shared/library";
import { moveItem } from "../app/ItemList";

export type Project = Catalogs["projects"]["projects"][number];
export type Media = Project["media"][number];
export type Place = Project["place"];

/** The website file each place's projects are on, as Home cards link to it. */
const PAGE_FILE = { main: "engineeringdesign.html", archive: "creativedesign.html" } as const;

/** The list order: `main`, then `archive`. */
export const grouped = (projects: Project[]): Project[] => [
  ...projects.filter((project) => project.place === "main"),
  ...projects.filter((project) => project.place === "archive"),
];

export function newProject(id: string, title: string, place: Place): Project {
  const shared = { id, place, visible: true, title, context: "", bodyHtml: "", cover: "" };
  const rest = { coverPosition: "50% 50%", media: [], expanded: false, hero: false };
  // Archive projects start with the shorter, always-covered header of the Design page.
  return place === "main"
    ? { ...shared, heading: "", ...rest }
    : { ...shared, heading: title, coverSize: "cover", headerMinHeight: "8em", ...rest };
}

// Image ids never reach the page; they only need to be unique, such as "collapseArt-media-08".
function newMediaId(project: Project): string {
  const taken = project.media.map((media) => media.id);
  let id = "";
  for (let n = project.media.length + 1; !id || taken.includes(id); n++)
    id = `${project.id}-media-${String(n).padStart(2, "0")}`;
  return id;
}

/**
 * Adds files to the end of a project, each with the description the library has for it. A project
 * without a cover takes the first added image.
 */
export function addMedia(
  project: Project,
  sources: string[],
  describe: (src: string) => string,
): Project {
  const added = sources.reduce<Project>(
    (current, src) => ({
      ...current,
      media: [
        ...current.media,
        {
          id: newMediaId(current),
          kind: isVideo(src) ? "video" : "image",
          src,
          alt: describe(src),
          caption: "",
          credit: "",
        },
      ],
    }),
    project,
  );
  if (project.cover) return added;
  return { ...added, cover: sources.find((src) => !isVideo(src)) ?? "" };
}

/** Points a media item at another file; keeps its caption, credit and position, not its crop class. */
export function replaceSource(item: Media, src: string, alt: string): Media {
  const kind = isVideo(src) ? "video" : "image";
  return { ...item, src, alt, kind, poster: undefined, variant: undefined };
}

/** One key per row: the path, numbered because a project may use a file twice. */
export function mediaKeys(media: Pick<Media, "src">[]): string[] {
  const seen = new Map<string, number>();
  return media.map(({ src }) => {
    const count = seen.get(src) ?? 0;
    seen.set(src, count + 1);
    return `${src}#${count}`;
  });
}

/** Where the up or down button puts the project at `at`; crossing a heading changes only its place. */
export function shiftProject(
  list: Project[],
  at: number,
  direction: -1 | 1,
): { to: number; place: Place } | null {
  const here = list[at];
  if (!here) return null;
  if (list[at + direction]?.place === here.place) return { to: at + direction, place: here.place };
  const beyond = direction < 0 ? "main" : "archive";
  return here.place === beyond ? null : { to: at, place: beyond };
}

/**
 * Moves the project at `from` of the grouped list to `to`, in `place`. A change of place also
 * repoints the Home cards that link to the project and moves its files to the other page.
 */
export function moveProject(catalogs: Catalogs, from: number, to: number, place: Place): Catalogs {
  const list = grouped(catalogs.projects.projects);
  const project = list[from];
  const projects = moveItem(list, from, to).map((each) =>
    each === project ? { ...each, place } : each,
  );
  const moved = { ...catalogs, projects: { ...catalogs.projects, projects: grouped(projects) } };
  if (project.place === place) return moved;

  const [before, after] = [project.place, place].map((each) => `${PAGE_FILE[each]}#${project.id}`);
  const blocks = moved.home.blocks.map((block) =>
    block.type !== "cards"
      ? block
      : {
          ...block,
          entries: block.entries.map((entry) =>
            entry.href === before ? { ...entry, href: after } : entry,
          ),
        },
  );
  const next = { ...moved, home: { ...moved.home, blocks } };

  const files = new Set([
    project.cover,
    project.bookmark?.image,
    ...project.media.flatMap((m) => [m.src, m.poster]),
  ]);
  const oldPage = PLACE_PAGE[project.place];
  const uses = usesByFile(next);
  const items = next.library.items.map((item) =>
    !files.has(item.src) || uses.get(item.src)?.some((use) => use.page === oldPage)
      ? item
      : { ...item, pages: item.pages.filter((page) => page !== oldPage) },
  );
  return { ...next, library: repairLibrary({ ...next.library, items }, next) };
}
