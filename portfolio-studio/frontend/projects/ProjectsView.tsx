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
import { useEffect, useState } from "react";
import { describeSource, PLACE_PAGE, setAlt } from "../../shared/library";
import { editCatalogs, useEditor } from "../app/editor";
import { EditorColumns } from "../app/EditorColumns";
import { ItemList, ReorderButtons, moveItem, newId, removeItem } from "../app/ItemList";
import { siteImage } from "../app/portfolio";
import { RichText } from "../app/RichText";
import { LibraryPicker } from "../media/LibraryPicker";
import {
  addMedia,
  grouped,
  mediaKeys,
  moveProject,
  newProject,
  replaceSource,
  shiftProject,
  type Media,
  type Place,
  type Project,
} from "./media";

const PLACE_HEADINGS: Record<Place, string> = {
  main: "Main · Engineering page",
  archive: "Archive · Design page",
};

const PROMINENCES = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "portraitBoost", label: "Portrait boost" },
  { value: "featured", label: "Featured" },
];

interface ProjectsViewProps {
  projects: Project[];
  /** Tells the app which page Preview opens. */
  onPlace: (place: Place) => void;
}

/** One list of every project, grouped by the page that shows it, and the selected one's editor. */
export function ProjectsView({ projects, onPlace }: ProjectsViewProps) {
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState("");
  const list = grouped(projects);
  const project = list[selected];
  const change = (next: (all: Project[]) => Project[]) =>
    editCatalogs((catalogs) => ({
      ...catalogs,
      projects: { ...catalogs.projects, projects: next(grouped(catalogs.projects.projects)) },
    }));

  // Reported from the selection itself, which undo, removal and reopening change too.
  const place = project?.place;
  useEffect(() => {
    if (place) onPlace(place);
  }, [place, onPlace]);

  function move(from: number, to: number, place: Place) {
    editCatalogs((catalogs) => moveProject(catalogs, from, to, place));
    setSelected(to);
  }

  function addProject() {
    const id = newId(
      title,
      projects.map((item) => item.id),
    );
    // A new project joins the group of the selected one, at its end.
    const place = project?.place ?? "main";
    const end = list.filter((item) => item.place === "main" || place === "archive").length;
    const added = newProject(id, title.trim(), place);
    change((all) => [...all.slice(0, end), added, ...all.slice(end)]);
    setSelected(end);
    setTitle("");
  }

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
              canMove={(direction) => shiftProject(list, selected, direction) !== null}
              onMove={(direction) => {
                const next = shiftProject(list, selected, direction);
                if (next) move(selected, next.to, next.place);
              }}
            />
          </Group>
          <ItemList
            items={list.map((item, at) => ({
              key: item.id,
              label: item.title,
              image: item.cover && siteImage(item.cover),
              badges: item.visible ? [] : [{ label: "Unlisted", color: "gray" }],
              heading: list[at - 1]?.place === item.place ? undefined : PLACE_HEADINGS[item.place],
            }))}
            selected={selected}
            onSelect={setSelected}
            // A dragged row joins the group of the row it is dropped on.
            onMove={(from, to) => move(from, to, list[to].place)}
          />
        </Stack>
      }
      details={
        project && (
          <ProjectEditor
            key={project.id}
            project={project}
            onPlace={(place) => {
              const mains = list.filter((item) => item.place === "main").length;
              // The project moves to the edge of the other group nearest its old one.
              move(selected, place === "archive" ? mains - 1 : mains, place);
            }}
            onEdit={(edit) =>
              change((all) => all.map((item, at) => (at === selected ? edit(item) : item)))
            }
            onRemove={() => {
              change((all) => removeItem(all, selected));
              setSelected(Math.max(0, selected - 1));
            }}
          />
        )
      }
    />
  );
}

interface ProjectEditorProps {
  project: Project;
  onPlace: (place: Place) => void;
  onEdit: (change: (project: Project) => Project) => void;
  onRemove: () => void;
}

function ProjectEditor({ project, onPlace, onEdit, onRemove }: ProjectEditorProps) {
  const [selected, setSelected] = useState(0);
  const [importError, setImportError] = useState<string | null>(null);
  const [picking, setPicking] = useState<"add" | "replace" | null>(null);
  const edit = (values: Partial<Project>) => onEdit((current) => ({ ...current, ...values }));
  const editMedia = (change: (media: Media[]) => Media[]) =>
    onEdit((current) => ({ ...current, media: change(current.media) }));
  const editSelected = (change: (item: Media) => Media) =>
    editMedia((items) => items.map((item, at) => (at === selected ? change(item) : item)));
  const describe = (src: string) => describeSource(useEditor.getState().catalogs, src);
  const keys = mediaKeys(project.media);
  const media = project.media[selected];

  function add(sources: string[]) {
    onEdit((current) => addMedia(current, sources, describe));
    setSelected(project.media.length);
  }

  async function importFiles() {
    const result = await window.portfolio["media.import"](PLACE_PAGE[project.place], project.id);
    if (!result.ok) return setImportError(result.error.message);
    setImportError(null);
    if (result.value?.length) add(result.value.map((item) => item.src));
  }

  return (
    <Stack flex={1}>
      <Text size="sm" c="dimmed">
        Page anchor: #{project.id}
      </Text>
      <Group align="flex-end">
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Place
          </Text>
          <SegmentedControl
            data={[
              { value: "main", label: "Main" },
              { value: "archive", label: "Archive" },
            ]}
            value={project.place}
            onChange={(place) => onPlace(place as Place)}
          />
        </Stack>
        <Checkbox
          label="Unlist"
          description="Hidden from the page; the website's files stay public"
          checked={!project.visible}
          onChange={(event) => edit({ visible: !event.currentTarget.checked })}
        />
      </Group>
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
        description="The line under the heading, such as the employer"
        value={project.context}
        onChange={(event) => edit({ context: event.currentTarget.value })}
      />
      <TextInput
        label="Bookmark subtitle"
        description="A line under the title on the Home page, such as the location"
        value={project.bookmark?.text ?? ""}
        onChange={(event) =>
          edit({ bookmark: { ...project.bookmark, text: event.currentTarget.value } })
        }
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
      <Group>
        <Checkbox
          label="Expanded"
          description="Open when the page loads"
          checked={project.expanded}
          onChange={(event) => edit({ expanded: event.currentTarget.checked })}
        />
        <Checkbox
          label="Hero"
          description="A taller header with a darker shade"
          checked={project.hero}
          onChange={(event) => edit({ hero: event.currentTarget.checked })}
        />
      </Group>
      <RichText label="Body" value={project.bodyHtml} onChange={(bodyHtml) => edit({ bodyHtml })} />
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
        page={PLACE_PAGE[project.place]}
        opened={picking !== null}
        single={picking === "replace"}
        taken={picking === "add" ? project.media.map((item) => item.src) : []}
        onClose={() => setPicking(null)}
        onPick={(sources) => {
          if (picking === "replace")
            editSelected((item) => replaceSource(item, sources[0], describe(sources[0])));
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
            badges:
              item.kind === "image" && !item.alt.trim()
                ? [{ label: "No description", color: "yellow" }]
                : [],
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

interface MediaEditorProps {
  media: Media;
  onChange: (values: Partial<Media>) => void;
  onReplace: () => void;
  onRemove: () => void;
}

function MediaEditor({ media, onChange, onReplace, onRemove }: MediaEditorProps) {
  const video = media.kind === "video";
  return (
    <Stack gap="xs">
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
          description="Read aloud by screen readers; the same on every page that uses this file"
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
        onChange={(event) => onChange({ position: event.currentTarget.value || undefined })}
      />
      <Select
        label="Prominence"
        description="How much space the gallery gives the image"
        data={PROMINENCES}
        value={media.prominence ?? "normal"}
        allowDeselect={false}
        onChange={(value) => value && onChange({ prominence: value as Media["prominence"] })}
      />
      <Select
        label="Crop mode"
        data={[
          { value: "natural", label: "Natural shape" },
          { value: "square", label: "Square" },
        ]}
        value={media.cropMode ?? "natural"}
        allowDeselect={false}
        // The gallery reads the shape from displayRatio, so square sets 1 and natural clears it.
        onChange={(value) =>
          value === "square"
            ? onChange({ cropMode: "square", displayRatio: 1 })
            : onChange({ cropMode: "natural", displayRatio: null })
        }
      />
      <Group>
        <Button color="red" variant="light" onClick={onRemove}>
          Remove from project
        </Button>
      </Group>
    </Stack>
  );
}
