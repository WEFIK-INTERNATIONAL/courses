# WEFIK lesson player

Try it here: `npm run player`, then open the address it prints. The lesson video must be rendered or uploaded first.

## What it does

- Uses our own controls. YouTube's controls, keyboard shortcuts and full-screen button are off.
- The learner can go back, but not ahead, and cannot change the speed. It pauses when they leave the tab.
- Remembers where they stopped.
- Opens the questions only after the whole video. The pass mark comes from the lesson (80%).
- Removes YouTube before the questions, so no other videos are suggested.

## Put it in lms.wefik.in

1. Copy `wefik-player.js`, `sources.js`, `gate.js` and `WefikPlayer.tsx` into the LMS. No new packages are needed. The
   LMS's security rules already allow YouTube.
2. Use `<WefikPlayer>` on the lesson page in place of the current YouTube box.
3. `onProgress` gives `segments`, `positionSec` and `durationSec`, the same fields the LMS already sends.
4. On the server, change "watched 90%" to the full video, and open the quiz only when the server's own record says the
   video was watched. **The browser can be tampered with, so the server must decide.**
5. Give `checkQuiz` a server call, and leave `answer` and `why` out of the lesson sent to the browser.

## Limits to know about

- An Unlisted video can be watched on YouTube by anyone who gets its link. It is hidden, not locked.
- YouTube's rules for embedded players limit how far its player may be changed. This player does not cover the video, but
  clicks on it are switched off. Read YouTube's API terms before a public launch. A paid video host that locks
  videos to your site removes both limits.
