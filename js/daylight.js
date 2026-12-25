/* Daylight to night theme for Engineering and Photography. Sets the page color from a tone, 0 (day) to
   1 (night): the selected project's on Engineering, the scroll position on Photography. */
(() => {
  "use strict";
  // Day, gold, grape, night: the same stops as the bar in css/daylight.css.
  const STOPS = [[233, 238, 241], [227, 185, 147], [79, 42, 127], [11, 10, 18]];
  const root = document.documentElement;
  const clamp = value => Math.min(1, Math.max(0, value));

  function luminance(color) {
    const [r, g, b] = color.map(channel => {
      const v = channel / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function colorsAt(tone) {
    const position = clamp(tone) * (STOPS.length - 1);
    const from = Math.min(STOPS.length - 2, Math.floor(position));
    const sky = STOPS[from].map((value, i) =>
      Math.round(value + (STOPS[from + 1][i] - value) * (position - from)));
    const light = luminance(sky);
    // Between gold and grape only pure black or white text reaches 4.5:1 contrast.
    const ink = light > 0.25 ? "#17131f" : light > 0.179 ? "#000" : "#fff";
    return { sky: `rgb(${sky.join(",")})`, ink };
  }

  function setTone(tone, pageTone = tone) {
    const { sky, ink } = colorsAt(pageTone);
    root.style.setProperty("--sky", sky);
    root.style.setProperty("--ink", ink);
    root.style.setProperty("--tone", clamp(tone).toFixed(4));
    root.dataset.ink = ink === "#fff" ? "light" : "dark";
  }

  const nav = document.querySelector(".slices");
  if (nav) {
    // Without this script the projects stay a plain accordion under the slices.
    root.dataset.slices = "";
    // To compare: engineeringdesign.html?light keeps the page on the day color.
    const staysLight = new URLSearchParams(location.search).has("light");
    const slices = [...nav.querySelectorAll(".slice")];
    const behavior = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const linked = () => slices.find(slice => slice.hash === location.hash);

    for (const slice of slices) {
      const band = slice.querySelector(".slice-band");
      if (!band) continue;
      const { sky, ink } = colorsAt(Number(slice.dataset.tone));
      band.style.background = sky;
      band.style.color = ink;
    }

    const select = slice => {
      slices.forEach(other => other.removeAttribute("aria-current"));
      slice.setAttribute("aria-current", "true");
      const tone = Number(slice.dataset.tone);
      setTone(tone, staysLight ? 0 : tone);
      // On narrow screens the slices are a sideways strip, so keep the selected one in view.
      nav.scrollTo({ left: slice.offsetLeft - 16, behavior: behavior() });
    };
    // Opens the project; js/projects.js then closes the others. The page moves so that the slices and
    // the start of the project are both on screen.
    const show = slice => {
      document.getElementById(slice.hash.slice(1)).open = true;
      const bar = document.querySelector(".site-nav-2026");
      const covered = getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
      const top = window.scrollY + nav.getBoundingClientRect().top - covered;
      window.scrollTo({ top, behavior: behavior() });
    };

    const first = linked() || nav.querySelector("[aria-current]") || slices[0];
    if (first) select(first);
    document.addEventListener("DOMContentLoaded", () => {
      if (linked()) show(linked());
      else if (first) document.getElementById(first.hash.slice(1)).open = true;
    });
    window.addEventListener("hashchange", () => linked() && show(linked()));

    nav.addEventListener("click", event => {
      const slice = event.target.closest(".slice");
      if (!slice || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(slice);
      // Browsers can refuse this for a page opened straight from a folder.
      if (location.protocol !== "file:") history.replaceState(null, "", slice.hash);
    });
    // Also runs when the browser's own page search opens a project. toggle does not bubble, so
    // listen in capture.
    document.addEventListener("toggle", event => {
      const slice = event.target.open && slices.find(item => item.hash === `#${event.target.id}`);
      if (slice && !slice.hasAttribute("aria-current")) select(slice);
    }, true);
  }

  const gallery = document.getElementById("photo-gallery");
  if (gallery) {
    const files = (window.PORTFOLIO_PHOTOS || [])
      .filter(photo => photo.visible !== false && photo.file && photo.alt)
      .map(photo => photo.file);
    // Each photo keeps the tone of its place in the full run, so a tag filter for night photos shows
    // them on a night page.
    const follow = () => {
      const tones = [...gallery.querySelectorAll(".photo-tile")]
        .map(tile => files.indexOf(tile.dataset.file) / Math.max(1, files.length - 1));
      if (!tones.length) return;
      const range = root.scrollHeight - window.innerHeight;
      const place = (range > 0 ? clamp(window.scrollY / range) : 0) * (tones.length - 1);
      const before = tones[Math.floor(place)];
      const after = tones[Math.ceil(place)];
      setTone(before + (after - before) * (place % 1));
    };
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    new MutationObserver(schedule).observe(gallery, { childList: true });
    follow();
  }
})();
