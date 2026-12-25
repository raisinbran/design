import { Box, Group, SegmentedControl, Stack, Text } from "@mantine/core";
import { useDebouncedValue, useElementSize } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";
import type { Catalogs, HomePreview as Preview } from "../../backend/api/api";
import { siteImage } from "../app/portfolio";

// The frame lays the page out at these sizes and is then scaled to fit, so the site's own
// breakpoints apply. The phone frame is short to keep its text readable; it scrolls.
const SCREENS = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 600 },
};

interface HomePreviewProps {
  /** The id of the block to scroll to when it is selected. */
  selected: string | undefined;
  home: Catalogs["home"];
  photography: Catalogs["photography"];
  projects: Catalogs["projects"];
}

/** Shows the unsaved home page as a save would write it, without its menu, footer or scripts. */
export function HomePreview({ selected, home, photography, projects }: HomePreviewProps) {
  const [screen, setScreen] = useState<keyof typeof SCREENS>("desktop");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const { ref, width, height } = useElementSize();
  const [current] = useDebouncedValue(home, 150);

  useEffect(() => {
    let stale = false;
    void window.portfolio["home.preview"](current, photography, projects).then((result) => {
      if (stale) return;
      setError(result.ok ? null : result.error.message);
      if (result.ok) setPreview(result.value);
    });
    return () => {
      stale = true;
    };
  }, [current, photography, projects]);

  // Replacing the body, not the document, keeps the frame's scroll position between edits.
  useEffect(() => {
    const target = frame.current?.contentDocument;
    if (ready && preview && target) showPage(target, preview);
  }, [ready, preview]);

  // Runs on a new selection or screen only, so typing never moves the page.
  const shown = useRef<string | undefined>(undefined);
  useEffect(() => {
    const target = frame.current?.contentDocument;
    if (!ready || !preview || !target) return;
    const key = `${selected} ${screen}`;
    if (shown.current === key) return;
    const at = renderedBlocks(current).findIndex((block) => block.id === selected);
    const element =
      at === 0 ? target.body.firstElementChild : target.querySelector("main")?.children[at - 1];
    // A block just added is not in the page yet; the next preview brings it.
    if (!element) return;
    shown.current = key;
    const view = target.documentElement;
    view.scrollTop += element.getBoundingClientRect().top - 24;
  }, [ready, preview, current, selected, screen]);

  const size = SCREENS[screen];
  const scale = Math.min(width / size.width, height / size.height, 1);
  return (
    <Stack gap="xs" h="100%">
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" fw={500}>
          Live preview
        </Text>
        <SegmentedControl
          size="xs"
          aria-label="Preview screen"
          data={[
            { value: "desktop", label: "Desktop" },
            { value: "phone", label: "Phone" },
          ]}
          value={screen}
          onChange={setScreen}
        />
      </Group>
      {error && <Text c="red">{error}</Text>}
      <Box ref={ref} style={{ flex: "1 1 0", minHeight: 0, overflow: "hidden" }}>
        <Box
          mx="auto"
          style={{
            width: size.width * scale,
            height: size.height * scale,
            overflow: "hidden",
            outline: "1px solid var(--mantine-color-default-border)",
            outlineOffset: -1,
          }}
        >
          {/* No allow-scripts, so nothing in the page can run; allow-same-origin lets the app fill it. */}
          <iframe
            ref={frame}
            title="Home page preview"
            sandbox="allow-same-origin"
            srcDoc="<!doctype html><html lang='en'><head><style></style></head><body></body></html>"
            onLoad={() => setReady(true)}
            style={{
              ...size,
              border: 0,
              transform: `scale(${scale})`,
              transformOrigin: "0 0",
            }}
          />
        </Box>
      </Box>
    </Stack>
  );
}

/** The blocks that have an element in the page, in order; a cards block without cards has none. */
const renderedBlocks = ({ blocks }: Catalogs["home"]) =>
  blocks.filter((block) => block.type !== "cards" || block.entries.length > 0);

function showPage(target: Document, { html, styles }: Preview): void {
  const page = new DOMParser().parseFromString(html, "text/html");
  const parts = [...page.querySelectorAll(".site-section-intro, main")];
  for (const part of parts) {
    for (const image of part.querySelectorAll("img"))
      image.setAttribute("src", siteImage(image.getAttribute("src") ?? ""));
    for (const link of part.querySelectorAll("a")) link.removeAttribute("href");
  }
  const style = target.querySelector("style")!;
  if (style.textContent !== styles) style.textContent = styles;
  target.body.className = page.body.className;
  const next = parts.map((part) => target.importNode(part, true));
  // Images already on screen move to the new page, because loading them again would make them blink.
  const loaded = [...target.images];
  for (const image of next.flatMap((part) => [...part.querySelectorAll("img")])) {
    const at = loaded.findIndex((old) => old.getAttribute("src") === image.getAttribute("src"));
    if (at < 0) continue;
    const [old] = loaded.splice(at, 1);
    for (const { name, value } of image.attributes)
      if (old.getAttribute(name) !== value) old.setAttribute(name, value);
    image.replaceWith(old);
  }
  target.body.replaceChildren(...next);
}
