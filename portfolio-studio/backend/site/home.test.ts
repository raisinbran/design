import { describe, expect, it } from "vitest";
import { Catalogs } from "../catalogs/schema";
import { homePage } from "./generate";

const START =
  "<!-- portfolio-studio:home start: generated from data/home-catalog.json; edits here are replaced on save -->";
const page = `<body>\n${START}\nold\n<!-- portfolio-studio:home end -->\n<footer></footer>`;
const home: Catalogs["home"] = {
  schemaVersion: 1,
  title: "A & B",
  tagline: "Tagline",
  hero: { src: "images/Home/h.jpg", alt: "Hero", width: 4, height: 3, position: "50% 40%" },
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
});
