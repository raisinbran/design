import path from "node:path";
import { _electron as electron } from "playwright";
import { describe, expect, it } from "vitest";

const repositoryDir = path.resolve(import.meta.dirname, "../../..");

describe("project videos on the Engineering page", () => {
  // The videos are the heaviest files on the site, so a visitor must not download those of a project
  // they never open, and must be able to stop one that moves beside the text.
  it("loads and plays only the open project's videos, and keeps a paused one paused", async () => {
    const browser = await electron.launch({
      // Without chromiumSandbox, Playwright turns the sandbox off on Linux.
      chromiumSandbox: true,
      args: [
        path.join(import.meta.dirname, "fixtures/open-page.cjs"),
        path.join(repositoryDir, "engineeringdesign.html"),
      ],
    });
    try {
      const page = await browser.firstWindow();
      await page.waitForFunction(() => document.querySelector(".media-toggle"));
      const { first, other } = await page.evaluate(() => ({
        first: document.querySelector("details.project[open]:has(video)")!.id,
        other: document.querySelector("details.project:not([open]):has(video)")!.id,
      }));
      const videos = (id: string) =>
        page.locator(`#${id} video`).evaluateAll((items) =>
          (items as HTMLVideoElement[]).map(({ paused, readyState }) => ({
            playing: !paused,
            loaded: readyState > 0,
          })),
        );
      const playing = (id: string) =>
        expect
          .poll(async () => (await videos(id)).map((video) => video.playing && video.loaded), {
            timeout: 15_000,
          })
          .toSatisfy((states: boolean[]) => states.every(Boolean));

      await playing(first);
      if (process.platform === "linux")
        for (const width of [1440, 500]) {
          await browser.evaluate(
            ({ BrowserWindow }, w) => BrowserWindow.getAllWindows()[0].setContentSize(w, 1000),
            width,
          );
          await page.locator(`#${first} .project-gallery`).scrollIntoViewIfNeeded();
          await page.waitForTimeout(1500);
          const shot = await page
            .locator(`#${first} .project-gallery`)
            .screenshot({ type: "jpeg", quality: 60 });
          console.log(`SHOT:${width}:${shot.toString("base64")}:END`);
        }
      for (const video of await videos(other))
        expect(video).toEqual({ playing: false, loaded: false });

      const toggle = page.locator(`#${first} .media-toggle`).first();
      expect(await toggle.getAttribute("aria-label")).toMatch(/^Pause video/);
      await toggle.click();
      await expect.poll(() => toggle.getAttribute("aria-label")).toMatch(/^Play video/);
      expect((await videos(first))[0].playing).toBe(false);

      await page.locator(`#${other} > summary`).click();
      await playing(other);
      expect((await videos(first)).some((video) => video.playing)).toBe(false);

      await page.locator(`#${first} > summary`).click();
      await expect
        .poll(async () => (await videos(first)).slice(1).every((video) => video.playing))
        .toBe(true);
      expect((await videos(first))[0].playing).toBe(false);
    } finally {
      await browser.close();
    }
  }, 60_000);
});
