import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Catalogs, HomePreview } from "../api/api";
import { homePage } from "./generate";

/** The home page as a save would write it, with the text of the site stylesheets it links. */
export async function homePreview(
  folder: string,
  home: Catalogs["home"],
  photography: Catalogs["photography"],
): Promise<HomePreview> {
  const page = await readFile(path.join(folder, "index.html"), "utf8");
  // Only plain files in css/, so a link in the page cannot name a file elsewhere on the computer.
  const links = page.matchAll(/<link rel="stylesheet" href="css\/([\w.-]+\.css)(?:\?[^"]*)?">/g);
  const styles = await Promise.all(
    [...links].map(([, name]) => readFile(path.join(folder, "css", name), "utf8")),
  );
  return { html: homePage(page, home, photography), styles: styles.join("\n") };
}
