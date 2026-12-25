import { Checkbox, Group } from "@mantine/core";
import type { Catalogs } from "../../backend/api/api";
import { isVideo } from "../../shared/library";
import { editCatalogs } from "../app/editor";
import { RichText } from "../app/RichText";
import { editPlace } from "../projects/media";
import { ExpandedCheckbox, ProjectsView, type ProjectPage } from "../projects/ProjectsView";

type Project = Catalogs["projects"]["projects"][number];
type Media = Project["media"][number];

export const ENGINEERING: ProjectPage<Project, Media> = {
  page: "engineering",
  videos: true,
  coverFromFirstImage: true,
  contextHint: "The line under the heading, such as the employer",
  altHint: "Read aloud by screen readers; the same on every page that uses this file",
  emptyPosition: undefined,
  newProject: (id, title) => ({
    id,
    place: "main",
    visible: true,
    title,
    heading: "",
    context: "",
    bodyHtml: "",
    cover: "",
    coverPosition: "50% 50%",
    media: [],
    expanded: false,
    hero: false,
  }),
  newMedia: (_project, src, alt) => ({
    kind: isVideo(src) ? "video" : "image",
    src,
    alt,
    caption: "",
    credit: "",
  }),
  badges: (project) => (project.visible ? [] : [{ label: "Unlisted", color: "gray" }]),
  projectFields: (project, edit) => (
    <>
      <Group>
        <Checkbox
          label="Visible"
          checked={project.visible}
          onChange={(event) => edit({ visible: event.currentTarget.checked })}
        />
        <ExpandedCheckbox checked={project.expanded} onChange={(expanded) => edit({ expanded })} />
        <Checkbox
          label="Hero"
          description="A taller header with a darker shade"
          checked={project.hero}
          onChange={(event) => edit({ hero: event.currentTarget.checked })}
        />
      </Group>
      <RichText label="Body" value={project.bodyHtml} onChange={(bodyHtml) => edit({ bodyHtml })} />
    </>
  ),
};

export function EngineeringView({ catalog }: { catalog: Catalogs["projects"] }) {
  return (
    <ProjectsView
      page={ENGINEERING}
      projects={catalog.projects.filter((project) => project.place === "main")}
      takenIds={catalog.projects.map((project) => project.id)}
      onEdit={(change) =>
        editCatalogs((catalogs) => ({
          ...catalogs,
          projects: {
            ...catalogs.projects,
            projects: editPlace(catalogs.projects.projects, "main", change),
          },
        }))
      }
    />
  );
}
