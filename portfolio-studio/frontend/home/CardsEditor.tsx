import {
  Button,
  Checkbox,
  Group,
  SegmentedControl,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useState } from "react";
import type { Catalogs } from "../../backend/api/api";
import { setPage } from "../../shared/library";
import { editCatalogs } from "../app/editor";
import { ItemList, ReorderButtons, moveItem, removeItem, shiftTarget } from "../app/ItemList";
import { siteImage } from "../app/portfolio";
import { LibraryPicker } from "../media/LibraryPicker";
import { mediaKeys } from "../projects/media";
import { cardImage, linkChoices, newCard, type Card } from "./blocks";

interface CardsEditorProps {
  catalogs: Catalogs;
  cards: Card[];
  onEdit: (change: (cards: Card[]) => Card[]) => void;
}

export function CardsEditor({ catalogs, cards, onEdit }: CardsEditorProps) {
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState("");
  const card = cards[selected];
  const move = (from: number, to: number) => {
    onEdit((items) => moveItem(items, from, to));
    setSelected(to);
  };

  return (
    <Stack>
      <Title order={5}>Cards</Title>
      <Group gap="xs" wrap="nowrap">
        <TextInput
          flex={1}
          placeholder="New card title"
          aria-label="New card title"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
        />
        <Button
          variant="default"
          disabled={!title.trim()}
          onClick={() => {
            onEdit((items) => [...items, newCard(items, title.trim())]);
            setSelected(cards.length);
            setTitle("");
          }}
        >
          Add
        </Button>
        <ReorderButtons
          noun="card"
          canMove={(direction) => shiftTarget(selected, cards.length, direction) !== null}
          onMove={(direction) => {
            const next = shiftTarget(selected, cards.length, direction);
            if (next !== null) move(selected, next);
          }}
        />
      </Group>
      <ItemList
        items={cards.map((item) => {
          const image = cardImage(item, catalogs.photography);
          return { key: item.id, label: item.title, image: image && siteImage(image) };
        })}
        selected={selected}
        onSelect={setSelected}
        onMove={move}
      />
      {card && (
        <CardEditor
          key={card.id}
          card={card}
          links={linkChoices(catalogs, card.href)}
          onEdit={(change) =>
            onEdit((items) => items.map((item) => (item.id === card.id ? change(item) : item)))
          }
          onRemove={() => {
            onEdit((items) => removeItem(items, selected));
            setSelected(Math.max(0, selected - 1));
          }}
        />
      )}
    </Stack>
  );
}

interface CardEditorProps {
  card: Card;
  links: ReturnType<typeof linkChoices>;
  onEdit: (change: (card: Card) => Card) => void;
  onRemove: () => void;
}

function CardEditor({ card, links, onEdit, onRemove }: CardEditorProps) {
  const { preview } = card;
  const edit = (values: Partial<Card>) => onEdit((current) => ({ ...current, ...values }));
  return (
    <Stack gap="xs">
      <TextInput
        label="Title"
        value={card.title}
        onChange={(event) => edit({ title: event.currentTarget.value })}
      />
      <TextInput
        label="Context"
        description="The line under the title"
        value={card.description}
        onChange={(event) => edit({ description: event.currentTarget.value })}
      />
      <Select
        label="Opens"
        description="A page of the site, or one project on it"
        data={links}
        searchable
        allowDeselect={false}
        value={card.href}
        onChange={(href) => href && edit({ href })}
      />
      <SegmentedControl
        aria-label="Card images"
        data={[
          { value: "fixed", label: "Chosen images" },
          { value: "photography", label: "Photography page" },
        ]}
        value={preview.type}
        onChange={(type) =>
          edit({
            preview:
              type === "photography"
                ? { type, crossfade: preview.crossfade }
                : { type: "fixed", images: [], position: "50% 50%", crossfade: preview.crossfade },
          })
        }
      />
      <Checkbox
        label="Cross-fade"
        description="Fades through the images on the site; the live preview shows the first"
        checked={preview.crossfade}
        onChange={(event) =>
          edit({ preview: { ...preview, crossfade: event.currentTarget.checked } })
        }
      />
      {preview.type === "fixed" && (
        <CardImages preview={preview} onChange={(next) => edit({ preview: next })} />
      )}
      <Group>
        <Button color="red" variant="light" onClick={onRemove}>
          Remove card
        </Button>
      </Group>
    </Stack>
  );
}

type FixedPreview = Extract<Card["preview"], { type: "fixed" }>;

interface CardImagesProps {
  preview: FixedPreview;
  onChange: (preview: FixedPreview) => void;
}

function CardImages({ preview, onChange }: CardImagesProps) {
  const [selected, setSelected] = useState(0);
  const [picking, setPicking] = useState(false);
  const { images } = preview;
  const keys = mediaKeys(images.map((src) => ({ src })));
  const setImages = (next: string[]) => onChange({ ...preview, images: next });
  return (
    <>
      <Group justify="space-between">
        <Title order={5}>Images</Title>
        <Button variant="default" onClick={() => setPicking(true)}>
          Add from library
        </Button>
      </Group>
      <LibraryPicker
        images
        opened={picking}
        taken={images}
        onClose={() => setPicking(false)}
        onPick={(sources) => {
          setImages([...images, ...sources]);
          setSelected(images.length);
          editCatalogs((catalogs) =>
            sources.reduce((current, src) => setPage(current, src, "home", true), catalogs),
          );
        }}
      />
      {images.length === 0 && (
        <Text size="sm" c="red">
          Add at least one image before saving.
        </Text>
      )}
      <ItemList
        items={images.map((src, at) => ({
          key: keys[at],
          label: src.slice(src.lastIndexOf("/") + 1),
          image: siteImage(src),
        }))}
        selected={selected}
        onSelect={setSelected}
        onMove={(from, to) => {
          setImages(moveItem(images, from, to));
          setSelected(to);
        }}
      />
      <Group>
        <Button
          color="red"
          variant="light"
          disabled={!images[selected]}
          onClick={() => {
            setImages(removeItem(images, selected));
            setSelected(Math.max(0, selected - 1));
          }}
        >
          Remove from card
        </Button>
      </Group>
      <TextInput
        label="Position"
        description="The point kept in view when the card crops its images"
        placeholder="50% 50%"
        value={preview.position}
        onChange={(event) => onChange({ ...preview, position: event.currentTarget.value })}
      />
    </>
  );
}
