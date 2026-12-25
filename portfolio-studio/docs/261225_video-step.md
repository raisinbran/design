# Video step: encoder

Date: 2026-12-25. Part of pull request 11 in the [overhaul 4.0 plan](../../docs/overhaul-4.0/261224_overhaul-plan.md), section 3.1.

## What exists

- `scripts/fetch-ffmpeg.mjs` (`npm run ffmpeg`) downloads one pinned build into `vendor/ffmpeg/` and checks each file's SHA-256: `ffmpeg-static` b6.1.1 for Windows x64 and Linux x64, and `jellyfin-ffmpeg` 8.1.3-2 for Apple silicon. `npm test`, `package` and `make` run it, and packaging copies the folder to `resources/ffmpeg/` with its licence.
- `backend/video/encode.ts` probes a clip, makes the smaller copy (`optimizeVideo`) or keeps the picture (`stripVideo`), with Keep sound, progress and cancel. Nothing in the app calls it yet.

The plan named `ffmpeg-static` for all three. Its Apple silicon file (FFmpeg 6.0) is built with `--enable-nonfree`, which makes it unlawful to pass on, so it is not used.

## Not confirmed

The picture setting is the plan's recommendation for decision 13: long side at most 1280 px, at most 30 frames a second, CRF 23, preset `slow`, peak 2.5 Mbit/s. `VIDEO_SETTINGS` is the one place to change it.

HDR clips are refused. Converting their colors needs a real phone clip to test.

## Left for after the Projects screen

The import window, `.mov` import, size and length limits, a queue for more than one clip, stopping ffmpeg when Studio closes, the site's sound button, playback inside Studio, the manual, the glossary and the About text.

## Before the first release with ffmpeg

The release workflow attaches FFmpeg's source. It does not yet attach the source of x264 and the other libraries built into these programs, which the GPL also asks for. Do not tag a release until it does.
