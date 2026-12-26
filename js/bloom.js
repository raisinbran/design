// The load bloom: a soft orange light crosses the bookmark row once, and each title is uncovered
// along its leaning trailing edge. It runs on page load only; without it the titles simply show.
(() => {
"use strict";
const row = document.querySelector(".has-bookmarks .bookmarks");
if (!row || matchMedia("(prefers-reduced-motion: reduce), (max-width: 720px), (max-height: 500px)").matches) return;

// Positions below are in the approved drawing's own units, a row of 1220 by 262, scaled to the
// real row, so the light always takes DUR seconds to cross.
const WIDTH = 1220, HEIGHT = 262, DUR = 1.1, LEAN = .35, EDGE = 70;
// How far behind the edge a title finishes turning from the light's colour to white (0.2 s).
const COLOR_PX = 275;
// Each bookmark's share of the 65 ms by which its light may start late.
const LATE = [0, 0, .7, 0, 1, 0, .45, .85, 0, .3, .9, 0, .6];

const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b)
    + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
};
const glow = (distance, width) => Math.exp(-distance * distance / (width * width));
const mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const position = t => -150 + 1370 * t + 28 * Math.sin(t * 5.5);
const bend = (x, y) => 55 * ((y - 110) / 170) ** 2 + 36 * (noise(x / 240, y / 130) - .5);

// Titles stay hidden until the light reaches them.
const titles = [...row.querySelectorAll(".bookmark-text")];
const spans = titles.flatMap(title => [...title.childNodes].map(node => {
  const span = document.createElement("span");
  span.style.cssText = "display:block;color:transparent";
  if (node.nodeType === Node.TEXT_NODE) {
    node.replaceWith(span);
    span.append(node);
  } else {
    span.append(...node.childNodes);
    node.append(span);
  }
  return span;
}));
const canvas = document.createElement("canvas");
let frame, timer, done = false;
function finish() {
  if (done) return;
  done = true;
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  canvas.remove();
  for (const span of spans) span.removeAttribute("style");
  removeEventListener("resize", finish);
}
// A resize moves every edge, and a stalled tab must not leave the titles hidden.
addEventListener("resize", finish);
timer = setTimeout(finish, 4000);

function play() {
  if (done) return;
  const area = row.getBoundingClientRect();
  const sx = WIDTH / area.width, sy = HEIGHT / area.height;
  const boxes = [...row.querySelectorAll("a.bookmark:not(.bookmark--logo)")].map((element, index) => {
    const r = element.getBoundingClientRect();
    return {
      element, x: r.left - area.left, y: r.top - area.top, w: r.width, h: r.height,
      late: LATE[index % LATE.length] * .065,
    };
  });
  canvas.width = area.width;
  canvas.height = area.height;
  canvas.style.cssText =
    "position:absolute;left:0;top:0;width:100%;height:100%;z-index:2;pointer-events:none;mix-blend-mode:screen";
  row.append(canvas);
  const W = 305, H = 66, STEP = WIDTH / W;
  const low = document.createElement("canvas");
  low.width = W;
  low.height = H;
  const lowContext = low.getContext("2d"), context = canvas.getContext("2d");
  const image = lowContext.createImageData(W, H);
  // Which bookmark's delay each column of light follows.
  const columns = Array.from({ length: W }, (_, i) => {
    const x = i * STEP / sx;
    const away = box => Math.abs(x - box.x - box.w / 2) - box.w / 2;
    return boxes.reduce((nearest, box) => away(box) < away(nearest) ? box : nearest);
  });

  // Each closed picture regains some colour as the light passes over it.
  for (const box of boxes) {
    const picture = box.element.querySelector("img");
    // A picture already in colour (the open one, or on touch screens) would turn greyer.
    if (!picture || getComputedStyle(picture).filter === "none") continue;
    let arrives = 0;
    while (arrives < DUR && position(arrives) < (box.x + box.w / 2) * sx) arrives += .005;
    picture.animate([{ offset: .4, filter: "grayscale(.2) brightness(1.04)" }],
      { duration: 500, delay: (Math.max(0, arrives - .2) + box.late) * 1000, easing: "ease-in-out" });
  }

  function light(t) {
    const data = image.data;
    data.fill(0);
    for (let i = 0; i < W; i++) {
      const own = t - columns[i].late;
      if (own <= 0 || own >= DUR) continue;
      const p = position(own), wide = 1 + .2 * noise(p / 190, 4.2);
      const fade = Math.min(1, own * 8, (DUR - own) * 6);
      for (let j = 0; j < H; j++) {
        const x = i * STEP, y = j * (HEIGHT / H), k = (j * W + i) * 4;
        const u = x - p + bend(x, y) - (y - 130) * LEAN;
        const core = glow(u, (62 + 16 * noise(y / 110, 3)) * wide);
        const tail = glow(u + 105 * wide, 95 * wide);
        const ray = .5 + .5 * Math.sin((x + y * .55 + 22 * noise(x / 150, y / 120)) / 17);
        const v = Math.min(1,
          fade * (.8 + .4 * noise(x / 230, y / 150)) * (core * .85 + tail * .4) * (.93 + .07 * ray));
        data[k] = mix(214, 238, v / .6);
        data[k + 1] = mix(122, 172, v / .6);
        data[k + 2] = mix(70, 104, v / .6);
        data[k + 3] = v * 165;
      }
    }
    lowContext.putImageData(image, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.beginPath();
    for (const box of boxes) context.rect(box.x, box.y, box.w, box.h);
    context.clip();
    context.imageSmoothingQuality = "high";
    context.drawImage(low, 0, 0, canvas.width, canvas.height);
    context.restore();
  }

  // A gradient through each title's letters, along the same leaning edge as the light.
  function uncover(t) {
    for (const span of spans) {
      const box = boxes.find(candidate => candidate.element.contains(span));
      const r = span.getBoundingClientRect();
      const cx = r.left - area.left + r.width / 2, cy = r.top - area.top + r.height / 2;
      const own = t - box.late, p = own < 0 ? -600 : position(own);
      const lean = LEAN - 110 * (cy * sy - 110) / 28900;
      const slope = lean * sy / sx, length = Math.hypot(1, slope);
      const angle = Math.atan2(1, slope);
      const extent = Math.abs(r.width * Math.sin(angle)) + Math.abs(r.height * Math.cos(angle));
      const edge = (p - EDGE - bend(cx * sx, cy * sy) + LEAN * (cy * sy - 130)) / sx;
      const stop = (edge - cx) / length + extent / 2;
      const tail = COLOR_PX / sx;
      // Sideways titles are turned half way round, and their gradient with them.
      const turned = getComputedStyle(span.closest(".bookmark-text")).writingMode !== "horizontal-tb";
      span.style.backgroundImage = `linear-gradient(${angle * 180 / Math.PI + (turned ? 180 : 0)}deg,`
        + `#fff ${stop - tail}px,rgb(240,190,135) ${stop - tail * .55}px,`
        + `rgb(238,160,85) ${stop - 6 / sx}px,transparent ${stop + 4 / sx}px)`;
      span.style.backgroundClip = span.style.webkitBackgroundClip = "text";
    }
  }

  let start;
  const step = now => {
    start ??= now;
    const t = (now - start) / 1000;
    // Long enough for the last title to finish turning white.
    if (t > DUR + COLOR_PX / 1370 + .1) return finish();
    try {
      light(t);
      uncover(t);
    } catch (error) {
      finish();
      throw error;
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

document.fonts.ready.then(() => {
  try {
    play();
  } catch (error) {
    finish();
    throw error;
  }
});
})();
