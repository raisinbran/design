// Types only. The frontend imports this file with `import type`, so nothing here reaches the renderer bundle.
import type { z } from "zod";
import type { Catalogs as CatalogsSchema } from "../catalogs/schema";
import type { PhotoOutputFormat } from "../../shared/photo-format";

type R<T> = Promise<Result<T>>;

export interface PortfolioApi {
  /** Null when no folder is set or the folder is gone. */
  "portfolio.load"(): R<PortfolioView | null>;
  /** Asks for a folder and remembers it, or returns null when the owner cancels. */
  "portfolio.choose"(): R<PortfolioView | null>;
  "catalogs.save"(revision: Revision, catalogs: Catalogs): R<PortfolioView>;
  /** Asks for one or more originals and keeps a draft of each, or returns null when the owner cancels. */
  "photos.import"(): R<SourceHandle[] | null>;
  /** The original and recipe saved when the photo was added; "source-missing" when there is none or the file moved. */
  "photos.openSaved"(photoKey: string): R<SavedSource>;
  /** Asks for the photo's original and remembers it, or returns null when the owner cancels. */
  "photos.relink"(photoKey: string): R<SavedSource | null>;
  /** Screen-sized preview of the straightened original, uncropped. */
  "photos.proxy"(sourceId: string, orientation: Orientation): R<ImageRef>;
  /** Screen-sized preview of the unedited original, for the hold-to-compare eye button. */
  "photos.original"(sourceId: string): R<ImageRef>;
  /** The straighten value that levels the photo's dominant lines, or null when no clear lines are found. */
  "photos.autoLevel"(sourceId: string, orientation: Orientation): R<{ straighten: number | null }>;
  "photos.render"(sourceId: string, recipe: Recipe, format: PhotoOutputFormat): R<ImageRef>;
  /** Stops the running proxy or render, which then returns "cancelled". */
  "photos.cancel"(): R<null>;
  /** Writes the source's latest render to the site. */
  "photos.add"(request: AddRequest): R<Added>;
  /** Reads thumbnail color statistics in the image worker; originals remain private. */
  "photos.appearance"(): R<Record<string, PhotoAppearance>>;
  /** The shape and version of a site image, so a file can join Photography. */
  "photos.measure"(src: string): R<{ width: number; height: number; version: string }>;
  /** Renames a catalog entry and its public derivative, never the private original. */
  "photos.rename"(revision: Revision, oldName: string, newName: string): R<PhotoChange>;
  /** Removes an entry and moves its unshared site derivatives to the OS Trash. */
  "photos.delete"(revision: Revision, photoName: string): R<PhotoChange>;
  /** The saved drafts whose originals still exist, each with a fresh source id. */
  "photos.drafts"(): R<Draft[]>;
  "photos.saveDraft"(sourceId: string, recipe: Recipe): R<null>;
  "photos.discardDraft"(sourceId: string): R<null>;
  /**
   * Asks for images (and, for Engineering, videos), puts them under the site and returns their
   * catalog paths, or null when the owner cancels. Images follow the photo rules; the catalog
   * itself changes only on Save.
   */
  "media.import"(section: MediaSection, ownerId: string): R<ImportedMedia[] | null>;
  /** Opens the saved page in the default browser. */
  "site.open"(page: SitePage): R<null>;
  /** The home page these unsaved catalogs would make, written nowhere. */
  "home.preview"(
    home: Catalogs["home"],
    photography: Catalogs["photography"],
    projects: Catalogs["projects"],
  ): R<HomePreview>;
  "settings.get"(): R<AppSettings>;
  /** Changes the image settings; only "Choose folder" changes the folder. */
  "settings.set"(settings: ImageSettings): R<AppSettings>;
  "app.info"(): R<AppInfo>;
}

export type MediaSection = "engineering" | "archive";
export interface ImportedMedia {
  kind: "image" | "video";
  /** Relative to the website folder. */
  src: string;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: ApiError };

export interface ApiError {
  code:
    "changed-outside" | "invalid" | "name-conflict" | "source-missing" | "cancelled" | "internal";
  message: string;
  /**
   * "invalid" only, such as
   * `data/media-catalog.json photos #1 (DSCF3655_crop.jpg) alt: description is required`.
   */
  problems?: string[];
}

export type Catalogs = z.infer<typeof CatalogsSchema>;

/** The hash of each file as loaded; a save refuses to run when any file no longer matches. */
export type Revision = Record<string, string>;

export interface PortfolioView {
  folder: string;
  revision: Revision;
  catalogs: Catalogs;
}

/** The pages a photo can be added to. */
export type Page = "photography" | "engineering" | "archive";
export type SitePage = Page | "home";

export interface HomePreview {
  html: string;
  /** The page's stylesheets, in order. */
  styles: string;
}

export interface PhotoAppearance {
  rgb: [number, number, number];
  brightness: number;
  saturation: number;
}

/** An original the backend has registered. The UI never sees its path. */
export interface SourceHandle {
  id: string;
  /** The original's full filename, from which the editor proposes an extension-free Name. */
  name: string;
}

export interface SavedSource {
  source: SourceHandle;
  recipe: Recipe;
}

export type Draft = SavedSource;

export interface Orientation {
  /** Quarter turns clockwise, in degrees. */
  rotation: 0 | 90 | 180 | 270;
  /** Degrees clockwise, from -90 to 90. */
  straighten: number;
}

export interface Recipe extends Orientation {
  /** Fractions of the proxy image, which shows the safe rectangle; none keeps all of it. */
  crop?: { x: number; y: number; width: number; height: number };
}

/** A `portfolio://preview/` image held in memory by the backend. */
export interface ImageRef {
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export type AddRequest =
  // A new photo: Name contains no extension; Format controls the actual file type.
  | {
      kind: "new";
      revision: Revision;
      sourceId: string;
      name: string;
      format: PhotoOutputFormat;
      alt: string;
      /** Needed only when Photography is one of the pages. */
      tags: string[];
      /** The pages the photo is assigned to; Photography alone when omitted. */
      pages?: Page[];
      overwrite?: boolean;
    }
  // Edit Image replaces the gallery image of an existing photo, keeping its record.
  | { kind: "replace"; revision: Revision; sourceId: string; photoKey: string };

export interface Added {
  view: PortfolioView;
  photoKey: string;
}

export interface PhotoChange {
  view: PortfolioView;
  /** Remaining site files need manual cleanup when the system Trash rejects a file. */
  warning?: string;
}

export interface ImageSettings {
  /** Written into every image the app adds, as EXIF and XMP. */
  rights: { author: string; copyright: string; usageTerms: string };
  watermark: {
    text: string;
    /** Draws the grape logo and the text in the bottom right corner. */
    corner: boolean;
  };
}

export interface AppSettings extends ImageSettings {
  /** The portfolio folder, the root of the website repository. */
  folder: string | null;
}

export interface AppInfo {
  app: string;
  electron: string;
  sharp: string;
  libvips: string;
}
