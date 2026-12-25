import { describe, expect, it } from "vitest";
import { DESIGN } from "../archive/ArchiveView";
import { ENGINEERING } from "../engineering/EngineeringView";
import { addMedia, editPlace, mediaKeys, replaceSource } from "./media";

const describeFile = (src: string) => `about ${src}`;
const engineering = ENGINEERING.newProject("collapseBolt", "Bolt");
const design = DESIGN.newProject("collapseArt", "Art");

describe("addMedia", () => {
  it("gives an Engineering project without a cover its first image, skipping videos", () => {
    const added = addMedia(ENGINEERING, engineering, ["a.mp4", "b.webp"], describeFile);

    expect(added.cover).toBe("b.webp");
    expect(added.media.map((item) => item.kind)).toEqual(["video", "image"]);
    expect(added.media[1].alt).toBe("about b.webp");
  });

  it("keeps a cover the project already has", () => {
    const covered = { ...engineering, cover: "own.jpg" };

    expect(addMedia(ENGINEERING, covered, ["b.webp"], describeFile).cover).toBe("own.jpg");
  });

  it("leaves a Design cover empty and gives each new image its own id", () => {
    const added = addMedia(DESIGN, design, ["a.webp", "b.webp"], describeFile);

    expect(added.cover).toBe("");
    expect(added.media.map((item) => item.id)).toEqual([
      "collapseArt-media-01",
      "collapseArt-media-02",
    ]);
  });
});

describe("replaceSource", () => {
  it("drops the poster and follows the new file's kind in Engineering", () => {
    const video = { ...ENGINEERING.newMedia(engineering, "a.mp4", ""), poster: "p.jpg" };

    const replaced = replaceSource(ENGINEERING, { ...video, caption: "Kept" }, "b.webp", "B");

    expect(replaced).toMatchObject({ src: "b.webp", alt: "B", kind: "image", caption: "Kept" });
    expect(replaced.poster).toBeUndefined();
  });

  // The catalog refuses video on the Design page, so a video kind would block every save.
  it("adds no video fields in Design", () => {
    const image = DESIGN.newMedia(design, "a.webp", "A");

    const replaced = replaceSource(DESIGN, image, "b.webp", "B");

    expect(Object.keys(replaced)).toEqual(Object.keys(image));
  });
});

describe("editPlace", () => {
  // Each screen lists one place, so an edit there must not drop or reorder the other's projects.
  it("changes one place and keeps main before archive", () => {
    const second = DESIGN.newProject("collapseID", "ID");

    const edited = editPlace([engineering, design, second], "archive", (here) => here.reverse());

    expect(edited).toEqual([engineering, second, design]);
    expect(editPlace(edited, "main", () => [])).toEqual([second, design]);
  });
});

describe("mediaKeys", () => {
  it("tells two uses of one file apart", () => {
    const item = ENGINEERING.newMedia(engineering, "a.webp", "");

    expect(mediaKeys([item, item])).toEqual(["a.webp#0", "a.webp#1"]);
  });
});
