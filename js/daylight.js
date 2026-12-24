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

  function setTone(tone) {
    const position = clamp(tone) * (STOPS.length - 1);
    const from = Math.min(STOPS.length - 2, Math.floor(position));
    const sky = STOPS[from].map((value, i) =>
      Math.round(value + (STOPS[from + 1][i] - value) * (position - from)));
    const light = luminance(sky);
    // Between gold and grape only pure black or white text reaches 4.5:1 contrast.
    const ink = light > 0.25 ? "#17131f" : light > 0.179 ? "#000" : "#fff";
    root.style.setProperty("--sky", `rgb(${sky.join(",")})`);
    root.style.setProperty("--ink", ink);
    root.style.setProperty("--tone", clamp(tone).toFixed(4));
    root.dataset.ink = ink === "#fff" ? "light" : "dark";
  }

  const nav = document.querySelector(".slices");
  if (nav) {
    const slices = [...nav.querySelectorAll(".slice")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const select = slice => {
      slices.forEach(other => other.removeAttribute("aria-current"));
      slice.setAttribute("aria-current", "true");
      setTone(Number(slice.dataset.tone));
      // On narrow screens the slices are a sideways strip, so keep the selected one in view.
      nav.scrollTo({ left: slice.offsetLeft - 16, behavior: reducedMotion.matches ? "instant" : "smooth" });
    };
    const first = slices.find(slice => slice.hasAttribute("aria-current")) || slices[0];
    if (first) setTone(Number(first.dataset.tone));

    nav.addEventListener("click", event => {
      const slice = event.target.closest(".slice");
      if (!slice || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const project = document.getElementById(slice.hash.slice(1));
      if (!project) return;
      event.preventDefault();
      // js/projects.js closes the other projects and scrolls to one that opens.
      if (project.open) project.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
      else project.open = true;
    });
    // The accordion banners can open a project too. toggle does not bubble, so listen in capture.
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
