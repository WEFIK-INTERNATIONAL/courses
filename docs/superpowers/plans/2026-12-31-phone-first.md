# Phone-first plan

Spec: ../specs/2026-12-31-phone-first-design.md. Code: wefik-hub. Tests first for every server rule.

- [x] 1 Time: `workedSeconds(rec,end)`, `workedMinutes` with pauses; columns paused_at, break_sec, worked_sec, needs_review, photos, day_note, reminded_at
- [x] 2 Rules: `resolveClockRule(rules, person)`; table clock_rules; HR endpoints
- [x] 3 Permission: `ClockPermitService` ask, createCode, decide, use; table clock_permits
- [x] 4 Clock service: status, in, pause, resume, out, board, photo, confirmHours; close the clock-in-by-email hole; auto clock-out marks for review; reminder; photo clean-up
- [x] 5 Fix my time for a missing day
- [x] 6 Alerts: push subscriptions, sent with every notification
- [x] 7 HR screens: clock card and sheets, rules page, board, requests on Home, time page
- [x] 8 Install: manifest, icons, service worker (no caching of pages)
- [x] 9 Every HR page on a phone; publish steps 1 to 9
- [x] 10 Learning on a phone; publish

Review focus: midnight and night shifts; two taps at once; clock-out while paused; a rule switched on while someone is working; a lost connection during the photo.
