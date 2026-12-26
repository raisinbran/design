import type { Catalogs } from "../../backend/api/api";
import { photoSrc } from "../../shared/library";
import { moveItem, uniqueId } from "../app/ItemList";

export type Block = Catalogs["home"]["blocks"][number];
export type ImageBlock = Extract<Block, { type: "image" }>;
export type Card = Extract<Block, { type: "cards" }>["entries"][number];

export const BLOCK_LABELS: Record<Block["type"], string> = {
  intro: "Intro",
  image: "Image",
  cards: "Cards",
  projects: "Projects",
};

/** Moves a block, keeping the intro first: it is the page title, so nothing goes above it. */
export function moveBlock(blocks: Block[], from: number, to: number): Block[] {
  if (from < 1 || to < 1 || to >= blocks.length) return blocks;
  return moveItem(blocks, from, to);
}

export const newBlockId = (blocks: Block[], type: Block["type"]) =>
  uniqueId(
    type,
    blocks.map((block) => block.id),
  );

/** A card with no images yet; the page cannot be saved until it has one or shows Photography. */
export function newCard(cards: Card[], title: string): Card {
  const slug = (title.toLowerCase().match(/[a-z0-9]+/g) ?? []).join("-");
  return {
    id: uniqueId(
      slug ? `card-${slug}` : "card",
      cards.map((card) => card.id),
    ),
    title,
    description: "",
    href: "engineeringdesign.html",
    preview: { type: "fixed", images: [], position: "50% 50%", crossfade: true },
  };
}

/** The image a card opens with, or undefined when it has none. */
export function cardImage(card: Card, photography: Catalogs["photography"]): string | undefined {
  if (card.preview.type === "fixed") return card.preview.images[0];
  const first = photography.photos.find((photo) => photo.visible);
  return first && photoSrc(first);
}

/** The pages and projects a card can open, plus `href` itself when it is none of them. */
export function linkChoices(catalogs: Catalogs, href: string): { value: string; label: string }[] {
  const projects = (page: string, label: string, place: "main" | "archive") =>
    catalogs.projects.projects
      .filter((project) => project.place === place && project.visible)
      .map(({ id, title }) => ({ value: `${page}#${id}`, label: `${label}: ${title}` }));
  const choices = [
    { value: "engineeringdesign.html", label: "Engineering" },
    { value: "photography.html", label: "Photography" },
    { value: "creativedesign.html", label: "Design" },
    ...projects("engineeringdesign.html", "Engineering", "main"),
    ...projects("creativedesign.html", "Design", "archive"),
  ];
  return choices.some(({ value }) => value === href)
    ? choices
    : [...choices, { value: href, label: href }];
}
