import {
  Button,
  Checkbox,
  Group,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useState, type ReactNode } from "react";
import type { MediaSection } from "../../backend/api/api";
import { describeSource, setAlt } from "../../shared/library";
import { editCatalogs, useEditor } from "../app/editor";
import { EditorColumns } from "../app/EditorColumns";
import {
  ItemList,
  ReorderButtons,
  moveItem,
  newId,
  removeItem,
  shiftTarget,
  type Item,
} from "../app/ItemList";
import { siteImage } from "../app/portfolio";
import { LibraryPicker } from "../media/LibraryPicker";
import {
  addMedia,
  mediaKeys,
  replaceSource,
  type MediaBase,
  type MediaRules,
  type ProjectBase,
} from "./media";

/** What one page adds to the shared project editor. */
export interface ProjectPage<P, M> extends MediaRules<P, M> {
  page: MediaSection;
  contextHint: string;
  altHint: string;
  newProject: (id: string, title: string) => P;
  badges?: (project: P) => Item["badges"];
  /** The page's own project fields, shown between the cover and the media. */
  projectFields: (project: P, edit: (values: Partial<P>) => void) => ReactNode;
  /** The page's own media fields, shown after the shared ones. */
  mediaFields?: (media: M, edit: (values: Partial<M>) => void) => ReactNode;
  /** The stored position of a media item whose Position box is empty. */
  emptyPosition: "" | undefined;
}

interface ProjectsViewProps<P, M> {
  page: ProjectPage<P, M>;
  projects: P[];
  /** Every project's id, including the other page's, because ids are unique across both. */
  takenIds: string[];
  onEdit: (change: (projects: P[]) => P[]) => void;
}

/** The project list and editor that Engineering and Design share. */
export function ProjectsView<M extends MediaBase, P extends ProjectBase<M>>({
  page,
  projects,
  takenIds,
  onEdit,
}: ProjectsViewProps<P, M>) {
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState("");
  const project = projects[selected];

  function addProject() {
    const id = newId(title, takenIds);
    onEdit((items) => [...items, page.newProject(id, title.trim())]);
    setSelected(projects.length);
    setTitle("");
  }

  const move = (from: number, to: number) => {
    onEdit((items) => moveItem(items, from, to));
    setSelected(to);
  };

  return (
    <EditorColumns
      sidebarWidth={340}
      sidebar={
        <Stack gap="xs" pr="xs">
          <Group gap="xs" wrap="nowrap">
            <TextInput
              flex={1}
              placeholder="New project title"
              value={title}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
            <Button variant="default" disabled={!title.trim()} onClick={addProject}>
              Add
            </Button>
            <ReorderButtons
              noun="project"
              canMove={(direction) => shiftTarget(selected, projects.length, direction) !== null}
              onMove={(direction) => {
                const next = shiftTarget(selected, projects.length, direction);
                if (next !== null) move(selected, next);
              }}
            />
          </Group>
          <ItemList
            items={projects.map((item) => ({
              key: item.id,
              label: item.title,
              image: item.cover && siteImage(item.cover),
              badges: page.badges?.(item),
            }))}
            selected={selected}
            onSelect={setSelected}
            onMove={move}
          />
        </Stack>
      }
      details={
        project && (
          <ProjectEditor
            key={project.id}
            page={page}
            project={project}
            onEdit={(change) =>
              onEdit((items) => items.map((item, at) => (at === selected ? change(item) : item)))
            }
            onRemove={() => {
              onEdit((items) => removeItem(items, selected));
              setSelected(Math.max(0, selected - 1));
            }}
          />
        )
      }
    />
  );
}

interface ProjectEditorProps<P, M> {
  page: ProjectPage<P, M>;
  project: P;
  onEdit: (change: (project: P) => P) => void;
  onRemove: () => void;
}

function ProjectEditor<M extends MediaBase, P extends ProjectBase<M>>({
  page,
  project,
  onEdit,
  onRemove,
}: ProjectEditorProps<P, M>) {
  const [selected, setSelected] = useState(0);
  const [importError, setImportError] = useState<string | null>(null);
  const [picking, setPicking] = useState<"add" | "replace" | null>(null);
  const edit = (values: Partial<P> | Partial<ProjectBase<M>>) =>
    onEdit((current) => ({ ...current, ...values }));
  const editMedia = (change: (media: M[]) => M[]) =>
    onEdit((current) => ({ ...current, media: change(current.media) }));
  const editSelected = (change: (item: M) => M) =>
    editMedia((items) => items.map((item, at) => (at === selected ? change(item) : item)));
  const describe = (src: string) => describeSource(useEditor.getState().catalogs, src);
  const keys = mediaKeys(project.media);
  const media = project.media[selected];

  function add(sources: string[]) {
    onEdit((current) => addMedia(page, current, sources, describe));
    setSelected(project.media.length);
  }

  async function importFiles() {
    const result = await window.portfolio["media.import"](page.page, project.id);
    if (!result.ok) return setImportError(result.error.message);
    setImportError(null);
    if (result.value?.length) add(result.value.map((item) => item.src));
  }

  return (
    <Stack flex={1}>
      <Text size="sm" c="dimmed">
        Page anchor: #{project.id}
      </Text>
      <TextInput
        label="Title"
        value={project.title}
        onChange={(event) => edit({ title: event.currentTarget.value })}
      />
      <TextInput
        label="Heading"
        value={project.heading}
        onChange={(event) => edit({ heading: event.currentTarget.value })}
      />
      <TextInput
        label="Context"
        description={page.contextHint}
        value={project.context}
        onChange={(event) => edit({ context: event.currentTarget.value })}
      />
      <TextInput
        label="Cover path"
        placeholder="images/Folder/cover.jpg"
        value={project.cover}
        onChange={(event) => edit({ cover: event.currentTarget.value })}
      />
      <TextInput
        label="Cover position"
        placeholder="50% 50%"
        value={project.coverPosition}
        onChange={(event) => edit({ coverPosition: event.currentTarget.value })}
      />
      {page.projectFields(project, edit)}
      <Group justify="space-between">
        <Title order={5}>Media</Title>
        <Group gap="xs">
          <Button variant="default" onClick={() => setPicking("add")}>
            Add from library
          </Button>
          <Button variant="default" onClick={() => void importFiles()}>
            Import files
          </Button>
        </Group>
      </Group>
      <LibraryPicker
        page={page.page}
        images={!page.videos}
        opened={picking !== null}
        single={picking === "replace"}
        taken={picking === "add" ? project.media.map((item) => item.src) : []}
        onClose={() => setPicking(null)}
        onPick={(sources) => {
          if (picking === "replace")
            editSelected((item) => replaceSource(page, item, sources[0], describe(sources[0])));
          else add(sources);
        }}
      />
      {importError && <Text c="red">{importError}</Text>}
      <ItemList
        items={project.media.map((item, at) => {
          const image = item.kind === "video" ? item.poster : item.src;
          return {
            key: keys[at],
            label: item.caption || item.src || "New media item",
            image: image && siteImage(image),
          };
        })}
        selected={selected}
        onSelect={setSelected}
        onMove={(from, to) => {
          editMedia((items) => moveItem(items, from, to));
          setSelected(to);
        }}
      />
      {media && (
        <MediaEditor
          page={page}
          media={media}
          onReplace={() => setPicking("replace")}
          onChange={(values) => editSelected((item) => ({ ...item, ...values }))}
          onRemove={() => {
            editMedia((items) => removeItem(items, selected));
            setSelected(Math.max(0, selected - 1));
          }}
        />
      )}
      <Group>
        <Button color="red" variant="light" onClick={onRemove}>
          Remove project
        </Button>
        <Text size="sm" c="dimmed">
          Removing never deletes the files.
        </Text>
      </Group>
    </Stack>
  );
}

interface MediaEditorProps<P, M> {
  page: ProjectPage<P, M>;
  media: M;
  onChange: (values: Partial<M> | Partial<MediaBase>) => void;
  onReplace: () => void;
  onRemove: () => void;
}

function MediaEditor<M extends MediaBase, P>({
  page,
  media,
  onChange,
  onReplace,
  onRemove,
}: MediaEditorProps<P, M>) {
  const video = media.kind === "video";
  return (
    <Stack gap="xs">
      {page.videos && (
        <SegmentedControl
          data={[
            { value: "image", label: "Image" },
            { value: "video", label: "Video" },
          ]}
          value={media.kind}
          // Images have no poster.
          onChange={(kind) =>
            onChange(kind === "image" ? { kind: "image", poster: undefined } : { kind: "video" })
          }
        />
      )}
      <Group align="flex-end" wrap="nowrap">
        <TextInput
          flex={1}
          readOnly
          label={video ? "Video path" : "Image path"}
          value={media.src}
        />
        <Button variant="default" onClick={onReplace}>
          Replace from library
        </Button>
      </Group>
      {video ? (
        <TextInput
          label="Poster path"
          description="The image shown before the video plays"
          value={media.poster ?? ""}
          onChange={(event) => onChange({ poster: event.currentTarget.value || undefined })}
        />
      ) : (
        <TextInput
          label="Alt text"
          description={page.altHint}
          value={media.alt}
          onChange={(event) =>
            editCatalogs((catalogs) => setAlt(catalogs, media.src, event.currentTarget.value))
          }
        />
      )}
      <TextInput
        label="Caption"
        value={media.caption}
        onChange={(event) => onChange({ caption: event.currentTarget.value })}
      />
      <TextInput
        label="Credit"
        value={media.credit}
        onChange={(event) => onChange({ credit: event.currentTarget.value })}
      />
      <TextInput
        label="Position"
        description="The point kept in view when the gallery crops the media item"
        placeholder="50% 50%"
        value={media.position ?? ""}
        onChange={(event) =>
          onChange({ position: event.currentTarget.value || page.emptyPosition })
        }
      />
      {page.mediaFields?.(media, onChange)}
      <Group>
        <Button color="red" variant="light" onClick={onRemove}>
          Remove from project
        </Button>
      </Group>
    </Stack>
  );
}

/** Opens the project when the page loads; each page places it among its own checkboxes. */
export function ExpandedCheckbox(props: { checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <Checkbox
      label="Expanded"
      description="Open when the page loads"
      checked={props.checked}
      onChange={(event) => props.onChange(event.currentTarget.checked)}
    />
  );
}
