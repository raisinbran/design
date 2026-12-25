import type { Catalogs } from "../../backend/api/api";
import { isVideo } from "../../shared/library";

type Project = Catalogs["projects"]["projects"][number];

/** Applies `change` to one place's projects; the file keeps `main` before `archive`. */
export function editPlace(
  projects: Project[],
  place: Project["place"],
  change: (here: Project[]) => Project[],
): Project[] {
  const here = change(projects.filter((project) => project.place === place));
  const others = projects.filter((project) => project.place !== place);
  return place === "main" ? [...here, ...others] : [...others, ...here];
}

/** What every media item inside a project has, on any page. */
export interface MediaBase {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  position?: string;
  /** Only on a page that takes videos. */
  kind?: "image" | "video";
  poster?: string;
  variant?: string;
}

/** What every project has, on any page. */
export interface ProjectBase<M extends MediaBase> {
  id: string;
  title: string;
  heading: string;
  context: string;
  cover: string;
  coverPosition: string;
  media: M[];
}

/** How one page's projects take media. */
export interface MediaRules<P, M> {
  /** Offers videos in the library picker, and the Image or Video choice on each media item. */
  videos: boolean;
  /** Gives a project without a cover its first added image. */
  coverFromFirstImage: boolean;
  newMedia: (project: P, src: string, alt: string) => M;
}

/** Adds files to the end of a project, each with the description the library has for it. */
export function addMedia<M extends MediaBase, P extends ProjectBase<M>>(
  rules: MediaRules<P, M>,
  project: P,
  sources: string[],
  describe: (src: string) => string,
): P {
  const added = sources.reduce<P>(
    (current, src) => ({
      ...current,
      media: [...current.media, rules.newMedia(current, src, describe(src))],
    }),
    project,
  );
  if (!rules.coverFromFirstImage || project.cover) return added;
  return { ...added, cover: sources.find((src) => !isVideo(src)) ?? "" };
}

/** Points a media item at another file; keeps its caption, credit and position, not its crop class. */
export function replaceSource<M extends MediaBase>(
  rules: Pick<MediaRules<never, M>, "videos">,
  item: M,
  src: string,
  alt: string,
): M {
  if (!rules.videos) return { ...item, src, alt };
  return {
    ...item,
    src,
    alt,
    kind: isVideo(src) ? "video" : "image",
    poster: undefined,
    variant: undefined,
  };
}

/** One key per row: the path, numbered because a project may use a file twice. */
export function mediaKeys(media: Pick<MediaBase, "src">[]): string[] {
  const seen = new Map<string, number>();
  return media.map(({ src }) => {
    const count = seen.get(src) ?? 0;
    seen.set(src, count + 1);
    return `${src}#${count}`;
  });
}
