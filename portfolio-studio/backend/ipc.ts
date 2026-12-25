import type { PortfolioApi } from "./api/api";

/** Every API method. The preload exposes exactly these names on `window.portfolio`. */
export const METHODS = [
  "portfolio.load",
  "portfolio.choose",
  "catalogs.save",
  "media.import",
  "photos.import",
  "photos.openSaved",
  "photos.relink",
  "photos.proxy",
  "photos.original",
  "photos.autoLevel",
  "photos.render",
  "photos.cancel",
  "photos.add",
  "photos.appearance",
  "photos.measure",
  "photos.rename",
  "photos.delete",
  "photos.drafts",
  "photos.saveDraft",
  "photos.discardDraft",
  "site.open",
  "home.preview",
  "settings.get",
  "settings.set",
  "app.info",
] as const;

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
// Fails to compile when METHODS and PortfolioApi name different methods.
true satisfies Same<(typeof METHODS)[number], keyof PortfolioApi>;
