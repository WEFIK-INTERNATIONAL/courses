import gsap from 'gsap';

const root = document.querySelector('#stage');
const dir = new URLSearchParams(location.search).get('lesson');
const load = (path) => fetch(`/${dir}/${path}`).then((r) => r.json());

/** Everything a lesson's scenes need to draw themselves against the clock. */
function makeKit(lesson, timing) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.6 } });
  const everyFrame = [];
  const line = (id) => timing.lines[id];

  const scene = (id, html) => {
    const el = document.createElement('section');
    el.className = 'scene';
    el.id = id;
    el.innerHTML = html;
    root.append(el);
    const { start, end } = timing.scenes[id];
    everyFrame.push((t) => { el.style.visibility = t >= start && t < end ? 'visible' : 'hidden'; });
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'none' }, start);
    tl.to(el, { opacity: 0, duration: 0.3, ease: 'none' }, end - 0.3);
    return { el, start, end, $: (s) => el.querySelector(s), $$: (s) => [...el.querySelectorAll(s)] };
  };

  /** When a word is spoken. `nth` picks between repeats. */
  const word = (id, text, nth = 0) => {
    const clean = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
    const hit = line(id).words.filter((w) => clean(w.text) === clean(text))[nth];
    if (!hit) throw new Error(`"${text}" is not in line ${id}`);
    return line(id).start + hit.start;
  };

  const show = (el, at, from = { y: 36 }) => tl.fromTo(el, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1 }, at);
  const hide = (el, at) => tl.to(el, { opacity: 0, duration: 0.3 }, at);

  /** Speech bubble whose words light up as they are said. */
  const bubble = (el, id) => {
    const l = line(id);
    el.innerHTML = l.words.map((w) => `<i>${w.text}</i>`).join(' ');
    show(el, l.start - 0.15, { y: 20, scale: 0.94 });
    [...el.children].forEach((w, i) => tl.to(w, { opacity: 1, duration: 0.12, ease: 'none' }, l.start + l.words[i].start));
  };

  /** Moves mouths and blinks. `lineIds` are the lines this person says. */
  const person = (el, lineIds) => {
    const mouth = el.querySelector('.mouth');
    const smile = el.querySelector('.smile');
    const offset = lineIds[0].charCodeAt(0);
    everyFrame.push((t) => {
      const said = lineIds.map(line).find((l) => t >= l.start && t < l.end);
      const inWord = said?.words.some((w) => t - said.start >= w.start && t - said.start < w.end - 0.03);
      const open = inWord ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + Math.sin(t * 7))) : 0;
      mouth.setAttribute('ry', 13 * open);
      smile.style.opacity = open ? 0 : 1;
      const blink = (t + offset) % 3.7 < 0.13 ? 0.1 : 1;
      el.querySelectorAll('.eye').forEach((e) => e.setAttribute('ry', 10 * blink));
      el.style.transform = `translateY(${Math.sin(t * 1.6 + offset) * 4}px)`;
    });
  };

  return { gsap, tl, timing, line, scene, word, show, hide, bubble, person, everyFrame, lesson };
}

window.ready = (async () => {
  const [lesson, timing, { default: scenes }] = await Promise.all([
    load('lesson.json'), load('build/timing.json'), import(`/${dir}/scenes.mjs`),
  ]);
  const kit = makeKit(lesson, timing);
  await scenes(kit);
  await Promise.all(['550 40px "Geist Variable"', '500 40px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  window.timing = timing;
  window.seek = async (t) => {
    kit.tl.time(t);
    for (const draw of kit.everyFrame) await draw(t);
  };
  await window.seek(0);
})();
