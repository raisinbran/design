import { Select } from "@mantine/core";
import type { Catalogs } from "../../backend/api/api";
import { editCatalogs } from "../app/editor";
import { editPlace } from "../projects/media";
import { ExpandedCheckbox, ProjectsView, type ProjectPage } from "../projects/ProjectsView";

type Project = Catalogs["projects"]["projects"][number];
type Image = Project["media"][number];

const PROMINENCES = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "portraitBoost", label: "Portrait boost" },
  { value: "featured", label: "Featured" },
];

// Image ids never reach the page; they only need to be unique, such as "collapseArt-media-08".
function newImageId(project: Project): string {
  const taken = project.media.map((image) => image.id);
  let id = "";
  for (let n = project.media.length + 1; !id || taken.includes(id); n++)
    id = `${project.id}-media-${String(n).padStart(2, "0")}`;
  return id;
}

export const DESIGN: ProjectPage<Project, Image> = {
  page: "archive",
  videos: false,
  coverFromFirstImage: false,
  contextHint: "The line under the heading",
  altHint: "Read aloud by screen readers; required; the same on every page that uses this file",
  emptyPosition: "",
  newProject: (id, title) => ({
    id,
    place: "archive",
    visible: true,
    title,
    heading: title,
    context: "",
    bodyHtml: "",
    cover: "",
    coverPosition: "50% 50%",
    coverSize: "cover",
    headerMinHeight: "8em",
    media: [],
    expanded: false,
    hero: false,
  }),
  newMedia: (project, src, alt) => ({
    id: newImageId(project),
    kind: "image",
    src,
    alt,
    caption: "",
    credit: "",
    cropMode: "natural",
    displayRatio: null,
    position: "50% 50%",
    prominence: "normal",
  }),
  badges: (project) => (project.visible ? [] : [{ label: "Unlisted", color: "gray" }]),
  projectFields: (project, edit) => (
    <ExpandedCheckbox checked={project.expanded} onChange={(expanded) => edit({ expanded })} />
  ),
  mediaFields: (image, edit) => (
    <>
      <Select
        label="Prominence"
        description="How much space the gallery gives the image"
        data={PROMINENCES}
        value={image.prominence ?? "normal"}
        allowDeselect={false}
        onChange={(value) => value && edit({ prominence: value as Image["prominence"] })}
      />
      <Select
        label="Crop mode"
        data={[
          { value: "natural", label: "Natural shape" },
          { value: "square", label: "Square" },
        ]}
        value={image.cropMode ?? "natural"}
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

export function ArchiveView({ catalog }: { catalog: Catalogs["projects"] }) {
  return (
    <ProjectsView
      page={DESIGN}
      projects={catalog.projects.filter((project) => project.place === "archive")}
      takenIds={catalog.projects.map((project) => project.id)}
      onEdit={(change) =>
        editCatalogs((catalogs) => ({
          ...catalogs,
          projects: {
            ...catalogs.projects,
            projects: editPlace(catalogs.projects.projects, "archive", change),
          },
        }))
      }
    />
  );
}
