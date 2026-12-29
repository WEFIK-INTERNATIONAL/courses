# Sample Lesson 5.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce lesson 5.2 "Your first 20 seconds" as a captioned 1080p video with its quiz and task, using a method the other 29 lessons can reuse.

**Architecture:** One lesson folder holds the words; `engine/` turns words and audio lengths into a timeline. A web page draws any moment of that timeline on request, Chromium captures it frame by frame, and FFmpeg joins frames and sound.

**Tech Stack:** Node 22, GSAP 3.15.1, Three.js 0.188.0, Playwright (preinstalled), FFmpeg 6, Blender 5.3.1 (`bpy`), ElevenLabs.

**Spec:** docs/superpowers/specs/2026-12-29-telecaller-course-design.md

## Global Constraints

- 1920x1080, 30 frames a second, MP4. Videos are not stored in git.
- Colours: #151413, #FBF8F3, #A3E635, #51731A. Fonts: Geist, JetBrains Mono. Official logo. No stock photos.
- Simple Indian English. One narrator, who also voices the caller, and a second voice for the business owner.
- Only facts published on wefik.in. No prices, no real client data. The shop in the lesson is invented and labelled as an example.
- The bottom 130 px stay empty, for the player's captions.

## Review Focus

1. A line whose audio is missing: the build stops and names the line; it never makes a silent gap.
2. A replaced voice clip with a different length: every later scene and caption moves with it.
3. A long caption: split at 84 characters or less, never cut mid-word.
4. Text running off screen or into the caption area: the layout check fails and names the element.
5. A quiz answer index outside its options: the lesson check fails.

### Task 1: Lesson words, timing, captions and checks

**Files:** Create `lessons/5.2-first-20-seconds/lesson.json`, `engine/lesson.mjs`, `engine/captions.mjs`; Test `tests/engine.test.mjs`

**Interfaces — Produces:**
- `validateLesson(lesson) -> string[]` (problems; empty is good)
- `buildTiming(lesson, clips) -> { duration, scenes: {id:{start,end}}, lines: {id:{start,end,speaker,text,words}} }`; `clips` is `{lineId:{duration,words?}}`
- `buildCues(timing) -> {start,end,text}[]`, `toVtt(cues) -> string`

- [ ] Write tests: missing clip throws with the line id; a clip 2 s longer moves the next line and total by 2 s; cues are at most 84 characters, in order and rejoin to the original words; bad quiz index is reported; the real lesson has no problems
- [ ] Run `node --test tests/`; expect failure (modules missing)
- [ ] Implement, run again, expect pass; commit

### Task 2: Sound

**Files:** Create `engine/voice.mjs`, `engine/audio.mjs`

**Interfaces — Produces:** `loadClips(dir, lesson) -> clips` (reads `audio/<id>.mp3`, else `audio/temp/<id>.wav`, and `audio/<id>.json` for word times); `node engine/audio.mjs <lessonDir>` writes `build/audio.wav` and `build/timing.json`

- [ ] Temporary voice for missing lines, ring and hang-up tones made with FFmpeg, mix at the times from `buildTiming`
- [ ] Check: `build/audio.wav` length equals `timing.duration` within 0.05 s; commit

### Task 3: Picture

**Files:** Create `engine/stage.html`, `engine/stage.css`, `engine/stage.mjs`, `engine/characters.mjs`, `engine/server.mjs`, `lessons/5.2-first-20-seconds/scenes.mjs`, `blender/intro.py`

**Interfaces — Produces:** `window.ready` (promise) and `window.seek(seconds)`; the same time always draws the same picture

- [ ] Blender logo intro, rendered to numbered images
- [ ] Seven scenes: hook, title and idea, wrong call, right call, four steps, "I'm busy", recap and task
- [ ] Look at a contact sheet of every scene and fix what looks wrong; commit

### Task 4: Render and verify

**Files:** Create `engine/render.mjs`, `engine/check-layout.mjs`

- [ ] `check-layout`: at the end of each line, visible text is inside the frame and above y=950
- [ ] Render in four parallel parts, join, add sound
- [ ] Check with ffprobe: 1920x1080, 30 fps, picture and sound lengths match within 0.1 s; commit

### Task 5: LMS package

**Files:** Create `lessons/5.2-first-20-seconds/lms.md`, `README.md`

- [ ] Title, description, quiz with answers, task and pass mark ready to paste; how to rebuild a lesson
- [ ] Send the draft to the owner. After the real voice is added, rebuild and send again
