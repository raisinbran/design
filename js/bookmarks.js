// The Home page's bookmark row: opens a project below it, keeps a shorter copy of the row in view
// (a line of names on phones and short screens) and follows Back. Without this script the bookmarks are links and the projects a plain accordion.
(() => {
"use strict";
const row = document.querySelector(".bookmarks");
const mount = document.getElementById("pilot-projects");
if (!row || !mount) return;

const idOf = link => link.getAttribute("href").match(/^engineeringdesign\.html#(.+)$/)?.[1];
const here = id => [...mount.querySelectorAll("details.project")].find(project => project.id === id);
const links = [...row.querySelectorAll("a.bookmark")].filter(link => here(idOf(link)));
if (!links.length) return;
document.documentElement.classList.add("has-bookmarks");

const bar = document.createElement("nav");
bar.className = "bookmark-bar";
bar.setAttribute("aria-label", "Projects");
bar.hidden = true;
const current = document.createElement("button");
current.type = "button";
current.setAttribute("aria-expanded", "false");
const list = document.createElement("div");
list.className = "bookmark-list";
// The logo bookmark stands in for the navigation bar wherever the row shows.
const brand = document.querySelector(".nav-brand");
if (brand) {
  const logo = document.createElement("a");
  logo.className = "bookmark bookmark--logo";
  logo.href = brand.getAttribute("href");
  logo.setAttribute("aria-label", brand.getAttribute("aria-label"));
  const picture = brand.querySelector("img").cloneNode();
  picture.removeAttribute("width");
  picture.removeAttribute("height");
  const name = document.createElement("span");
  name.className = "bookmark-name";
  const [first, ...rest] = brand.querySelector(".nav-name").textContent.split(" ");
  name.append(first, document.createElement("br"), rest.join(" "));
  logo.append(picture, name);
  row.prepend(logo);
}
for (const link of row.querySelectorAll("a.bookmark:not(.bookmark--logo)")) {
  const copy = document.createElement("a");
  copy.href = link.getAttribute("href");
  copy.textContent = link.querySelector(".bookmark-text").firstChild.textContent;
  list.append(copy);
}
const strip = row.cloneNode(true);
row.classList.add("bookmarks--page");
bar.append(strip, current, list);
document.body.append(bar);

const setOpen = open => {
  bar.classList.toggle("is-open", open);
  current.setAttribute("aria-expanded", String(open));
};
current.addEventListener("click", () => setOpen(!bar.classList.contains("is-open")));
bar.addEventListener("keydown", event => {
  if (event.key === "Escape") { setOpen(false); current.focus(); }
});

// An id with no project, such as "", is the home state: nothing open and a larger row.
function select(id) {
  const project = here(id);
  for (const other of mount.querySelectorAll("details.project")) other.open = other === project;
  row.classList.toggle("bookmarks--home", !project);
  for (const link of [...row.querySelectorAll("a"), ...strip.querySelectorAll("a"), ...list.children]) {
    if (idOf(link) === id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  current.textContent = list.querySelector("[aria-current]")?.textContent ?? "Projects";
}

// The site's navigation bar is sticky on some screens; the bookmark bar sits under it.
const navHeight = () => {
  const nav = document.querySelector(".site-nav-2026");
  return nav && getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
};
function update() {
  bar.style.top = navHeight() + "px";
  strip.style.width = row.offsetWidth + "px";
  // The copy takes over once the row's lower edge reaches where the copy's would be.
  bar.hidden = false;
  bar.hidden = row.getBoundingClientRect().bottom > navHeight() + bar.offsetHeight;
  if (bar.hidden) setOpen(false);
  // Keeps a focused or linked element from landing behind the two bars.
  document.documentElement.style.scrollPaddingTop = navHeight() + (bar.hidden ? 0 : bar.offsetHeight) + 8 + "px";
}
// Measures each bookmark at its largest: in the home state, and open in the smaller row.
function sizePictures() {
  const originals = [...row.querySelectorAll("a.bookmark")];
  const copies = [...strip.querySelectorAll("a.bookmark")];
  const home = row.classList.contains("bookmarks--home");
  const open = originals.find(link => link.hasAttribute("aria-current"));
  const animated = document.documentElement.classList.contains("bookmarks-animate");
  document.documentElement.classList.remove("bookmarks-animate");
  open?.removeAttribute("aria-current");
  row.classList.add("bookmarks--home");
  const sizes = originals.map(link => [link.offsetWidth, link.offsetHeight]);
  row.classList.remove("bookmarks--home");
  links[0].setAttribute("aria-current", "true");
  const openWidth = links[0].offsetWidth;
  links[0].removeAttribute("aria-current");
  open?.setAttribute("aria-current", "true");
  row.classList.toggle("bookmarks--home", home);
  originals.forEach((link, index) => {
    const [width, height] = sizes[index];
    for (const element of [link, copies[index]]) {
      element.style.setProperty("--picture-width",
        (links.includes(link) ? Math.max(width, openWidth) : width) + "px");
      element.style.setProperty("--picture-height", height + "px");
    }
  });
  if (animated) document.documentElement.classList.add("bookmarks-animate");
}
addEventListener("scroll", update, { passive: true });
addEventListener("resize", () => { sizePictures(); update(); }, { passive: true });

for (const container of [row, strip, list]) {
  container.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = idOf(link);
    if (!id || !here(id)) return;
    select(id);
    event.preventDefault();
    setOpen(false);
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    if (container !== row) mount.scrollIntoView();
    update();
  });
}

const addressId = () => {
  try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; }
};
// Other endings, such as the "Skip to content" link's, leave the open project alone.
const fromAddress = () => {
  const id = addressId();
  if (!id || here(id)) select(id);
};
// The logo returns to the page as it first loaded.
function goHome(event) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash) history.pushState(null, "", location.pathname + location.search);
  select("");
  setOpen(false);
  scrollTo(0, 0);
  update();
}
for (const home of document.querySelectorAll(".nav-brand, .bookmark--logo")) home.addEventListener("click", goHome);
addEventListener("popstate", fromAddress);
select(addressId());
sizePictures();
update();
// Two frames: the first selection has been drawn before transitions are switched on.
requestAnimationFrame(() => requestAnimationFrame(() =>
  document.documentElement.classList.add("bookmarks-animate")));
})();
