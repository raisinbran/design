// Downloads the pinned ffmpeg for this computer into vendor/ffmpeg/, which packaging ships beside
// the app. A file whose SHA-256 differs from the one recorded here stops the build.
import { createHash } from "node:crypto";
import { chmod, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const RELEASE = "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1";
const LICENCE_GPL3 = "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903";

/** SHA-256 of each file after unpacking. */
const TARGETS = {
  "linux-x64": {
    binary: "e7e7fb30477f717e6f55f9180a70386c62677ef8a4d4d1a5d948f4098aa3eb99",
    LICENSE: LICENCE_GPL3,
    README: "72f4b1b06d419d22ace6e7cc75f06826f90737345aa0b1736158929f4aacc537",
  },
  "win32-x64": {
    binary: "04e1307997530f9cf2fe35cba2ca7e8875ca91da02f89d6c7243df819c94ad00",
    LICENSE: LICENCE_GPL3,
    README: "a636a7183c58006351acbaf35303c0ed85c6e1320fd4e80de453ba6157de6311",
  },
  "darwin-arm64": {
    binary: "a90e3db6a3fd35f6074b013f948b1aa45b31c6375489d39e572bea3f18336584",
    LICENSE: "cb48bf09a11f5fb576cddb0431c8f5ed0a60157a9ec942adffc13907cbe083f2",
    README: "05ba4b92c96605434b1aaae3eedf5a2c280c9607bf78ffca9a5b536d9af2dc6a",
  },
};

const target = `${process.platform}-${process.arch}`;
const expected = TARGETS[target];
if (!expected) throw new Error(`No ffmpeg is pinned for ${target}`);

const directory = fileURLToPath(new URL("../vendor/ffmpeg/", import.meta.url));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function fetchFile(name, source, hash) {
  const destination = path.join(directory, name);
  try {
    if (sha256(await readFile(destination)) === hash) return destination;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const response = await fetch(`${RELEASE}/${source}`);
  if (!response.ok) throw new Error(`${source}: download failed (${response.status})`);
  let bytes = Buffer.from(await response.arrayBuffer());
  if (source.endsWith(".gz")) bytes = gunzipSync(bytes);
  const actual = sha256(bytes);
  if (actual !== hash) throw new Error(`${source}: SHA-256 is ${actual}, expected ${hash}`);
  await rm(destination, { force: true });
  await writeFile(destination, bytes);
  return destination;
}

await mkdir(directory, { recursive: true });
const binary = await fetchFile(
  process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg",
  `ffmpeg-${target}.gz`,
  expected.binary,
);
await chmod(binary, 0o755);
await fetchFile("LICENSE", `${target}.LICENSE`, expected.LICENSE);
await fetchFile("README", `${target}.README`, expected.README);
await writeFile(
  path.join(directory, "NOTICE.txt"),
  `Portfolio Studio includes FFmpeg (https://ffmpeg.org) as a separate program.
This build contains x264 and is licensed under the GNU General Public License; see LICENSE.
README describes the build. It was taken from
${RELEASE}/ffmpeg-${target}.gz
FFmpeg source: https://github.com/FFmpeg/FFmpeg
x264 source: https://code.videolan.org/videolan/x264
`,
);
