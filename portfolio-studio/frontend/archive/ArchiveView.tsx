import { Select } from "@mantine/core";
import type { Catalogs } from "../../backend/api/api";
import { editCatalogs } from "../app/editor";
import { ExpandedCheckbox, ProjectsView, type ProjectPage } from "../projects/ProjectsView";

type Collection = Catalogs["archive"]["collections"][number];
type Image = Collection["media"][number];

const PROMINENCES = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "portraitBoost", label: "Portrait boost" },
  { value: "featured", label: "Featured" },
];

// Image ids never reach the page; they only need to be unique, such as "collapseArt-media-08".
function newImageId(collection: Collection): string {
  const taken = collection.media.map((image) => image.id);
  let id = "";
  for (let n = collection.media.length + 1; !id || taken.includes(id); n++)
    id = `${collection.id}-media-${String(n).padStart(2, "0")}`;
  return id;
}

export const DESIGN: ProjectPage<Collection, Image> = {
  page: "archive",
  videos: false,
  coverFromFirstImage: false,
  contextHint: "The line under the heading",
  altHint: "Read aloud by screen readers; required; the same on every page that uses this file",
  emptyPosition: "",
  newProject: (id, title) => ({
    id,
    title,
    heading: title,
    context: "",
    cover: "",
    coverPosition: "50% 50%",
    coverSize: "cover",
    headerMinHeight: "8em",
    expanded: false,
    media: [],
  }),
  newMedia: (collection, src, alt) => ({
    id: newImageId(collection),
    src,
    alt,
    caption: "",
    credit: "",
    cropMode: "natural",
    displayRatio: null,
    position: "50% 50%",
    prominence: "normal",
  }),
  projectFields: (collection, edit) => (
    <ExpandedCheckbox checked={collection.expanded} onChange={(expanded) => edit({ expanded })} />
  ),
  mediaFields: (image, edit) => (
    <>
      <Select
        label="Prominence"
        description="How much space the gallery gives the image"
        data={PROMINENCES}
        value={image.prominence}
        allowDeselect={false}
        onChange={(value) => value && edit({ prominence: value as Image["prominence"] })}
      />
      <Select
        label="Crop mode"
        data={[
          { value: "natural", label: "Natural shape" },
          { value: "square", label: "Square" },
        ]}
        value={image.cropMode}
        allowDeselect={false}
        // The gallery reads the shape from displayRatio, so square sets 1 and natural clears it.
        onChange={(value) =>
          value === "square"
            ? edit({ cropMode: "square", displayRatio: 1 })
            : edit({ cropMode: "natural", displayRatio: null })
        }
      />
    </>
  ),
};

export function ArchiveView({ catalog }: { catalog: Catalogs["archive"] }) {
  return (
    <ProjectsView
      page={DESIGN}
      projects={catalog.collections}
      onEdit={(change) =>
        editCatalogs((catalogs) => ({
          ...catalogs,
          archive: { ...catalogs.archive, collections: change(catalogs.archive.collections) },
        }))
      }
    />
  );
}
