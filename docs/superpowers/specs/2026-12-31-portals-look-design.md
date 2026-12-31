# A new look for WEFIK HR and WEFIK Learning

Status: approved and live since 31 December 2026. Pictures: `2026-12-31-portals-look/`.

## Why

The owner does not love how hr.wefik.in and lms.wefik.in look. He wants them premium and clean, in the
spirit of Apple's and Google's platforms, and asked for both: Apple's calm with Google's colour.

## Goals

- Both portals look like one WEFIK product on computers and phones, in light and dark.
- The first screen tells people what to do next.
- Text is easy to read. Nothing important is smaller than 13 px.

## Not in this work

New HR features, changes to pay or leave rules, changes to who may see what, the wefik.in website and its portal.

It has failed if a page or action goes missing, a table gets harder to read, or the pages get slower.

## Approaches considered

1. Calm (Apple-like): white cards on soft grey, bold titles, colour only in small touches. Reads well, can feel plain.
2. Colourful (Google-like): green panels everywhere, slim icon bar. Friendly, busy next to big tables.
3. **Chosen: the mix.** The page of 1, the colour of 2 where it carries meaning.

Rolling out: change the shared colours, text and buttons first, then rebuild the main pages. Starting again
from nothing was rejected: 40,000 lines of working screens would have to be proved again.

## The look

- **Page:** soft grey `#f5f5f7`, white cards, 22 px corners, no borders and no shadows. Dark: `#121311` and `#1d1f1b`.
- **Text:** Google Sans Flex (free licence, served from our own site). Bold, tight titles of 30 to 40 px; text of 15 px;
  small text of 13.5 px. No typewriter labels, no all-capitals.
- **Main colour:** deep WEFIK green `#36560a` for the main button, lime `#a3e635` in dark mode. One main button per area.
  Orange goes. Red only for errors and for deleting.
- **Colour with a job:** each area has its own soft colour for its icons and labels, the same everywhere.
  People teal, Time amber, Leave blue, Learning green, Pay violet, Office slate, Reports rose.
- **Lime panel:** one per page at most, for the thing to do now ("Needs you", "Continue").
- **Shapes:** round buttons, chips and menu items.
- **Movement:** short and only as an answer to an action. None when the device asks for less movement.
- Dotted paper, corner marks, orange squares and the handwriting in the logo go. The WEFIK mark stays.

## HR

Menu: eight entries and Settings. Today's pages become tabs inside them. Every address stays the same, and the
rules for who sees which page are used as they are; an entry with no visible page is not shown.

| Entry | Tabs |
|---|---|
| Home | |
| People | Employees, Departments and roles |
| Time | Attendance, Overtime, Shifts, Roster |
| Leave | My leave, Requests, Calendar, Holidays, Policies |
| Learning | My learning, Courses, Paths, Rules, Question bank, Progress |
| Pay | Payroll, My payslips, My expenses, Expense approvals, Components, Templates, Pay settings |
| Office | Equipment, Meeting rooms |
| Reports | |
| Settings | Company, Work policy, Users, Roles, Custom fields, Billing, Audit log, API |

My profile, Account settings, the guide, the theme and Sign out are in the menu under the person's picture.
The super admin also has Companies. On phones a bottom bar has Home, the person's three main entries and More.

Home, by role:

- **HR and admins:** greeting by name; "Needs you" (leave, overtime, people without a salary, logins to create);
  who is in today; the week's attendance; notices and birthdays below. With nothing waiting: "Nothing needs you today."
- **Managers:** the same, for their team, with their own check-in on top.
- **Employees:** check in or out, leave left, next holiday, the course to continue.

Approve takes one click and then says what was approved. Decline asks for a reason, as today.

Rebuilt by hand: Home, Employees, employee profile, Attendance, Leave, All requests, Courses, sign-in.
All other pages take the new look through the shared parts, and each one is checked and corrected.

## Learning

- **Home:** greeting, the next lesson with one Continue button, then the courses, then certificates.
- **Course:** the course's seal, progress, lessons by module. Locked lessons say what opens them.
- **Lesson:** the player first and large, then what comes next. The player's rules do not change.
- **Quiz:** one question at a time, large answers, clear result. Scoring does not change.
- **Covers:** each course shows the seal from its certificate. Other courses get the general WEFIK seal.

## Checks before going live

- Every page of both portals photographed before and after: light, dark, 1440 px and 390 px. No sideways scrolling.
- Every page of the old menu can be reached in the new one, for each of the five roles.
- Text contrast of at least 4.5 to 1. Everything works by keyboard. Touch targets of 44 px on phones.
- The existing journeys pass again: assign a course to certificate; apply for leave to approval; add an employee.

## Order

1. Shared look in both portals. 2. Learning. 3. HR menu and Home. 4. The other rebuilt HR pages.
5. A pass over every remaining page. Each step goes live when it is complete and checked.
