/* Daylight to night theme for Engineering and Photography. A tone runs from 0 (day) to 1 (night).
   Photography's page color follows the scroll position. Engineering's page stays on the day color:
   only the project's label and the position marker show its tone. */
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

  const behavior = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const STRIP = 48;
  const GAP = 28;
  const navHeight = () => {
    const bar = document.querySelector(".site-nav-2026");
    return getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
  };

  // Makes a row of bookmarks stick under the navigation bar and shrink to a thin strip as the page
  // scrolls. It opens to full height for a mouse over it, keyboard focus, or a first tap.
  // Engineering's projects and Photography's sections both use it.
  function dockStrip(nav) {
    // On narrow screens the bookmarks are a sideways strip, so keep the current one in view.
    const keepInView = slice => nav.scrollTo({ left: slice.offsetLeft - 16, behavior: behavior() });
    const current = () => nav.querySelector("[aria-current]");
    // Stays where the slices sit in the page, however far the slices themselves have stuck.
    const anchor = document.createElement("div");
    nav.before(anchor);
    let covered = 0;
    let past = 0;
    let openedAt = 0;
    let hover = 0;
    let ease = 0;
    let pointer = "";
    // Set after a choice, so the strip does not reopen under a pointer that has not left it.
    let held = false;
    const fullHeight = () => nav.offsetHeight + parseFloat(getComputedStyle(nav).marginBottom) - GAP;
    const dock = () => {
      covered = navHeight();
      past = Math.max(0, covered - anchor.getBoundingClientRect().top);
      nav.style.setProperty("--dock-top", `${covered}px`);
      nav.style.setProperty("--past", `${past}px`);
      // The browser makes its own jump to a linked project. This margin makes it land with the full
      // slices above the project, where show() goes too.
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      root.style.setProperty("--landing", `${covered + fullHeight() + GAP - padding}px`);
      const compact = !("open" in nav.dataset) && fullHeight() - past < 150;
      const changed = compact !== "compact" in nav.dataset;
      nav.toggleAttribute("data-stuck", past > 0);
      nav.toggleAttribute("data-compact", compact);
      if (changed && current()) keepInView(current());
    };
    const setOpen = (open, target = current()) => {
      clearTimeout(hover);
      if (open === "open" in nav.dataset || (open && !past)) return;
      nav.dataset.ease = "";
      clearTimeout(ease);
      ease = setTimeout(() => delete nav.dataset.ease, 260);
      nav.toggleAttribute("data-open", open);
      openedAt = window.scrollY;
      dock();
      if (target) keepInView(target);
    };
    nav.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse" || held) return;
      // A short wait, so a pointer on its way to the navigation bar does not open the strip.
      hover = setTimeout(() => setOpen(true), 120);
    });
    nav.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse") return;
      held = false;
      setOpen(false);
    });
    nav.addEventListener("pointerdown", event => { pointer = event.pointerType; });
    nav.addEventListener("keydown", () => { pointer = ""; });
    nav.addEventListener("focusin", event => {
      if (event.target.matches(":focus-visible")) setOpen(true, event.target);
    });
    nav.addEventListener("focusout", event => {
      if (!nav.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener("pointerdown", event => {
      if (!nav.contains(event.target)) setOpen(false);
    });
    nav.addEventListener("keydown", event => {
      if (event.key === "Escape") setOpen(false);
    });
    window.addEventListener("scroll", () => {
      if ("open" in nav.dataset && Math.abs(window.scrollY - openedAt) > 40) setOpen(false);
      else dock();
    }, { passive: true });
    window.addEventListener("resize", dock, { passive: true });

    return {
      dock,
      setOpen,
      keepInView,
      fullHeight,
      // The scroll position at which the bookmarks reach the navigation bar.
      start: () => window.scrollY + anchor.getBoundingClientRect().top - navHeight(),
      past: () => past,
      // False when a tap only opened the thin strip, so the caller should not act on it yet.
      choose(event, slice) {
        event.preventDefault();
        // A finger cannot hover: the first tap on the strip opens it, and the next one picks.
        if (pointer && pointer !== "mouse" && "compact" in nav.dataset) {
          setOpen(true, slice);
          return false;
        }
        held = pointer === "mouse";
        return true;
      },
    };
  }

  function paintBands(slices) {
    for (const slice of slices) {
      const band = slice.querySelector(".slice-band");
      if (!band) continue;
      const { sky, ink } = colorsAt(Number(slice.dataset.tone));
      band.style.background = sky;
      band.style.color = ink;
    }
  }

  const nav = document.querySelector(".slices");
  if (nav) {
    // Without this script the projects stay a plain accordion under the slices.
    root.dataset.slices = "";
    const slices = [...nav.querySelectorAll(".slice")];
    const linked = () => slices.find(slice => slice.hash === location.hash);

    paintBands(slices);
    const strip = dockStrip(nav);

    const select = slice => {
      slices.forEach(other => other.removeAttribute("aria-current"));
      slice.setAttribute("aria-current", "true");
      const tone = Number(slice.dataset.tone);
      setTone(tone, 0);
      strip.keepInView(slice);
    };
    const current = () => nav.querySelector("[aria-current]");

    // Opens the project; js/projects.js then closes the others. The page moves to the start of the
    // project, below the full slices near the top of the page and below the thin strip further down.
    const show = slice => {
      document.getElementById(slice.hash.slice(1)).open = true;
      strip.dock();
      const shrink = strip.fullHeight() - STRIP;
      const top = strip.start();
      window.scrollTo({ top: strip.past() > shrink / 2 ? top + shrink : top, behavior: behavior() });
    };

    const first = linked() || nav.querySelector("[aria-current]") || slices[0];
    if (first) select(first);
    strip.dock();
    document.addEventListener("DOMContentLoaded", () => {
      strip.dock();
      if (linked()) {
        // The first project is open in the HTML. Close it now: js/projects.js hears that opening late,
        // and would close the linked project in its place.
        for (const project of document.querySelectorAll(".project[open]")) {
          if (project.id !== linked().hash.slice(1)) project.open = false;
        }
        show(linked());
      }
      else if (first) document.getElementById(first.hash.slice(1)).open = true;
    });
    window.addEventListener("hashchange", () => linked() && show(linked()));

    nav.addEventListener("click", event => {
      const slice = event.target.closest(".slice");
      if (!slice || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!strip.choose(event, slice)) return;
      show(slice);
      strip.setOpen(false, slice);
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
    addSections(gallery);
  }

  // Bookmarks for stretches of the day-to-night run. The photos stay one continuous page: the mark
  // follows the scroll, and a bookmark jumps to where its stretch begins.
  function addSections(gallery) {
    const photos = (window.PORTFOLIO_PHOTOS || [])
      .filter(photo => photo.visible !== false && photo.file && photo.alt);
    // Each section runs from the photo named here to the next one's. Add a line to add a section.
    const sections = [
      ["Morning", "DSCF3655_crop.jpg"],
      ["Midday", "20221006_210129324_iOS_fix.jpg"],
      ["Golden hour", "DSCF4154_crop.heic"],
      ["Dusk", "20241012_222059210_iOS_crop.jpg"],
      ["Blue hour", "R0000753_crop.jpg"],
      ["Night", "DSCF2868_crop.jpg"],
    ]
      .map(([name, file]) => ({ name, from: photos.findIndex(photo => photo.file === file) }))
      .filter(section => section.from >= 0)
      .sort((a, b) => a.from - b.from);
    const main = document.getElementById("main");
    if (!sections.length || !main) return;
    sections[0].from = 0;
    const sectionOf = tile => {
      const index = photos.findIndex(photo => photo.file === tile.dataset.file);
      return sections.findLast(section => section.from <= index);
    };

    const nav = document.createElement("nav");
    nav.className = "slices photo-sections";
    nav.setAttribute("aria-label", "Sections, day to night");
    const menu = document.createElement("nav");
    menu.className = "section-menu";
    menu.setAttribute("aria-label", "Sections, day to night");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "section-toggle";
    toggle.setAttribute("aria-expanded", "false");
    const list = document.createElement("ul");
    list.hidden = true;
    menu.append(toggle, list);

    sections.forEach((section, number) => {
      const photo = photos[section.from];
      const picture = (photo.thumbnail || `photography/published/${photo.file}`)
        .split("/").map(encodeURIComponent).join("/");
      const tone = section.from / Math.max(1, photos.length - 1);
      const make = () => {
        const link = document.createElement("a");
        link.href = `#photos-${number + 1}`;
        link.draggable = false;
        const cover = document.createElement("span");
        cover.className = "slice-cover";
        cover.style.backgroundImage = `url("${picture}")`;
        const name = document.createElement("b");
        name.textContent = section.name;
        const count = document.createElement("small");
        return { link, cover, name, count };
      };
      const slice = make();
      slice.link.className = "slice";
      slice.link.dataset.tone = tone.toFixed(3);
      slice.count.className = "slice-band";
      const text = document.createElement("span");
      text.className = "slice-text";
      text.append(slice.name);
      slice.link.append(slice.cover, slice.count, text);
      nav.append(slice.link);

      const row = make();
      row.link.append(row.cover, row.name, row.count);
      const item = document.createElement("li");
      item.append(row.link);
      list.append(item);
      Object.assign(section, { slice: slice.link, row: row.link, item, counts: [slice.count, row.count] });
    });
    main.before(menu, nav);
    root.dataset.slices = "";
    paintBands(sections.map(section => section.slice));
    const strip = dockStrip(nav);

    let marked;
    // The section just chosen, held until the visitor moves the page: a short last section cannot
    // reach the top of the window.
    let chosen;
    const mark = section => {
      if (section === marked) return;
      marked = section;
      for (const other of sections) {
        for (const link of [other.slice, other.row]) {
          link.toggleAttribute("aria-current", other === section);
        }
      }
      strip.keepInView(section.slice);
      toggle.replaceChildren(section.row.firstChild.cloneNode(), document.createTextNode(section.name));
    };
    const covering = () => navHeight() + (menu.offsetHeight || STRIP);
    const follow = () => {
      menu.style.setProperty("--dock-top", `${navHeight()}px`);
      const tiles = [...gallery.querySelectorAll(".photo-tile")];
      if (!tiles.length) return;
      let current = sectionOf(tiles[0]);
      for (const tile of tiles) {
        if (tile.getBoundingClientRect().top > covering() + 100) break;
        current = sectionOf(tile);
      }
      const bottom = window.scrollY >= root.scrollHeight - window.innerHeight - 2;
      if (bottom && window.scrollY > 0) current = sectionOf(tiles.at(-1));
      mark(chosen || current);
    };
    // A tag filter can empty a section: its bookmark then leaves the row.
    const count = () => {
      const shown = [...gallery.querySelectorAll(".photo-tile")].map(sectionOf);
      for (const section of sections) {
        const total = shown.filter(other => other === section).length;
        section.slice.hidden = section.item.hidden = !total;
        for (const label of section.counts) label.textContent = `${total} photo${total === 1 ? "" : "s"}`;
      }
      chosen = marked = undefined;
      follow();
    };
    const openList = open => {
      list.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      openedAt = window.scrollY;
    };
    let openedAt = 0;
    const jump = section => {
      const tile = [...gallery.querySelectorAll(".photo-tile")].find(t => sectionOf(t) === section);
      if (!tile) return;
      chosen = section;
      mark(section);
      openList(false);
      const top = window.scrollY + tile.getBoundingClientRect().top - covering() - 12;
      window.scrollTo({ top, behavior: behavior() });
    };

    nav.addEventListener("click", event => {
      const slice = event.target.closest(".slice");
      if (!slice || !strip.choose(event, slice)) return;
      jump(sections.find(section => section.slice === slice));
      strip.setOpen(false, slice);
    });
    list.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link) return;
      event.preventDefault();
      jump(sections.find(section => section.row === link));
    });
    toggle.addEventListener("click", () => openList(list.hidden));
    menu.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      openList(false);
      toggle.focus();
    });
    document.addEventListener("pointerdown", event => {
      if (!menu.contains(event.target)) openList(false);
    });
    const release = event => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) chosen = undefined;
    };
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(type, release, { passive: true });
    }
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    window.addEventListener("scroll", () => {
      if (!list.hidden && Math.abs(window.scrollY - openedAt) > 40) openList(false);
      schedule();
    }, { passive: true });
    window.addEventListener("resize", () => { strip.dock(); schedule(); }, { passive: true });
    new MutationObserver(count).observe(gallery, { childList: true });
    strip.dock();
    count();
  }
})();
