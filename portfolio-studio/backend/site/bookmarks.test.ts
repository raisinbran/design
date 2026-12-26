import path from "node:path";
import { _electron as electron } from "playwright";
import { describe, expect, it } from "vitest";

const repositoryDir = path.resolve(import.meta.dirname, "../../..");

describe("project bookmarks on the Home page", () => {
  // The row is the page's menu: a choice must open that project alone, and Back must undo it
  // instead of leaving the site.
  it("starts with nothing open, opens the chosen project and follows Back and the logo", async () => {
    const browser = await electron.launch({
      // Without chromiumSandbox, Playwright turns the sandbox off on Linux.
      chromiumSandbox: true,
      args: [
        path.join(import.meta.dirname, "fixtures/open-page.js"),
        path.join(repositoryDir, "index.html"),
      ],
    });
    try {
      const page = await browser.firstWindow();
      // Wide enough for the logo bookmark, which the test window is not by default.
      await page.setViewportSize({ width: 1200, height: 800 });
      await page.waitForFunction(() => document.querySelector(".has-bookmarks"));
      const open = () =>
        page
          .locator("#pilot-projects details[open]")
          .evaluateAll((items) => items.map((item) => item.id));
      expect(await open()).toEqual([]);
      // The load bloom hides the titles for a moment; they must all come back.
      // The default one second is shorter than the bloom.
      await expect
        .poll(
          () =>
            page
              .locator(".bookmarks")
              .first()
              .evaluate((row) =>
                [...row.querySelectorAll(".bookmark-text, .bookmark-text span")].every(
                  (title) => getComputedStyle(title).color === "rgb(255, 255, 255)",
                ),
              ),
          { timeout: 10_000 },
        )
        .toBe(true);
      const second = page.locator(".bookmarks a.bookmark").nth(1);
      const id = (await second.getAttribute("href"))!.split("#")[1];

      await second.click();
      await expect.poll(open).toEqual([id]);
      expect(page.url()).toContain(`index.html#${id}`);
      expect(await second.getAttribute("aria-current")).toBe("true");

      // A link within the page is not a choice of project.
      await page.evaluate(() => (location.hash = "main"));
      await expect.poll(open).toEqual([id]);
      await page.evaluate(() => history.back());

      await page.evaluate(() => history.back());
      await expect.poll(open).toEqual([]);

      await second.click();
      await page.locator(".bookmarks .bookmark--logo").first().click();
      await expect.poll(open).toEqual([]);
      expect(page.url()).not.toContain("#");
    } finally {
      await browser.close();
    }
  }, 60_000);
});
