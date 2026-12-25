import { spawn } from "node:child_process";
import { rm, stat } from "node:fs/promises";
import path from "node:path";

/** The one setting every clip gets (plan section 3.1, decision 13, not yet confirmed). */
export const VIDEO_SETTINGS = {
  longSide: 1280,
  fps: 30,
  crf: 23,
  preset: "slow",
  maxRate: "2500k",
  bufferSize: "5000k",
  audioRate: "128k",
} as const;

export interface VideoInfo {
  /** In seconds; 0 when the file does not say. */
  duration: number;
  codec: string;
  pixelFormat: string;
  hdr: boolean;
  audioCodec: string | null;
  /** False for no sound track and for a silent one, so Keep sound has nothing to keep. */
  hasSound: boolean;
}

export interface EncodeOptions {
  keepSound?: boolean;
  signal?: AbortSignal;
  /** Called with 0 to 1 while ffmpeg works. */
  onProgress?: (fraction: number) => void;
}

/** The ffmpeg that `scripts/fetch-ffmpeg.mjs` put in `directory`. */
export function ffmpegPath(directory: string): string {
  return path.join(directory, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
}

/** `file:` and the whitelist stop a name or a playlist from making ffmpeg open anything else. */
const input = (file: string) => ["-protocol_whitelist", "file", "-i", `file:${file}`];

function run(
  ffmpeg: string,
  args: string[],
  signal?: AbortSignal,
  onStdout?: (text: string) => void,
): Promise<{ code: number | null; log: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpeg, ["-hide_banner", "-nostdin", ...args], {
      signal,
      killSignal: "SIGKILL",
      windowsHide: true,
    });
    let log = "";
    let failure: Error | undefined;
    child.stderr.setEncoding("utf8").on("data", (text: string) => {
      log = (log + text).slice(-100_000);
    });
    child.stdout.setEncoding("utf8").on("data", (text: string) => onStdout?.(text));
    child.on("error", (error) => (failure = error));
    // Only "close" means the output file is free to delete, which Windows insists on.
    child.on("close", (code) => (failure ? reject(failure) : resolve({ code, log })));
  });
}

/** Reads what the rules need from ffmpeg's description of the file. */
export async function probeVideo(
  ffmpeg: string,
  file: string,
  signal?: AbortSignal,
): Promise<VideoInfo> {
  const unreadable = () => new Error(`${path.basename(file)} could not be read as a video`);
  const { log } = await run(ffmpeg, input(file), signal);
  const streams = log.split("\n").filter((line) => /^\s*Stream #\d+:\d+/.test(line));
  const video = streams.find((line) => / Video: /.test(line) && !line.includes("(attached pic)"));
  if (!video) throw unreadable();
  const description = video.slice(video.indexOf(" Video: ") + 8).replace(/\([^()]*\/ 0x\w+\)/, "");
  const [codec, pixelFormat] = description.split(/, (?![^()]*\))/);
  const time = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(log);
  const audio = streams.map((line) => / Audio: (\w+)/.exec(line)?.[1]).find(Boolean) ?? null;
  let hasSound = false;
  if (audio) {
    const volume = await run(
      ffmpeg,
      [...input(file), "-map", "0:a:0", "-af", "volumedetect", "-f", "null", "-"],
      signal,
    );
    if (volume.code !== 0) throw unreadable();
    // Digital silence measures about -91 dB.
    const peak = /max_volume: (-?[\d.]+|-inf) dB/.exec(volume.log)?.[1];
    hasSound = peak !== undefined && peak !== "-inf" && Number(peak) > -90;
  }
  return {
    duration: time ? Number(time[1]) * 3600 + Number(time[2]) * 60 + Number(time[3]) : 0,
    codec: codec.split(" ")[0],
    pixelFormat: pixelFormat?.split("(")[0] ?? "",
    hdr: /smpte2084|arib-std-b67/.test(video),
    audioCodec: audio,
    hasSound,
  };
}

/** Whether browsers play the picture as it is, so "Keep original" can be offered. */
export function canKeepOriginal(info: VideoInfo): boolean {
  return /^(h264|vp8|vp9)$/.test(info.codec) && /^yuvj?420p$/.test(info.pixelFormat);
}

/** The long side is capped without enlarging, and both sides stay even as 4:2:0 requires. */
const SCALE =
  `scale=w='if(gte(iw,ih),trunc(min(${VIDEO_SETTINGS.longSide},iw)/2)*2,-2)'` +
  `:h='if(gte(iw,ih),-2,trunc(min(${VIDEO_SETTINGS.longSide},ih)/2)*2)'`;

/**
 * Writes the smaller copy to `output`, which must be a new `.mp4`. Location and other hidden data
 * are dropped, and so is sound unless kept. The source is only read.
 */
export async function optimizeVideo(
  ffmpeg: string,
  source: string,
  output: string,
  options: EncodeOptions = {},
): Promise<void> {
  const info = await usable(ffmpeg, source, options.signal);
  const sound = options.keepSound && info.hasSound;
  const s = VIDEO_SETTINGS;
  await write(ffmpeg, source, output, info, options, [
    ...["-map", "0:V:0", "-vf", SCALE, "-fpsmax", String(s.fps)],
    ...["-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p"],
    ...["-preset", s.preset, "-crf", String(s.crf)],
    ...["-maxrate", s.maxRate, "-bufsize", s.bufferSize],
    ...(sound ? ["-map", "0:a:0", "-c:a", "aac", "-b:a", s.audioRate, "-ac", "2"] : []),
    ...["-movflags", "+faststart", "-f", "mp4"],
  ]);
}

/**
 * Copies the picture unchanged to `output`, still dropping hidden data, and sound unless kept.
 * VP8 and VP9 need a `.webm` output, H.264 an `.mp4`.
 */
export async function stripVideo(
  ffmpeg: string,
  source: string,
  output: string,
  options: EncodeOptions = {},
): Promise<void> {
  const info = await usable(ffmpeg, source, options.signal);
  if (!canKeepOriginal(info))
    throw new Error(`Some browsers cannot play the format of ${path.basename(source)}`);
  const mp4 = info.codec === "h264";
  const sound = options.keepSound && info.hasSound;
  const audio = !mp4 || info.audioCodec === "aac" ? ["copy"] : ["aac", "-b:a", "128k", "-ac", "2"];
  await write(ffmpeg, source, output, info, options, [
    ...["-map", "0:V:0", "-c:v", "copy"],
    ...(sound ? ["-map", "0:a:0", "-c:a", ...audio] : []),
    ...(mp4 ? ["-movflags", "+faststart", "-f", "mp4"] : ["-f", "webm"]),
  ]);
}

async function usable(ffmpeg: string, source: string, signal?: AbortSignal): Promise<VideoInfo> {
  const info = await probeVideo(ffmpeg, source, signal);
  // Converting HDR colors is untested, and without it the clip looks washed out.
  if (info.hdr) throw new Error(`${path.basename(source)} is an HDR clip, which is not supported`);
  return info;
}

async function write(
  ffmpeg: string,
  source: string,
  output: string,
  info: VideoInfo,
  { signal, onProgress }: EncodeOptions,
  args: string[],
): Promise<void> {
  // Checked first, so the cleanup below can never remove a file that was already there.
  if (await stat(output).catch(() => null))
    throw new Error(`${path.basename(output)} already exists`);
  let done = false;
  try {
    const { code } = await run(
      ffmpeg,
      [
        ...["-n", "-progress", "pipe:1", "-nostats"],
        ...input(source),
        ...["-map_metadata", "-1", "-map_chapters", "-1"],
        ...args,
        `file:${output}`,
      ],
      signal,
      (text) => {
        const time = [...text.matchAll(/out_time_us=(\d+)/g)].at(-1)?.[1];
        if (time && info.duration)
          onProgress?.(Math.min(1, Number(time) / 1_000_000 / info.duration));
      },
    );
    if (code !== 0) throw new Error(`${path.basename(source)} could not be converted`);
    done = true;
  } finally {
    if (!done) await rm(output, { force: true });
  }
}
