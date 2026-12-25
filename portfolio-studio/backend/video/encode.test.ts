import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, expect, test } from "vitest";
import {
  VIDEO_SETTINGS,
  canKeepOriginal,
  ffmpegPath,
  optimizeVideo,
  probeVideo,
  stripVideo,
} from "./encode";

const ffmpeg = ffmpegPath(fileURLToPath(new URL("../../vendor/ffmpeg", import.meta.url)));
const PLACE = "+37.7749-122.4194/";
let folder: string;
const file = (name: string) => path.join(folder, name);

/** A one-second 60 fps clip larger than the limit, with a location and the given sound. */
function makeClip(name: string, sound: "tone" | "silent" | "none", codec = "libx264") {
  const audio = { tone: "sine=frequency=440", silent: "anullsrc", none: "" }[sound];
  execFileSync(ffmpeg, [
    ...["-v", "error", "-f", "lavfi", "-i", "testsrc=size=1920x1080:rate=60"],
    ...(audio ? ["-f", "lavfi", "-i", audio] : []),
    ...["-t", "1", "-c:v", codec, "-pix_fmt", "yuv420p", "-c:a", "aac"],
    ...["-metadata", `location=${PLACE}`, file(name)],
  ]);
  return file(name);
}

const describe = (name: string) =>
  spawnSync(ffmpeg, ["-hide_banner", "-i", file(name)], { encoding: "utf8" }).stderr;

/** A fingerprint of every decoded frame. */
const frames = (name: string) =>
  execFileSync(ffmpeg, ["-v", "error", "-i", file(name), "-map", "0:v", "-f", "framemd5", "-"], {
    encoding: "utf8",
  });

beforeAll(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "studio-video-"));
  makeClip("tone.mov", "tone");
});
afterAll(() => rm(folder, { recursive: true, force: true }));

test("the setting does not change unnoticed", () => {
  expect(VIDEO_SETTINGS).toEqual({
    longSide: 1280,
    fps: 30,
    crf: 23,
    preset: "slow",
    maxRate: "2500k",
    bufferSize: "5000k",
    audioRate: "128k",
  });
});

test("optimizing limits size and rate and drops sound and location", async () => {
  const before = await readFile(file("tone.mov"));
  expect(before.includes(PLACE)).toBe(true);
  const progress: number[] = [];
  await optimizeVideo(ffmpeg, file("tone.mov"), file("small.mp4"), {
    onProgress: (fraction) => progress.push(fraction),
  });
  const log = describe("small.mp4");
  expect(log).toMatch(/Video: h264 \(High\).*yuv420p.*1280x720.* 30 fps/);
  expect(log).not.toContain("Audio:");
  expect(log).not.toContain("location");
  expect((await readFile(file("small.mp4"))).includes(PLACE)).toBe(false);
  expect(progress.at(-1)).toBeGreaterThan(0.9);
  expect(await readFile(file("tone.mov"))).toEqual(before);
});

test("Keep sound keeps one AAC track and still no location", async () => {
  await optimizeVideo(ffmpeg, file("tone.mov"), file("loud.mp4"), { keepSound: true });
  expect(describe("loud.mp4").match(/Audio: aac.*stereo/g)).toHaveLength(1);
  expect((await readFile(file("loud.mp4"))).includes(PLACE)).toBe(false);
});

test("a silent or missing sound track is nothing to keep", async () => {
  expect((await probeVideo(ffmpeg, file("tone.mov"))).hasSound).toBe(true);
  for (const sound of ["silent", "none"] as const) {
    const clip = makeClip(`${sound}.mp4`, sound);
    expect((await probeVideo(ffmpeg, clip)).hasSound).toBe(false);
  }
});

test("Keep original leaves the picture identical and drops the rest", async () => {
  await stripVideo(ffmpeg, file("tone.mov"), file("original.mp4"));
  expect(frames("original.mp4")).toBe(frames("tone.mov"));
  expect(describe("original.mp4")).not.toContain("Audio:");
  expect((await readFile(file("original.mp4"))).includes(PLACE)).toBe(false);
});

test("a format browsers may not play cannot be kept as it is", async () => {
  const clip = makeClip("old.mp4", "none", "mpeg4");
  expect(canKeepOriginal(await probeVideo(ffmpeg, clip))).toBe(false);
  await expect(stripVideo(ffmpeg, clip, file("old-copy.mp4"))).rejects.toThrow(/browsers/);
});

test("a damaged file, a cancel and a taken name leave no stray files", async () => {
  await writeFile(file("broken.mp4"), "not a video");
  const before = (await readdir(folder)).sort();
  await expect(optimizeVideo(ffmpeg, file("broken.mp4"), file("a.mp4"))).rejects.toThrow(
    "broken.mp4 could not be read as a video",
  );
  const abort = new AbortController();
  await expect(
    optimizeVideo(ffmpeg, file("tone.mov"), file("b.mp4"), {
      signal: abort.signal,
      onProgress: () => abort.abort(),
    }),
  ).rejects.toThrow(/abort/i);
  await expect(optimizeVideo(ffmpeg, file("tone.mov"), file("broken.mp4"))).rejects.toThrow(
    "already exists",
  );
  expect((await readdir(folder)).sort()).toEqual(before);
  expect(await readFile(file("broken.mp4"), "utf8")).toBe("not a video");
});
