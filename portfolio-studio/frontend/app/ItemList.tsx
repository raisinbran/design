import { DragDropProvider } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { ActionIcon, Badge, Group, Stack, Text, Tooltip } from "@mantine/core";
import { Fragment } from "react";

export interface Item {
  /** Unique within the list; also the drag id. */
  key: string;
  label: string;
  image?: string;
  badges?: { label: string; color: string }[];
  /** A locked item cannot be dragged. */
  locked?: boolean;
  /** Shown above the row, where a group of rows starts. */
  heading?: string;
}

interface ItemListProps {
  items: Item[];
  selected: number;
  /** False while the list is filtered, because drag positions would not be positions in the whole list. */
  reorderable?: boolean;
  onSelect: (index: number) => void;
  onMove: (from: number, to: number) => void;
}

export function ItemList({ items, selected, reorderable = true, onSelect, onMove }: ItemListProps) {
  return (
    <DragDropProvider
      onDragEnd={(event) => {
        const { source } = event.operation;
        if (event.canceled || !isSortable(source) || source.initialIndex === source.index) return;
        onMove(source.initialIndex, source.index);
      }}
    >
      <Stack gap={0}>
        {items.map((item, index) => (
          <Fragment key={item.key}>
            {item.heading && (
              <Text size="xs" fw={700} c="dimmed" tt="uppercase" mt="xs">
                {item.heading}
              </Text>
            )}
            <Row
              item={item}
              index={index}
              draggable={reorderable && !item.locked}
              selected={index === selected}
              onSelect={() => onSelect(index)}
            />
          </Fragment>
        ))}
      </Stack>
    </DragDropProvider>
  );
}

interface RowProps {
  item: Item;
  index: number;
  draggable: boolean;
  selected: boolean;
  onSelect: () => void;
}

function Row({ item, index, draggable, selected, onSelect }: RowProps) {
  const { ref } = useSortable({ id: item.key, index, disabled: !draggable });
  return (
    <Group
      ref={ref}
      wrap="nowrap"
      p={4}
      bg={selected ? "var(--mantine-color-default-hover)" : undefined}
      style={{ cursor: draggable ? "grab" : "pointer" }}
      onClick={onSelect}
    >
      {item.image ? (
        <img
          src={item.image}
          alt=""
          width={72}
          height={48}
          draggable={false}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <div style={{ width: 72, height: 48 }} />
      )}
      <Text size="sm" lineClamp={1} flex={1}>
        {item.label}
      </Text>
      {item.badges?.map((badge) => (
        <Badge key={badge.label} color={badge.color}>
          {badge.label}
        </Badge>
      ))}
    </Group>
  );
}

interface ReorderButtonsProps {
  /** What is being moved, in the singular, such as "project" or "photo". */
  noun: string;
  canMove: (direction: -1 | 1) => boolean;
  onMove: (direction: -1 | 1) => void;
}

/** The up and down buttons that move the selected row; the keyboard and pointer-free way to reorder. */
export function ReorderButtons({ noun, canMove, onMove }: ReorderButtonsProps) {
  const button = (direction: -1 | 1) => {
    const word = direction < 0 ? "up" : "down";
    return (
      <Tooltip
        label={`Move ${noun} ${word}`}
        openDelay={0}
        closeDelay={0}
        transitionProps={{ duration: 0 }}
      >
        <ActionIcon
          size="lg"
          variant="default"
          aria-label={`Move selected ${noun} ${word}`}
          disabled={!canMove(direction)}
          onClick={() => onMove(direction)}
        >
          {direction < 0 ? "▲" : "▼"}
        </ActionIcon>
      </Tooltip>
    );
  };
  return (
    <>
      {button(-1)}
      {button(1)}
    </>
  );
}

/** The index a selected row moves to, or null when that would leave the list. */
export function shiftTarget(selected: number, count: number, direction: -1 | 1): number | null {
  const next = selected + direction;
  return selected < 0 || next < 0 || next >= count ? null : next;
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function removeItem<T>(items: T[], index: number): T[] {
  return items.filter((_, at) => at !== index);
}

/** Turns "Clip-It 2" into "collapseClipIt2", the form of the existing ids, adding "-2", "-3" when taken. */
export function newId(title: string, taken: string[]): string {
  const words = title.match(/[A-Za-z0-9]+/g) ?? [];
  const base = "collapse" + words.map((word) => word[0].toUpperCase() + word.slice(1)).join("");
  return uniqueId(base, taken);
}

/** Returns `base`, with "-2", "-3" added when it is taken. */
export function uniqueId(base: string, taken: string[]): string {
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}
