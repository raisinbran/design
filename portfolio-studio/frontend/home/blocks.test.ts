import { describe, expect, it } from "vitest";
import type { Catalogs } from "../../backend/api/api";
import { linkChoices, moveBlock, newBlockId, newCard, type Block } from "./blocks";

const blocks: Block[] = [
  { id: "intro", type: "intro", title: "Name", tagline: "" },
  { id: "cards", type: "cards", entries: [] },
  { id: "cards-2", type: "cards", entries: [] },
];
const ids = (list: Block[]) => list.map((block) => block.id);

describe("moveBlock", () => {
  it("reorders the blocks below the intro", () => {
    expect(ids(moveBlock(blocks, 2, 1))).toEqual(["intro", "cards-2", "cards"]);
  });

  // The schema rejects a page whose first block is not the intro, so a drag must not make one.
  it("keeps the intro first", () => {
    expect(moveBlock(blocks, 0, 2)).toBe(blocks);
    expect(moveBlock(blocks, 2, 0)).toBe(blocks);
  });
});

describe("new blocks and cards", () => {
  it("get ids that are not taken", () => {
    expect(newBlockId(blocks, "cards")).toBe("cards-3");
    const first = newCard([], "3D Prints!");
    expect(first.id).toBe("card-3d-prints");
    expect(newCard([first], "3D prints").id).toBe("card-3d-prints-2");
  });
});

describe("linkChoices", () => {
  const project = (id: string, place: string, visible: boolean) => ({
    id,
    place,
    title: `Title ${id}`,
    visible,
  });
  const catalogs = {
    projects: {
      projects: [
        project("a", "main", true),
        project("b", "main", false),
        project("c", "archive", true),
      ],
    },
  } as unknown as Catalogs;
  const values = (href: string) => linkChoices(catalogs, href).map((choice) => choice.value);

  it("offers each page and listed project, and no unlisted one", () => {
    expect(values("photography.html")).toEqual([
      "engineeringdesign.html",
      "photography.html",
      "creativedesign.html",
      "engineeringdesign.html#a",
      "creativedesign.html#c",
    ]);
  });

  // Otherwise the box would look empty for a card whose project was unlisted or whose link was typed.
  it("keeps a current link that is not on the list", () => {
    expect(values("engineeringdesign.html#b").at(-1)).toBe("engineeringdesign.html#b");
  });
});
