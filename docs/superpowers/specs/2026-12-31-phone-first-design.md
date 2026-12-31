# WEFIK HR and Learning, phone first

Status: approved by the owner ("Approve and build"), built and live.

**Why.** Telecallers, interns and contract staff work remotely and own only a phone. HR must know they are really working before paid hours start.

**Goals.** The whole workday from a phone: clock in, pause, clock out, leave, payslips, learning. HR and admin decide per person which checks apply, and can answer from their own phone.
**Not goals.** Store apps, face matching, GPS tracking, screen monitoring.
**Must never happen.** Hours credited for time paused; one employee clocking in another; a photo visible to colleagues; a phone user sent to "a computer".

**Approaches.** (1) Improve the current sites and make them installable: chosen, one code base, no store accounts. (2) Android and iPhone apps: dearer to build and update, little extra. (3) A separate small clock-in site: quick, but a third place to sign in.

## Rules (photos at clock-in and clock-out and the pause button are on for everybody; the rest is off)
- Fields: permission to start (none, daily code, HR approval), photo at clock-in, photo at clock-out, pause button, end-of-day note.
- Set for everyone, an employment type, a department or one person. The most precise setting wins, field by field: person, department, type, everyone.
- Photos can be paused for one person (today, 7 or 30 days, then they return) or stopped.
- Only ORG_ADMIN and HR_MANAGER set rules, create codes and approve. Nobody but an ORG_ADMIN may do it for themselves.
- Code: 6 digits, one person, 15 minutes, one use, five wrong tries end it, stored hashed. Approval: valid 60 minutes. One permission a day; a second clock-in the same day needs none.

## Time
- The server counts. Pausing stops the count; paused time is not work. Required hours are the shift's minimum hours.
- A forgotten clock-out is closed at the shift's end (or at the pause) and marked "needs checking" until HR confirms or changes it.
- A reminder goes out 30 minutes after the shift's end.

## Photos
- Front camera, live only, reduced on the phone. JPEG/WebP/PNG up to 3 MB. Seen by HR, admin, the person's manager and the person. Kept as private pictures in Cloudinary only, for the day itself and three more days.

## Also
Live board for HR; "Fix my time" (also for a day without a record); installable app with alerts (iPhone: after adding to the home screen); all HR and Learning pages comfortable at 360 to 430 px: 44 px targets, lists instead of wide tables, dialogs from the bottom.
