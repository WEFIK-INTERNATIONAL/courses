# WEFIK telecaller course: design

Status: waiting for owner approval. Date: 2026-12-29.

"Decided" marks what the owner chose. "Proposed" marks a call made while writing this, open to correction.

## Why

WEFIK hires telecallers, sales executives and pre-sales callers, and most are freshers. They do not know what to do,
how to use WEFIK's tools, how to stay secure, how to find clients or how to approach them. A course in the LMS should
teach this the same way every time, without a senior person training each hire (that last reason is our reading).

## Goals

- **Decided:** the telecaller's job ends when a meeting is booked and handed over.
- **Decided:** lessons are animated motion graphics, watched inside lms.wefik.in.
- After the course a fresher can work a day from the leads sheet, make a safe and polite call, handle common
  objections, book a meeting and write a handover note.
- A lesson can be corrected by editing text and rendering again.

## Not in this project

- Closing, pricing, proposals and negotiation. These belong to a later sales executive track.
- The restyled LMS player. It is a separate project and needs the LMS source code. Until then, lessons play in the
  LMS's existing YouTube player, which already tracks 90% watched.
- Hindi and Bengali versions. The format must allow them later.

## What would make it a failure

- Long lectures, or animation that decorates without explaining.
- Teaching steps that differ from the real leads sheet.
- Invented prices, results or client claims. Only facts published on wefik.in or confirmed by the owner are used.
- Real client data, phone numbers, passwords or internal links on screen.

## Constraints

- YouTube videos are **Unlisted**. Private videos play only for invited Google accounts, not for LMS learners. Anyone
  holding an Unlisted link can watch, so videos contain nothing confidential.
- The `courses` repository is public today. Internal scripts wait until it is private.
- The ElevenLabs account is on the free plan (10,000 credits a month). That is enough for a sample. The full course
  needs a paid plan, which also settles commercial usage rights.
- The LMS supports YouTube lessons, documents, quizzes, assignments with trainer review, final assessments and
  certificates. The course uses these and adds no new LMS features.

## Approaches considered

| Approach | Trade-off | Result |
|---|---|---|
| Motion graphics made with code, plus a few Blender scenes | Consistent and easy to update; less personal than a face | **Picked by the owner** |
| Full Blender 3D animation | Most cinematic; slowest to make and hardest to change | Not picked |
| Presenter on camera with graphics | Most human; every change means filming again | Not picked |

## Curriculum (proposed)

30 lessons of 3 to 5 minutes. Each teaches one skill and ends with a short quiz or task.

1. **Welcome to WEFIK:** 1.1 Who we are and who we help. 1.2 Our services in plain words. 1.3 Your role, and where it
   ends.
2. **Your tools and your day:** 2.1 Tour of the leads sheet. 2.2 Follow-ups Due comes first. 2.3 Reviewing a lead.
   2.4 Logging every call. 2.5 A full day from start to finish.
3. **Staying safe:** 3.1 Passwords and two-step login. 3.2 Spotting scams and fake messages. 3.3 Protecting client
   data. 3.4 Do Not Disturb checks and Do Not Contact.
4. **Finding clients:** 4.1 What a good lead looks like. 4.2 No website and weak website. 4.3 Two-minute research
   before a call. 4.4 Finding more leads the right way.
5. **The call:** 5.1 Voice, pace and confidence. 5.2 Your first 20 seconds. 5.3 Questions that open people up.
   5.4 Listening and taking notes. 5.5 Explaining value without jargon. 5.6 What never to promise.
6. **Objections and follow-up:** 6.1 "Not interested". 6.2 "Send me details". 6.3 "Too costly" and "we already have
   someone". 6.4 Following up on WhatsApp and email.
7. **Booking and handover:** 7.1 Asking for the meeting. 7.2 Confirming and preventing no-shows. 7.3 The handover note.
8. **Final assessment:** 8.1 A complete call from start to finish, then the final quiz and mock call.

Lessons use the sheet's own words: outcomes such as "Busy - call back", "Meeting set" and "Asked not to contact", and
the lead status "Meeting Set" as the handover point. Do Not Disturb and calling rules are checked against current TRAI
sources when 3.4 is written.

**Passing (proposed):** 80% in each module quiz and the final quiz, and a recorded mock call reviewed by a trainer. The
mock call is an LMS assignment: the learner submits a link to the recording, plus a handover note.

## Lesson format (proposed)

1. Hook: a real situation, about 15 seconds.
2. The one idea.
3. A wrong call and a right call, side by side.
4. Steps to copy.
5. Recap and the task.

- **Look:** WEFIK's published style. Near-black #151413, cream #FBF8F3, lime #A3E635, deep green #51731A, Geist and
  JetBrains Mono, the official logo. No stock photos.
- **Characters:** a simple caller and business owner, drawn in code and reused throughout.
- **Voice:** simple Indian English, one narrator plus a second voice for the business owner.
- **Captions:** English captions on every lesson. Key words are also shown on screen for noisy offices.
- **Tool lessons:** a rebuilt sheet or a screen recording, always with dummy data.

## How it is made (proposed)

- Each lesson is one folder: a script file (narration, on-screen text, scene timing), its quiz and its task.
- Scenes are web pages animated with GSAP and Three.js. Each frame is drawn at an exact time, captured in Chromium and
  joined with FFmpeg, so the same script always gives the same video.
- Narration comes from ElevenLabs. Its real length sets the scene timing. Audio is saved, so only changed lines are
  generated again.
- Blender is used for the intro and up to seven module openers. If it is too slow in the cloud, those use Three.js.
- Output: 1920x1080, 30 frames a second, MP4, plus captions, thumbnail, title and description. Videos are not stored
  in git.
- Automatic checks: every line has narration and a caption, text stays inside the safe area, audio and video lengths
  match, and quiz answers are valid.

## Order of work

1. **Sample lesson, 5.2 "Your first 20 seconds".** Script, voice, video, captions, quiz and task. It must also show the
   production method works, and it gives the real time and voice cost per lesson. **The owner approves it before
   anything else is made.**
2. Modules 1 to 3, since a new hire needs these before the first call. Scripts are approved before voice is paid for.
3. Modules 4 to 8.
4. The owner uploads videos as Unlisted. LMS entries are made from the prepared titles, links and quizzes. One real new
   hire tries the course and we fix what confuses them.
5. Later projects: the LMS player, the sales executive track, other languages.

## Needed from the owner

Only the first item affects the sample lesson.

1. Hindi or Bengali first, if English does not suit the hires.
2. Who receives a booked meeting, and which calendar or link is used (lessons 7.1 to 7.3).
3. What a caller may say when asked about price (6.3). Until told otherwise: "it depends on what you need, and our
   specialist will explain it in the meeting."
4. Who reviews mock calls.
5. The `courses` repository made private, before module scripts are written.
6. A paid ElevenLabs plan, after the sample is approved.

## Left to the builder

Scene layouts, animation details, file names, exact wording of scripts and quizzes, and voice choice, all within the
rules above and shown to the owner through the sample.
