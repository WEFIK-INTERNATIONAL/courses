# WEFIK courses

Animated training lessons for WEFIK's LMS. The design is in
[docs/superpowers/specs](docs/superpowers/specs/2026-12-29-telecaller-course-design.md).

This repository is public today. Do not add client data, prices, passwords or internal links.

## Make a lesson

You need Node 22, FFmpeg, espeak-ng (drafts only) and Playwright with Chromium.

```bash
npm install
```

```bash
npm test
```

Record several lines in one go with the voice service, then cut the recording into one clip per line. This needs Python
with `numpy` and `pocketsphinx`.

```bash
python engine/split.py lessons/5.2-first-20-seconds recording.mp3 n2,n3,n4
```

Build the sound and timing. `--draft` fills missing lines with a computer voice; leave it out for the final version, so
a missing line stops the build.

```bash
node engine/audio.mjs lessons/5.2-first-20-seconds --draft
```

Check that no text is cut off or overlapping:

```bash
node engine/check-layout.mjs lessons/5.2-first-20-seconds
```

Make the video. It is saved in the lesson's `build/` folder, which is not stored in git.

```bash
node engine/render.mjs lessons/5.2-first-20-seconds
```

Make the YouTube thumbnail:

```bash
node engine/thumbnail.mjs lessons/5.2-first-20-seconds
```

## Where things are

- `catalog/`: every course, module and lesson. Edit `build.mjs`, then run `npm run catalog`. A lesson turns "ready" when
  its folder exists in `lessons/`.
- `player/`: the no-skip player with questions, the course pages, and how to add it to the LMS.
- `certificates/`: one certificate per course. See below.

- `lessons/<id>/lesson.json`: every spoken word, the quiz and the task. Change words here.
- `lessons/<id>/scenes.mjs`: what is on screen.
- `lessons/<id>/audio/`: one real voice clip per line (`n1.mp3`), with word times (`n1.json`).
- `lessons/<id>/lms.md`: text to paste into YouTube and the LMS.
- `engine/`: shared timing, captions, sound, characters (`characters.mjs`), places (`sets.mjs`) and rendering.
- `assets/music.flac`: original background music, made by `engine/music.py`. No licence is needed.
- `blender/intro.py`: makes the logo intro in `assets/intro/`. Needs the `bpy` Python package.

## Upload to YouTube

`youtube/youtube.mjs` uploads a finished lesson as Unlisted, adds its captions, then checks that YouTube really kept it
Unlisted. It refuses lessons that still have a temporary voice. Keys are read from `~/.config/wefik/youtube.json`
(`clientId`, `clientSecret`). Never put them in this repository.

```bash
node youtube/youtube.mjs link
```

```bash
node youtube/youtube.mjs finish "<the address the browser ends on>"
```

```bash
node youtube/youtube.mjs upload lessons/5.2-first-20-seconds
```

## Certificates

Print a sample for every course into `certificates/samples/`:

```bash
node certificates/certificate.mjs samples
```

Make one for a learner. The LMS server can do the same by importing `certificateHtml` or `printCertificates`.

```bash
node certificates/certificate.mjs make TC "Learner Name" 2026-12-30 WFK-TC-2026-000001 https://lms.wefik.in/verify/WFK-TC-2026-000001 out.pdf
```
