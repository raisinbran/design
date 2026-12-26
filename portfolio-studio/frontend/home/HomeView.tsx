import { Button, Checkbox, Group, Select, Stack, Text, TextInput } from "@mantine/core";
import { useState } from "react";
import type { Catalogs } from "../../backend/api/api";
import { describeSource, setAlt, setPage } from "../../shared/library";
import { editCatalogs, useEditor } from "../app/editor";
import { EditorColumns } from "../app/EditorColumns";
import { ItemList, ReorderButtons, removeItem, shiftTarget } from "../app/ItemList";
import { siteImage } from "../app/portfolio";
import { LibraryPicker } from "../media/LibraryPicker";
import {
  BLOCK_LABELS,
  cardImage,
  moveBlock,
  newBlockId,
  type Block,
  type ImageBlock,
} from "./blocks";
import { CardsEditor } from "./CardsEditor";
import { HomePreview } from "./HomePreview";

function editBlocks(change: (blocks: Block[]) => Block[]) {
  editCatalogs((catalogs) => ({
    ...catalogs,
    home: { ...catalogs.home, blocks: change(catalogs.home.blocks) },
  }));
}

/** What an image block takes from its file, or the reason the file cannot be used. */
async function readImage(src: string) {
  const measured = await window.portfolio["photos.measure"](src);
  if (!measured.ok) return measured;
  const { width, height } = measured.value;
  const alt = describeSource(useEditor.getState().catalogs, src);
  return { ok: true as const, value: { src, alt, width, height } };
}

export function HomeView({ catalogs }: { catalogs: Catalogs }) {
  const { blocks } = catalogs.home;
  const [selected, setSelected] = useState(0);
  const [type, setType] = useState<"image" | "cards" | "projects">("image");
  const [picking, setPicking] = useState<"add" | "replace" | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const block = blocks[selected];

  const editBlock = (id: string, change: (block: Block) => Block) =>
    editBlocks((items) => items.map((item) => (item.id === id ? change(item) : item)));

  function add(create: (id: string) => Block) {
    editBlocks((items) => [...items, create(newBlockId(items, type))]);
    setSelected(blocks.length);
  }

  async function pickImage(src: string) {
    const image = await readImage(src);
    if (!image.ok) return setImageError(image.error.message);
    setImageError(null);
    if (picking === "add")
      add((id) => ({ id, type: "image", ...image.value, position: "50% 50%" }));
    else if (block)
      editBlock(block.id, (item) => {
        if (item.type === "projects") return { ...item, archive: { ...item.archive, image: src } };
        return item.type === "image" ? { ...item, ...image.value } : item;
      });
    editCatalogs((current) => setPage(current, src, "home", true));
  }

  const target = (direction: -1 | 1) => {
    const next = shiftTarget(selected, blocks.length, direction);
    return selected > 0 && next ? next : null;
  };
  const move = (from: number, to: number) => {
    const moved = moveBlock(blocks, from, to);
    if (moved === blocks) return;
    editBlocks((items) => moveBlock(items, from, to));
    setSelected(to);
  };

  return (
    <EditorColumns
      sidebarWidth={340}
      sidebar={
        <Stack gap="xs" pr="xs">
          <Group gap="xs" wrap="nowrap">
            <Select
              flex={1}
              aria-label="New block type"
              data={[
                { value: "image", label: "Image block" },
                { value: "cards", label: "Cards block" },
                {
                  value: "projects",
                  label: "Projects block",
                  disabled: blocks.some((item) => item.type === "projects"),
                },
              ]}
              value={type}
              allowDeselect={false}
              onChange={(value) => value && setType(value)}
            />
            <Button
              variant="default"
              disabled={type === "projects" && blocks.some((item) => item.type === "projects")}
              onClick={() => {
                if (type === "image") setPicking("add");
                else if (type === "cards") add((id) => ({ id, type: "cards", entries: [] }));
                else
                  add((id) => ({
                    id,
                    type: "projects",
                    archive: { title: "Archive", text: "", image: "", position: "50% 50%" },
                    photography: true,
                  }));
              }}
            >
              Add
            </Button>
            <ReorderButtons
              noun="block"
              canMove={(direction) => target(direction) !== null}
              onMove={(direction) => {
                const next = target(direction);
                if (next !== null) move(selected, next);
              }}
            />
          </Group>
          {imageError && <Text c="red">{imageError}</Text>}
          <ItemList
            items={blocks.map((item) => ({
              key: item.id,
              label: blockLabel(item),
              image: blockImage(item, catalogs.photography),
              locked: item.type === "intro",
            }))}
            selected={selected}
            onSelect={setSelected}
            onMove={move}
          />
        </Stack>
      }
      preview={
        <HomePreview
          selected={block?.id}
          home={catalogs.home}
          photography={catalogs.photography}
          projects={catalogs.projects}
        />
      }
      details={
        <>
          <LibraryPicker
            opened={picking !== null}
            single
            images
            taken={[]}
            onClose={() => setPicking(null)}
            onPick={([src]) => void pickImage(src)}
          />
          {block && (
            <Stack key={block.id}>
              {block.type === "intro" && (
                <>
                  <TextInput
                    label="Title"
                    description="The page heading"
                    value={block.title}
                    onChange={(event) => {
                      const title = event.currentTarget.value;
                      editBlock(block.id, (item) => ({ ...item, title }) as Block);
                    }}
                  />
                  <TextInput
                    label="Tagline"
                    description="The line under the title"
                    value={block.tagline}
                    onChange={(event) => {
                      const tagline = event.currentTarget.value;
                      editBlock(block.id, (item) => ({ ...item, tagline }) as Block);
                    }}
                  />
                </>
              )}
              {block.type === "image" && (
                <ImageEditor
                  image={block}
                  onReplace={() => setPicking("replace")}
                  onPosition={(position) =>
                    editBlock(block.id, (item) => ({ ...item, position }) as Block)
                  }
                />
              )}
              {block.type === "projects" && (
                <>
                  <Text size="sm" c="dimmed">
                    One bookmark for each listed Main project, in the Projects list's order.
                  </Text>
                  <TextInput
                    label="Archive title"
                    value={block.archive.title}
                    onChange={(event) => {
                      const title = event.currentTarget.value;
                      editBlock(block.id, (item) =>
                        item.type === "projects"
                          ? { ...item, archive: { ...item.archive, title } }
                          : item,
                      );
                    }}
                  />
                  <TextInput
                    label="Archive text"
                    description="The small line under the title"
                    value={block.archive.text}
                    onChange={(event) => {
                      const text = event.currentTarget.value;
                      editBlock(block.id, (item) =>
                        item.type === "projects"
                          ? { ...item, archive: { ...item.archive, text } }
                          : item,
                      );
                    }}
                  />
                  <Group align="flex-end" wrap="nowrap">
                    <TextInput
                      flex={1}
                      readOnly
                      label="Archive picture"
                      value={block.archive.image}
                    />
                    <Button variant="default" onClick={() => setPicking("replace")}>
                      Replace from library
                    </Button>
                  </Group>
                  <TextInput
                    label="Position"
                    description="The point of the picture kept in view"
                    placeholder="50% 50%"
                    value={block.archive.position}
                    onChange={(event) => {
                      const position = event.currentTarget.value;
                      editBlock(block.id, (item) =>
                        item.type === "projects"
                          ? { ...item, archive: { ...item.archive, position } }
                          : item,
                      );
                    }}
                  />
                  <Checkbox
                    label="Photography bookmark"
                    description="Leaves for the Photography page"
                    checked={block.photography}
                    onChange={(event) => {
                      const photography = event.currentTarget.checked;
                      editBlock(block.id, (item) =>
                        item.type === "projects" ? { ...item, photography } : item,
                      );
                    }}
                  />
                </>
              )}
              {block.type === "cards" && (
                <CardsEditor
                  catalogs={catalogs}
                  cards={block.entries}
                  onEdit={(change) =>
                    editBlock(block.id, (item) =>
                      item.type === "cards" ? { ...item, entries: change(item.entries) } : item,
                    )
                  }
                />
              )}
              {block.type !== "intro" && (
                <Group>
                  <Button
                    color="red"
                    variant="light"
                    onClick={() => {
                      editBlocks((items) => removeItem(items, selected));
                      setSelected(selected - 1);
                    }}
                  >
                    Remove block
                  </Button>
                  <Text size="sm" c="dimmed">
                    Removing never deletes the files.
                  </Text>
                </Group>
              )}
            </Stack>
          )}
        </>
      }
    />
  );
}

function blockLabel(block: Block): string {
  if (block.type === "intro") return `${BLOCK_LABELS.intro}: ${block.title}`;
  if (block.type === "image") return `${BLOCK_LABELS.image}: ${block.alt || block.src}`;
  if (block.type === "projects") return `${BLOCK_LABELS.projects}: bookmark row`;
  const titles = block.entries.map((card) => card.title).join(", ");
  return `${BLOCK_LABELS.cards}: ${titles || "none yet"}`;
}

function blockImage(block: Block, photography: Catalogs["photography"]): string | undefined {
  if (block.type === "intro") return undefined;
  const src =
    block.type === "image"
      ? block.src
      : block.type === "projects"
        ? block.archive.image
        : block.entries[0] && cardImage(block.entries[0], photography);
  return src && siteImage(src);
}

interface ImageEditorProps {
  image: ImageBlock;
  onReplace: () => void;
  onPosition: (position: string) => void;
}

function ImageEditor({ image, onReplace, onPosition }: ImageEditorProps) {
  return (
    <>
      <Group align="flex-end" wrap="nowrap">
        <TextInput flex={1} readOnly label="Image path" value={image.src} />
        <Button variant="default" onClick={onReplace}>
          Replace from library
        </Button>
      </Group>
      <TextInput
        label="Alt text"
        description="Read aloud by screen readers; required; the same on every page that uses this file"
        value={image.alt}
        onChange={(event) => {
          const alt = event.currentTarget.value;
          editCatalogs((catalogs) => setAlt(catalogs, image.src, alt));
        }}
      />
      <TextInput
        label="Position"
        description="The point kept in view when the page crops the image"
        placeholder="50% 50%"
        value={image.position}
        onChange={(event) => onPosition(event.currentTarget.value)}
      />
    </>
  );
}
