/* R77 shared passive media policy.
   Suppresses casual image/video context menus and dragging, not direct downloads.
   Avoids altering gallery layout, intentional crops, native keyboard navigation or playback. */
(() => {
  "use strict";
  const contentMedia = target => {
    if (!(target instanceof Element)) return null;
    const node = target.closest("img, video");
    return node && (node.tagName === "VIDEO" || node.closest("main, .photo-gallery, .project-accordion, .engineering-projects, .field-image"))
      ? node : null;
  };
  document.addEventListener("contextmenu", event => {
    if (contentMedia(event.target)) event.preventDefault();
  }, true);
  document.addEventListener("dragstart", event => {
    if (contentMedia(event.target)) event.preventDefault();
  }, true);

  const configure = video => {
    video.setAttribute("controlsList", "nodownload noremoteplayback");
    video.setAttribute("disablePictureInPicture", "");
    video.setAttribute("disableRemotePlayback", "");
    video.setAttribute("draggable", "false");
  };
  const refresh = () => document.querySelectorAll("video").forEach(configure);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, {once:true});
  } else refresh();
  // Project sections can create video nodes dynamically.
  const startObserver = () => {
    if (!document.body) return;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches("video")) configure(node);
          node.querySelectorAll("video").forEach(configure);
        }
      }
    });
    observer.observe(document.body,{childList:true,subtree:true});
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",startObserver,{once:true});
  } else startObserver();
})();

/* Visitor analytics (PostHog). Runs only on the published site, so local previews are not counted.
   The token is PostHog's public one, made to be visible in page code. */
(() => {
  "use strict";
  if (location.hostname !== "raisinbran.github.io") return;
  // European law generally requires consent for tracking cookies and this site shows no banners, so visitors
  // there are counted without cookies. PostHog's project setting "Cookieless tracking" must stay on,
  // or their visits are discarded.
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const inEurope = /^(Europe\/|Arctic\/|Atlantic\/(Azores|Canary|Faroe|Faeroe|Madeira|Reykjavik)$|Asia\/(Nicosia|Famagusta)$)/.test(timeZone);
  const config = {
    api_host: "https://us.i.posthog.com",
    defaults: "2026-08-30",
    disable_session_recording: true,
    disable_surveys: true // Surveys are popups, which this site forbids.
  };
  if (inEurope) config.cookieless_mode = "always";
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = "https://us-assets.i.posthog.com/static/array.js";
  script.addEventListener("load", () => window.posthog.init("phc_CT8d79XnQjYB5oUuhXjARMT33VbrctxpQKeuNp2mSkmi", config));
  document.head.append(script);
})();
