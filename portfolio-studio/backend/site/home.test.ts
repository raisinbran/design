import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Catalogs, HomeCatalog } from "../catalogs/schema";
import { homePage } from "./generate";
import { homePreview } from "./preview";

const START =
  "<!-- portfolio-studio:home start: generated from data/home-catalog.json; edits here are replaced on save -->";
const page = `<body>\n${START}\nold\n<!-- portfolio-studio:home end -->\n<footer></footer>`;
const home: Catalogs["home"] = {
  schemaVersion: 1,
  blocks: [
    { id: "intro", type: "intro", title: "A & B", tagline: "Tagline" },
    {
      id: "hero",
      type: "image",
      src: "images/Home/h.jpg",
      alt: "Hero",
      width: 4,
      height: 3,
      position: "50% 40%",
    },
    {
      id: "explore",
      type: "cards",
      entries: [
        {
          id: "one",
          title: "One",
          description: "First",
          href: "one.html",
          preview: {
            type: "fixed",
            images: ["images/a b.jpg", "images/c.jpg"],
            position: "50% 50%",
            crossfade: true,
          },
        },
        {
          id: "two",
          title: "Two",
          description: "",
          href: "two.html",
          preview: { type: "photography", crossfade: false },
        },
      ],
    },
  ],
};
const photography: Catalogs["photography"] = {
  schemaVersion: 1,
  photoTags: [],
  photos: [
    { file: "hidden.jpg", alt: "h", visible: false, displayPriority: "normal", tags: [] },
    {
      file: "shown.jpg",
      alt: "s",
      visible: true,
      displayPriority: "normal",
      tags: [],
      thumbnail: "shown.webp",
    },
  ],
};

describe("homePage", () => {
  it("keeps the blocks in order inside main and the intro above it", () => {
    const [first, second] = home.blocks.slice(1);
    const html = homePage(page, { ...home, blocks: [home.blocks[0], second, first] }, photography);

    expect(html.indexOf("<h1>")).toBeLessThan(html.indexOf("<main"));
    expect(html.indexOf("home-entries")).toBeLessThan(html.indexOf("home-hero"));
  });

  it("loads only the leading image at high priority and defers later ones", () => {
    const image = home.blocks.find((block) => block.type === "image")!;
    const html = homePage(
      page,
      { ...home, blocks: [...home.blocks, { ...image, id: "second", src: "images/Home/2.jpg" }] },
      photography,
    );

    expect(html.match(/fetchpriority="high"/g)).toHaveLength(1);
    expect(html).toMatch(/images\/Home\/h\.jpg"[^>]*fetchpriority="high"/);
    expect(html).toMatch(/images\/Home\/2\.jpg"[^>]*loading="lazy" decoding="async"/);
  });

  it("rejects a page whose first block is not the only intro", () => {
    const [intro, ...rest] = home.blocks;

    expect(HomeCatalog.safeParse({ ...home, blocks: rest }).success).toBe(false);
    expect(
      HomeCatalog.safeParse({ ...home, blocks: [intro, ...rest, { ...intro, id: "x" }] }).success,
    ).toBe(false);
    expect(HomeCatalog.safeParse({ ...home, blocks: [intro, ...rest, rest[0]] }).success).toBe(
      false,
    );
    expect(HomeCatalog.safeParse(home).success).toBe(true);
  });

  it("writes the intro, hero and one banner link per entry between the markers", () => {
    const html = homePage(page, home, photography);

    expect(html).toContain("<h1>A &amp; B</h1>");
    expect(html).toContain('width="4" height="3" style="object-position:50% 40%"');
    expect(html.match(/class="project-header home-entry"/g)).toHaveLength(2);
    expect(html).toContain('data-slides="[&quot;images/a b.jpg&quot;,&quot;images/c.jpg&quot;]"');
    expect(html).not.toContain("old\n");
    expect(html.endsWith("<footer></footer>")).toBe(true);
  });

  it("starts a photography card on the first listed photo and leaves a still card still", () => {
    const html = homePage(page, home, photography);

    expect(html).toContain('src="photography/thumbnails/shown.webp"');
    expect(html.match(/data-crossfade/g)).toHaveLength(1);
  });

  it("leaves out a cards block that has no cards yet", () => {
    const blocks = [...home.blocks, { id: "new", type: "cards" as const, entries: [] }];
    const html = homePage(page, { ...home, blocks }, photography);

    expect(html).toBe(homePage(page, home, photography));
  });
});

describe("homePreview", () => {
  it("returns the page a save would write, with the css files it links and no others", async () => {
    const folder = mkdtempSync(path.join(os.tmpdir(), "portfolio-studio-preview-"));
    try {
      const links = ["css/a.css?v=1", "css/b.css", "css/../secret.css", "https://x.test/c.css"];
      const head = links.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n");
      mkdirSync(path.join(folder, "css"));
      writeFileSync(path.join(folder, "css", "a.css"), "a{}");
      writeFileSync(path.join(folder, "css", "b.css"), "b{}");
      writeFileSync(path.join(folder, "secret.css"), "secret{}");
      writeFileSync(path.join(folder, "index.html"), head + page);

      const preview = await homePreview(folder, home, photography);

      expect(preview.styles).toBe("a{}\nb{}");
      expect(preview.html).toBe(homePage(head + page, home, photography));
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
