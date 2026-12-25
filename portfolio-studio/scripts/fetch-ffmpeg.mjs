// Downloads the pinned ffmpeg for this computer into vendor/ffmpeg/, which packaging ships beside
// the app. A file whose SHA-256 differs from the one recorded here stops the build.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmod, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const STATIC = "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1";
const JELLYFIN = "https://github.com/jellyfin/jellyfin-ffmpeg/releases/download/v8.1.3-2";
const GPL3 = {
  source: `${STATIC}/linux-x64.LICENSE`,
  hash: "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903",
};

// Every build must be redistributable: one configured with --enable-nonfree may not be shipped, as
// is true of ffmpeg-static's Apple silicon file. Hashes are of the files after unpacking.
const TARGETS = {
  "linux-x64": {
    source: `${STATIC}/ffmpeg-linux-x64.gz`,
    hash: "e7e7fb30477f717e6f55f9180a70386c62677ef8a4d4d1a5d948f4098aa3eb99",
    readme: "72f4b1b06d419d22ace6e7cc75f06826f90737345aa0b1736158929f4aacc537",
  },
  "win32-x64": {
    source: `${STATIC}/ffmpeg-win32-x64.gz`,
    hash: "04e1307997530f9cf2fe35cba2ca7e8875ca91da02f89d6c7243df819c94ad00",
    readme: "a636a7183c58006351acbaf35303c0ed85c6e1320fd4e80de453ba6157de6311",
  },
  "darwin-arm64": {
    source: `${JELLYFIN}/jellyfin-ffmpeg_8.1.3-2_portable_macarm64-gpl.tar.xz`,
    hash: "e953803964c1281b3821aedca2fb0e486c61aef107f950d3ffc24f632d994677",
  },
};

const target = `${process.platform}-${process.arch}`;
const expected = TARGETS[target];
if (!expected) throw new Error(`No ffmpeg is pinned for ${target}`);

const directory = fileURLToPath(new URL("../vendor/ffmpeg/", import.meta.url));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function unpack(bytes, source) {
  if (source.endsWith(".gz")) return gunzipSync(bytes);
  if (!source.endsWith(".tar.xz")) return bytes;
  return execFileSync("tar", ["-xJOf", "-", "ffmpeg"], { input: bytes, maxBuffer: 2 ** 28 });
}

async function fetchFile(name, { source, hash }) {
  const destination = path.join(directory, name);
  try {
    if (sha256(await readFile(destination)) === hash) return destination;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const response = await fetch(source);
  if (!response.ok) throw new Error(`${source}: download failed (${response.status})`);
  const bytes = unpack(Buffer.from(await response.arrayBuffer()), source);
  const actual = sha256(bytes);
  if (actual !== hash) throw new Error(`${source}: SHA-256 is ${actual}, expected ${hash}`);
  await rm(destination, { force: true });
  await writeFile(destination, bytes);
  return destination;
}

await mkdir(directory, { recursive: true });
const binary = await fetchFile(process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg", expected);
await chmod(binary, 0o755);
await fetchFile("LICENSE", GPL3);
if (expected.readme)
  await fetchFile("README", { source: `${STATIC}/${target}.README`, hash: expected.readme });
await writeFile(
  path.join(directory, "NOTICE.txt"),
  `Portfolio Studio includes FFmpeg (https://ffmpeg.org) as a separate program.
This build contains x264 and is licensed under the GNU General Public License; see LICENSE.
The build was taken from
${expected.source}
FFmpeg source: https://github.com/FFmpeg/FFmpeg
x264 source: https://code.videolan.org/videolan/x264
`,
);
