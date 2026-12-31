# HR portal: notices, days off, events, vault, notepad, jobs and referrals

Status: approved by the owner ("Approve and build").

**Why.** Remote staff and interns should find news, days off, their files and open jobs in one place, on a phone, without asking around.

**Approaches for recruiting.** (1) HR reads and changes the candidate list that wefik.in already keeps: chosen, one list. (2) A second list in HR: the two would disagree. (3) Move everything to HR: rebuilds the website's careers portal for nothing.

## Step 1: notices, holidays, events
- Notice: title, text, up to 5 pictures or files, link, pinned, important (asks "I have read this"), audience (everyone, department, kind of staff, people), end date, poll with 2 to 6 answers (one per person, can be changed until it ends, names not shown). HR sees who has read it. HR writes; everybody in the audience reads.
- Holidays: everybody sees the year. Optional holidays: HR sets how many a person may choose per year; choosing one makes that day off for that person (attendance, leave and clock-in follow), possible until the day before.
- Events: title, text, start, end, place or link, audience, "I'm coming" / "not coming", reminder one hour before. One calendar shows holidays, events, own leave, birthdays.

## Step 2: vault and notepad
- Vault items: password, link, document, note. Own items: only the person. Company items: added by HR for a person, department, kind of staff or everyone; readable by them, changed by HR only. HR never sees that a person has own items, nor what they are.
- Everything but the title is encrypted (AES-256-GCM, a key per item, wrapped by a key derived from the server secret). Files are encrypted before they go to Cloudinary. 10 MB a file, 100 MB a person.
- Showing a password or opening a file needs the login password again, valid for 10 minutes on that device. Each opening of a company item is logged for HR.
- Leaving: company items stop being shown as soon as the employee is separated or inactive.
- Notepad: title, text with tick boxes, colour, pin, search; saves by itself; private, encrypted.

## Step 3: jobs, referrals, Ask HR, first days
- Open jobs come from wefik.in. A person shares a personal link (`?ref=` code) or enters a friend's details after confirming the friend agreed. The application is stored on the website, marked with who referred it.
- The person sees only the stage: applied, in review, interview, hired, not chosen. HR sees and moves candidates.
- Reward per job, set by HR; due when hired; HR marks it paid.
- Ask HR: private questions with a topic, answers as a conversation, open or solved.
- First days: a checklist HR keeps; every new joiner gets a copy; both see the progress.

**Must never happen.** HR opening a person's own vault or notes; a candidate's contact details shown to colleagues; vault content in logs, notices or the audit trail; two candidate lists.
