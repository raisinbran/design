import { describe, expect, it } from "vitest";
import type { Catalogs } from "../backend/catalogs/schema";
import {
  deriveLibrary,
  describeSource,
  isVideo,
  joinPhotography,
  leavePhotography,
  photographyProblem,
  descriptionOf,
  describeUses,
  pagesInUse,
  removeItem,
  repairLibrary,
  setAlt,
  setPage,
} from "./library";

const photo = (file: string, thumbnail?: string) => ({
  file,
  alt: "a photo",
  visible: true,
  displayPriority: "normal" as const,
  tags: [],
  ...(thumbnail ? { thumbnail } : {}),
});
const engineeringImage = (src: string, alt = "") => ({
  kind: "image" as const,
  src,
  alt,
  caption: "",
  credit: "",
});
const project = {
  id: "p",
  title: "Caltrain",
  heading: "",
  context: "",
  bodyHtml: "",
  cover: "images/cover.webp",
  coverPosition: "50% 50%",
  media: [engineeringImage("images/a.webp"), engineeringImage("photography/thumbnails/x.webp")],
  visible: true,
  expanded: false,
  hero: false,
};
const base: Catalogs = {
  photography: {
    schemaVersion: 1,
    photoTags: [],
    photos: [photo("x.jpg", "x.webp"), photo("old.jpg")],
  },
  engineering: { schemaVersion: 1, projects: [project] },
  archive: { schemaVersion: 1, collections: [] },
  home: {
    schemaVersion: 1,
    blocks: [
      { id: "intro", type: "intro", title: "Home", tagline: "" },
      {
        id: "hero",
        type: "image",
        ...{ src: "images/Home/hero.jpg", alt: "Hero", width: 2, height: 1, position: "50% 50%" },
      },
    ],
  },
  library: { schemaVersion: 1, items: [] },
};

describe("library", () => {
  // The site must keep working with no library file, so derive has to name every use.
  it("derives an item for each used file, on the pages that use it", () => {
    const items = deriveLibrary(base).items;

    expect(items.map((item) => item.src)).toEqual([
      "photography/thumbnails/x.webp",
      "photography/published/old.jpg",
      "images/cover.webp",
      "images/a.webp",
      "images/Home/hero.jpg",
    ]);
    expect(items[0]).toEqual({
      src: "photography/thumbnails/x.webp",
      pages: ["photography", "engineering"],
      photoFile: "x.jpg",
    });
  });

  // A pull or an outside edit must never lock the app, so repair adds what is missing.
  it("repairs a library that misses a use, a link or a stale description", () => {
    const stale = {
      schemaVersion: 1 as const,
      items: [
        { src: "images/a.webp", pages: [], alt: "stale" },
        {
          src: "photography/thumbnails/x.webp",
          pages: ["photography" as const],
          photoFile: "gone.jpg",
        },
        { src: "images/spare.webp", pages: ["archive" as const], alt: "kept" },
      ],
    };

    const repaired = repairLibrary(stale, base).items;

    expect(repaired.find((item) => item.src === "images/a.webp")).toEqual({
      src: "images/a.webp",
      pages: ["engineering"],
    });
    expect(repaired.find((item) => item.src === "photography/thumbnails/x.webp")).toMatchObject({
      pages: ["photography", "engineering"],
      photoFile: "x.jpg",
    });
    expect(repaired.find((item) => item.src === "images/spare.webp")).toEqual({
      src: "images/spare.webp",
      pages: ["archive"],
      alt: "kept",
    });
  });

  it("does not let a page that uses a file be unticked", () => {
    const withLibrary = { ...base, library: deriveLibrary(base) };

    expect(pagesInUse(withLibrary, "images/a.webp")).toEqual(["engineering"]);
    expect(setPage(withLibrary, "images/a.webp", "engineering", false)).toBe(withLibrary);
    const ticked = setPage(withLibrary, "images/a.webp", "archive", true);
    expect(ticked.library.items.find((item) => item.src === "images/a.webp")?.pages).toEqual([
      "engineering",
      "archive",
    ]);
  });

  // Photography entries need a link and a width, which a tick alone cannot supply yet.
  it("does not tick Photography", () => {
    const withLibrary = { ...base, library: deriveLibrary(base) };

    expect(setPage(withLibrary, "images/a.webp", "photography", true)).toBe(withLibrary);
  });

  it("writes a description to every use, or to the item while unused", () => {
    const withLibrary = { ...base, library: deriveLibrary(base) };

    const shared = setAlt(withLibrary, "photography/thumbnails/x.webp", "ridge");
    expect(shared.photography.photos[0].alt).toBe("ridge");
    expect(shared.engineering.projects[0].media[1].alt).toBe("ridge");
    expect(descriptionOf(shared, shared.library.items[0])).toBe("ridge");

    const coverOnly = setAlt(withLibrary, "images/cover.webp", "cover text");
    expect(coverOnly.library.items.find((item) => item.src === "images/cover.webp")?.alt).toBe(
      "cover text",
    );
  });

  it("removes only an unused item", () => {
    const withLibrary = {
      ...base,
      library: repairLibrary(
        { schemaVersion: 1, items: [{ src: "images/spare.webp", pages: [] }] },
        base,
      ),
    };

    expect(removeItem(withLibrary, "images/a.webp")).toBe(withLibrary);
    expect(
      removeItem(withLibrary, "images/spare.webp").library.items.some(
        (item) => item.src === "images/spare.webp",
      ),
    ).toBe(false);
  });

  it("names where a file is used", () => {
    expect(describeUses(base, "photography/thumbnails/x.webp", "photography")).toBe(
      "Engineering (Caltrain)",
    );
  });

  // A project that adds a described file should start with that description, not an empty one.
  it("gives a project the description the library already holds", () => {
    const withLibrary = { ...base, library: deriveLibrary(base) };

    expect(describeSource(withLibrary, "photography/thumbnails/x.webp")).toBe("a photo");
    expect(describeSource(withLibrary, "images/unknown.webp")).toBe("");
    expect(describeSource(null, "images/a.webp")).toBe("");
    expect(isVideo("video/Clip/a.MP4")).toBe(true);
    expect(isVideo("images/a.webp")).toBe(false);
  });

  // A file used by Engineering may join Photography; it then shows on both pages with one description.
  it("adds a library photo to Photography with its description and tags", () => {
    const withTag = {
      ...base,
      photography: { ...base.photography, photoTags: ["Day"] },
      engineering: {
        ...base.engineering,
        projects: [{ ...project, media: [engineeringImage("images/Cat/a.jpg", "a cat")] }],
      },
    };
    const library = deriveLibrary(withTag);
    const content = { ...withTag, library };
    expect(photographyProblem(content, "images/Cat/a.jpg")).toBeNull();

    const measured = { width: 600, height: 400, version: "abc" };
    const joined = joinPhotography(content, "images/Cat/a.jpg", measured, ["Day"]);
    expect(joined.photography.photos.at(-1)).toMatchObject({
      file: "a.jpg",
      alt: "a cat",
      tags: ["Day"],
      thumbnail: "images/Cat/a.jpg",
      thumbnailWidth: 600,
      thumbnailHeight: 400,
      thumbnailVersion: "abc",
    });
    expect(joined.library.items.find((item) => item.src === "images/Cat/a.jpg")?.pages).toEqual([
      "photography",
      "engineering",
    ]);
    expect(joinPhotography(content, "images/Cat/a.jpg", measured, [])).toBe(content);
  });

  it("removes a photo from Photography and keeps its file, description and other pages", () => {
    const content = {
      ...base,
      photography: {
        ...base.photography,
        photos: [{ ...photo("a.jpg", "images/Cat/a.jpg"), alt: "a cat" }, photo("old.jpg")],
      },
      engineering: {
        ...base.engineering,
        projects: [{ ...project, media: [engineeringImage("images/Cat/a.jpg", "a cat")] }],
      },
    };
    const joined = { ...content, library: deriveLibrary(content) };

    const left = leavePhotography(joined, "images/Cat/a.jpg");

    expect(left.photography.photos.map((entry) => entry.file)).toEqual(["old.jpg"]);
    const item = left.library.items.find((entry) => entry.src === "images/Cat/a.jpg");
    expect(item).toMatchObject({ pages: ["engineering"] });
    expect(item).not.toHaveProperty("photoFile");
    expect(descriptionOf(left, item!)).toBe("a cat");
    expect(leavePhotography(left, "images/Cat/a.jpg")).toBe(left);
  });

  it("keeps the description of a photo removed from Photography when no page uses the file", () => {
    const content = {
      ...base,
      photography: {
        ...base.photography,
        photos: [{ ...photo("a.jpg", "images/Cat/a.jpg"), alt: "a cat" }],
      },
      engineering: { ...base.engineering, projects: [] },
    };
    const left = leavePhotography(
      { ...content, library: deriveLibrary(content) },
      "images/Cat/a.jpg",
    );

    expect(left.photography.photos).toEqual([]);
    expect(left.library.items).toEqual([
      { src: "images/Cat/a.jpg", pages: [], alt: "a cat" },
      { src: "images/Home/hero.jpg", pages: ["home"] },
    ]);
  });

  it("refuses a file Photography cannot take", () => {
    const content = { ...base, library: deriveLibrary(base) };
    expect(photographyProblem(content, "video/Clip/a.mp4")).toMatch(/photos/);
    expect(photographyProblem(content, "images/a/b/c.jpg")).toMatch(/directly inside/);
    expect(photographyProblem(content, "images/a.webp")).toMatch(/directly inside/);
  });
});
