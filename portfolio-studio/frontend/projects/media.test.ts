import { describe, expect, it } from "vitest";
import type { Catalogs } from "../../backend/api/api";
import { deriveLibrary } from "../../shared/library";
import { addMedia, mediaKeys, moveProject, newProject, replaceSource, shiftProject } from "./media";

const describeFile = (src: string) => `about ${src}`;
const bolt = newProject("collapseBolt", "Bolt", "main");
const art = newProject("collapseArt", "Art", "archive");

describe("addMedia", () => {
  it("gives a project without a cover its first image, skipping videos", () => {
    const added = addMedia(bolt, ["a.mp4", "b.webp"], describeFile);

    expect(added.cover).toBe("b.webp");
    expect(added.media.map((item) => item.kind)).toEqual(["video", "image"]);
    expect(added.media.map((item) => item.id)).toEqual([
      "collapseBolt-media-01",
      "collapseBolt-media-02",
    ]);
    expect(added.media[1].alt).toBe("about b.webp");
  });

  it("keeps a cover the project already has", () => {
    expect(addMedia({ ...bolt, cover: "own.jpg" }, ["b.webp"], describeFile).cover).toBe("own.jpg");
  });
});

describe("replaceSource", () => {
  it("drops the poster and crop class and follows the new file's kind", () => {
    const [video] = addMedia(bolt, ["a.mp4"], describeFile).media;

    const replaced = replaceSource(
      { ...video, caption: "Kept", poster: "p.jpg", variant: "crop" },
      "b.webp",
      "B",
    );

    expect(replaced).toMatchObject({ src: "b.webp", alt: "B", kind: "image", caption: "Kept" });
    expect(replaced.poster).toBeUndefined();
    expect(replaced.variant).toBeUndefined();
  });
});

describe("mediaKeys", () => {
  it("tells two uses of one file apart", () => {
    expect(mediaKeys([{ src: "a.webp" }, { src: "a.webp" }])).toEqual(["a.webp#0", "a.webp#1"]);
  });
});

describe("moving a project", () => {
  const project = { ...addMedia(bolt, ["images/a.webp", "video/b.mp4"], describeFile) };
  const content = {
    photography: { schemaVersion: 1 as const, photoTags: [], photos: [] },
    projects: { schemaVersion: 1 as const, projects: [project, art] },
    home: {
      schemaVersion: 1 as const,
      blocks: [
        {
          id: "cards",
          type: "cards" as const,
          entries: [
            {
              id: "card",
              title: "Bolt",
              description: "",
              href: "engineeringdesign.html#collapseBolt",
              preview: { type: "photography" as const, crossfade: false },
            },
          ],
        },
      ],
    },
  };
  const catalogs: Catalogs = { ...content, library: deriveLibrary(content) };

  // The owner moves older work away and may change their mind, so a round trip of files only this
  // project uses must restore the catalogs.
  it("repoints Home cards and files, and moving back restores everything", () => {
    const moved = moveProject(catalogs, 0, 0, "archive");

    expect(moved.projects.projects.map((each) => each.place)).toEqual(["archive", "archive"]);
    expect(moved.library.items.map((item) => item.pages)).toEqual([["archive"], ["archive"]]);
    expect(JSON.stringify(moved.home)).toContain("creativedesign.html#collapseBolt");
    expect(moveProject(moved, 0, 0, "main")).toEqual(catalogs);
  });

  it("crosses a heading with the buttons without changing the order", () => {
    const list = catalogs.projects.projects;

    expect(shiftProject(list, 0, -1)).toBeNull();
    expect(shiftProject(list, 0, 1)).toEqual({ to: 0, place: "archive" });
    expect(shiftProject(list, 1, -1)).toEqual({ to: 1, place: "main" });
    expect(shiftProject(list, 1, 1)).toBeNull();
  });
});
