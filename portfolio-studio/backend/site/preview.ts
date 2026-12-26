import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import type { Catalogs, HomePreview } from "../api/api";
import { siteImageRoot } from "../storage/publication-paths";
import { homePage } from "./generate";

/** The home page as a save would write it, with the text of the site stylesheets it links. */
export async function homePreview(
  folder: string,
  home: Catalogs["home"],
  photography: Catalogs["photography"],
  projects: Catalogs["projects"],
): Promise<HomePreview> {
  const page = await readFile(path.join(folder, "index.html"), "utf8");
  const links = page.matchAll(/<link rel="stylesheet" href="css\/([\w.-]+\.css)(?:\?[^"]*)?">/g);
  const styles = await Promise.all([...links].map(([, name]) => readStylesheet(folder, name)));
  return { html: homePage(page, home, photography, projects), styles: styles.join("\n") };
}

/** Reads a file in css/, and throws when it is, or lies behind, a link that leaves that folder. */
async function readStylesheet(folder: string, name: string): Promise<string> {
  const root = await siteImageRoot(folder, ["css"]);
  const file = root && (await realpath(path.join(root, name)));
  if (!root || !file || !file.startsWith(root + path.sep) || !(await stat(file)).isFile())
    throw new Error(`css/${name} is not a file in the website folder`);
  return readFile(file, "utf8");
}
