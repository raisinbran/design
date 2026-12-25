import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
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

const projects: Catalogs["projects"] = { schemaVersion: 1, projects: [] };
const project = (id: string, place: "main" | "archive", visible: boolean) => ({
  id,
  place,
  visible,
  title: id,
  heading: "",
  context: "",
  bodyHtml: "",
  cover: `images/${id}.webp`,
  coverPosition: "50% 50%",
  media: [],
  expanded: false,
  hero: false,
});

describe("homePage", () => {
  // The row is the main page's menu, so a hidden or archived project must not get a bookmark.
  it("gives each listed main project a bookmark in list order, then Archive", () => {
    const row = {
      id: "row",
      type: "projects" as const,
      archive: { title: "Archive", text: "", image: "", position: "50% 50%" },
      photography: false,
    };
    const html = homePage(page, { ...home, blocks: [home.blocks[0], row] }, photography, {
      schemaVersion: 1,
      projects: [
        { ...project("new", "main", true), years: { first: 2019, last: 2021 } },
        project("hidden", "main", false),
        project("old", "archive", true),
      ],
    });

    expect([...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual([
      "engineeringdesign.html#new",
      "creativedesign.html",
    ]);
    expect(html).toContain("new<small>2019\u20132021</small>");
  });

  it("keeps the blocks in order inside main and the intro above it", () => {
    const [first, second] = home.blocks.slice(1);
    const html = homePage(
      page,
      { ...home, blocks: [home.blocks[0], second, first] },
      photography,
      projects,
    );

    expect(html.indexOf("<h1>")).toBeLessThan(html.indexOf("<main"));
    expect(html.indexOf("home-entries")).toBeLessThan(html.indexOf("home-hero"));
  });

  it("loads only the leading image at high priority and defers later ones", () => {
    const image = home.blocks.find((block) => block.type === "image")!;
    const html = homePage(
      page,
      { ...home, blocks: [...home.blocks, { ...image, id: "second", src: "images/Home/2.jpg" }] },
      photography,
      projects,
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
    const html = homePage(page, home, photography, projects);

    expect(html).toContain("<h1>A &amp; B</h1>");
    expect(html).toContain('width="4" height="3" style="object-position:50% 40%"');
    expect(html.match(/class="project-header home-entry"/g)).toHaveLength(2);
    expect(html).toContain('data-slides="[&quot;images/a b.jpg&quot;,&quot;images/c.jpg&quot;]"');
    expect(html).not.toContain("old\n");
    expect(html.endsWith("<footer></footer>")).toBe(true);
  });

  it("starts a photography card on the first listed photo and leaves a still card still", () => {
    const html = homePage(page, home, photography, projects);

    expect(html).toContain('src="photography/thumbnails/shown.webp"');
    expect(html.match(/data-crossfade/g)).toHaveLength(1);
  });

  it("leaves out a cards block that has no cards yet", () => {
    const blocks = [...home.blocks, { id: "new", type: "cards" as const, entries: [] }];
    const html = homePage(page, { ...home, blocks }, photography, projects);

    expect(html).toBe(homePage(page, home, photography, projects));
  });
});

describe("homePreview", () => {
  let folder: string;
  let outside: string;
  const write = (file: string, text: string) => writeFileSync(path.join(folder, file), text);
  const link = (href: string) => `<link rel="stylesheet" href="${href}">`;

  beforeEach(() => {
    folder = mkdtempSync(path.join(os.tmpdir(), "portfolio-studio-preview-"));
    outside = mkdtempSync(path.join(os.tmpdir(), "portfolio-studio-outside-"));
    writeFileSync(path.join(outside, "a.css"), "secret{}");
    write("index.html", link("css/a.css") + page);
  });
  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  });

  it("returns the page a save would write, with the css files it links and no others", async () => {
    const hrefs = ["css/a.css?v=1", "css/b.css", "css/../secret.css", "https://x.test/c.css"];
    const linked = hrefs.map(link).join("\n") + page;
    mkdirSync(path.join(folder, "css"));
    write("css/a.css", "a{}");
    write("css/b.css", "b{}");
    write("secret.css", "secret{}");
    write("index.html", linked);

    const preview = await homePreview(folder, home, photography, projects);

    expect(preview.styles).toBe("a{}\nb{}");
    expect(preview.html).toBe(homePage(linked, home, photography, projects));
  });

  it("refuses a css folder that links outside the website folder", async () => {
    symlinkSync(outside, path.join(folder, "css"), "junction");

    await expect(homePreview(folder, home, photography, projects)).rejects.toThrow(
      "css/a.css is not a file",
    );
  });

  // Windows lets only administrators and developer mode create links to files.
  it.skipIf(process.platform === "win32")(
    "refuses a stylesheet that links outside the css folder",
    async () => {
      mkdirSync(path.join(folder, "css"));
      symlinkSync(path.join(outside, "a.css"), path.join(folder, "css", "a.css"));

      await expect(homePreview(folder, home, photography, projects)).rejects.toThrow(
        "css/a.css is not a file",
      );
    },
  );
});
