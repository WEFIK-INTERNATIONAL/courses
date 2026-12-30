// Usage: node catalog/build.mjs    writes catalog/courses.json from the outlines below.
// A lesson is "Title | what the learner can do afterwards". Lessons with a folder in lessons/ are marked ready.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const outlines = [
  {
    code: 'TC', slug: 'telecaller', title: 'Telecaller & Pre-Sales', certificate: 'Certified Pre-Sales Telecaller', accent: '#51731A', emblem: 'phone',
    audience: 'New telecallers and pre-sales callers', summary: 'From the first day to booking meetings with confidence.', final: 'A recorded mock call and a handover note, reviewed by a trainer',
    modules: [
      ['Welcome to WEFIK', ['Who we are and who we help | Explain WEFIK in two sentences', 'Our services in plain words | Match a business problem to a service', 'Your role, and where it ends | Know when to hand over']],
      ['Your tools and your day', ['Tour of the leads sheet | Find any lead and read its status', 'Follow-ups Due comes first | Call back everyone you promised', 'Reviewing a lead | Approve only what you could confirm', 'Logging every call | Choose the right outcome every time', 'A full day from start to finish | Plan a working day']],
      ['Staying safe', ['Passwords and two-step login | Protect your work accounts', 'Spotting scams and fake messages | Stop and report a suspicious message', 'Protecting client data | Share information only the approved way', 'Do Not Disturb and Do Not Contact | Check a number before calling it']],
      ['Finding clients', ['What a good lead looks like | Pick the leads worth calling first', 'No website and weak website | Describe the opportunity truthfully', 'Two-minute research before a call | Find one true reason to call', 'Finding more leads the right way | Add leads without guessing']],
      ['The call', ['Voice, pace and confidence | Sound clear and calm', 'Your first 20 seconds | Earn the next minute', 'Questions that open people up | Learn what the business needs', 'Listening and taking notes | Write notes a colleague can use', 'Explaining value without jargon | Explain a service in one simple sentence', 'What never to promise | Stay honest about price, time and results']],
      ['Objections and follow-up', ['“Not interested” | Reply politely and know when to stop', '“Send me details” | Turn a brush-off into a next step', '“Too costly” and “we already have someone” | Respond without arguing', 'Following up on WhatsApp and email | Write a short, useful follow-up']],
      ['Booking and handover', ['Asking for the meeting | Offer two clear time slots', 'Confirming and preventing no-shows | Confirm a meeting properly', 'The handover note | Hand over everything the next person needs']],
      ['Final assessment', ['A complete call from start to finish | Put every skill together']],
    ],
  },
  {
    code: 'SE', slug: 'sales-executive', title: 'Sales Executive', certificate: 'Certified Sales Executive', accent: '#1F5C57', emblem: 'handshake',
    audience: 'Sales executives who take over after a meeting is booked', summary: 'Run the meeting, write the proposal and close honestly.', final: 'A recorded role-play meeting and a written proposal', needs: 'Telecaller & Pre-Sales',
    modules: [
      ['Before the meeting', ['Reading a handover note | Prepare from a colleague’s notes', 'Researching the client | Arrive knowing their business', 'Planning the meeting | Set one goal for the meeting']],
      ['The meeting', ['Opening and agenda | Start on time and with purpose', 'Finding the real problem | Ask until the need is clear', 'Showing the right work | Choose examples that fit the client', 'Agreeing the next step | Never leave without one']],
      ['The proposal', ['From problem to scope | Write what is included and what is not', 'Presenting the price | State the price calmly', 'Timelines you can keep | Check with the team before promising']],
      ['Closing', ['Answering final doubts | Handle price, trust and timing', 'Negotiating fairly | Trade, do not just discount', 'Agreement and advance | Start work the approved way', 'Handing over to delivery | Pass on every promise made']],
      ['Final assessment', ['A deal from start to finish | Put every skill together']],
    ],
  },
  {
    code: 'MK', slug: 'marketing-executive', title: 'Marketing Executive', certificate: 'Certified Marketing Executive', accent: '#A8501F', emblem: 'megaphone',
    audience: 'New marketing executives', summary: 'Reach the right businesses and measure what works.', final: 'A one-month campaign plan for an example business',
    modules: [
      ['Foundations', ['What marketing does at WEFIK | Connect marketing to sales', 'Knowing the audience | Describe one ideal client', 'The WEFIK brand | Use the logo, colours and tone correctly']],
      ['Content', ['Ideas people care about | Plan a month of posts', 'Writing clear captions | Write for busy owners', 'Designing simple posts | Make a clean on-brand post']],
      ['Channels', ['Social media basics | Post and reply professionally', 'Google Business Profile | Set up a complete profile', 'Search basics | Explain how people find a business', 'Email and WhatsApp with permission | Message people who agreed to it']],
      ['Results', ['Numbers that matter | Read reach, enquiries and cost', 'Your weekly report | Report honestly in one page']],
      ['Final assessment', ['Your first campaign | Plan, run and report']],
    ],
  },
  {
    code: 'CS', slug: 'cyber-safety', title: 'Cyber Safety for Everyone', certificate: 'Certified in Workplace Cyber Safety', accent: '#2C4A7C', emblem: 'shield',
    audience: 'Every WEFIK team member', summary: 'Protect our clients, our accounts and yourself.', final: 'A practical test with ten realistic messages',
    modules: [
      ['Your accounts', ['Strong passwords and password managers | Stop reusing passwords', 'Two-step login | Turn it on everywhere', 'Sharing access safely | Give access without sending a password']],
      ['Spotting attacks', ['Fake emails and links | Check before you click', 'Fake calls, OTP and payment scams | Never share a code', 'Fake clients and files | Open unknown files safely']],
      ['Everyday habits', ['Your phone and laptop | Lock, update and back up', 'Client data | Keep, share and delete it properly', 'Using AI tools safely | Know what not to paste']],
      ['When something goes wrong', ['Report it fast | Know who to tell and what to say', 'Final test: spot the danger | Prove you can protect the team']],
    ],
  },
  {
    code: 'CC', slug: 'client-communication', title: 'Client Communication', certificate: 'Certified in Client Communication', accent: '#6B2F52', emblem: 'chat',
    audience: 'Anyone who talks to clients', summary: 'Clear, calm and professional in every message and call.', final: 'Three written replies and one recorded call',
    modules: [
      ['Writing', ['Clear emails | Get one point across', 'Professional WhatsApp | Be quick without being careless', 'Giving updates | Tell clients before they ask']],
      ['Speaking', ['Running a client call | Keep a call short and useful', 'Listening for the real request | Confirm what they mean', 'Saying no politely | Protect the project and the relationship']],
      ['Difficult moments', ['Late work | Own it and give a new date', 'An unhappy client | Calm the situation and fix it', 'Asking for payment | Remind firmly and kindly']],
      ['Final assessment', ['One week with a client | Put every skill together']],
    ],
  },
];

const root = fileURLToPath(new URL('..', import.meta.url));
const ready = new Map(readdirSync(`${root}/lessons`).filter((d) => existsSync(`${root}/lessons/${d}/lesson.json`)).map((d) => {
  const lesson = JSON.parse(readFileSync(`${root}/lessons/${d}/lesson.json`, 'utf8'));
  return [`${lesson.course}-${lesson.id}`, d];
}));

const courses = outlines.map((c) => {
  const modules = c.modules.map(([title, lessons], m) => ({
    title,
    lessons: lessons.map((text, l) => {
      const [name, goal] = text.split(' | ');
      const id = `${m + 1}.${l + 1}`;
      const folder = ready.get(`${c.code}-${id}`);
      return { id, title: name, goal, status: folder ? 'ready' : 'planned', ...(folder ? { folder } : {}) };
    }),
  }));
  return { ...c, passPercent: 80, watch: 'full', order: 'in sequence', lessonCount: modules.flatMap((m) => m.lessons).length, modules };
});

writeFileSync(`${root}/catalog/courses.json`, `${JSON.stringify(courses, null, 2)}\n`);
for (const c of courses) console.log(`${c.code}  ${c.title}: ${c.modules.length} modules, ${c.lessonCount} lessons, ${c.modules.flatMap((m) => m.lessons).filter((l) => l.status === 'ready').length} ready`);
