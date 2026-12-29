import gsap from 'gsap';
import { wipedScenes } from './wipes.mjs';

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

  /** Brings a person to life: mouth, blinking, head and hand. `lineIds` are the lines this person says. */
  const person = (el, lineIds) => {
    const part = (name) => el.querySelector(`.${name}`);
    const [mouth, smile, lids, head, hand] = ['mouth', 'smile', 'lids', 'head', 'hand'].map(part);
    const offset = lineIds[0].charCodeAt(0);
    everyFrame.push((t) => {
      const said = lineIds.map(line).find((l) => t >= l.start && t < l.end);
      const inWord = said?.words.some((w) => t - said.start >= w.start && t - said.start < w.end - 0.03);
      const open = inWord ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + Math.sin(t * 7))) : 0;
      mouth.setAttribute('transform', `translate(200 256) scale(${0.8 + open * 0.25} ${Math.max(open, 0.01)}) translate(-200 -256)`);
      mouth.style.opacity = open ? 1 : 0;
      smile.style.opacity = open ? 0 : 1;
      lids.style.opacity = (t + offset) % 3.7 < 0.13 ? 1 : 0;
      const energy = lineIds.reduce((most, id) => Math.max(most, Math.min(1, Math.max(0, (t - line(id).start + 0.2) / 0.4), Math.max(0, (line(id).end - t + 0.3) / 0.4))), 0);
      head.setAttribute('transform', `rotate(${Math.sin(t * 1.1 + offset) * 1.4 + Math.sin(t * 2.9) * 1.8 * energy} 200 330) translate(0 ${Math.sin(t * 1.6 + offset) * 2.5})`);
      hand?.setAttribute('transform', `translate(${20 - 34 * energy} ${190 - 190 * energy}) rotate(${Math.sin(t * 3.1) * 8 * energy} 356 520)`);
    });
  };

  return { gsap, tl, timing, line, scene, word, show, hide, bubble, person, everyFrame, lesson };
}

/** Slow-moving light behind every plain scene, and the logo-shaped wipe between scenes. */
function dress(kit) {
  const light = document.createElement('div');
  light.className = 'light';
  root.prepend(light);
  kit.everyFrame.push((t) => {
    light.style.transform = `translate(${Math.sin(t * 0.21) * 190}px, ${Math.cos(t * 0.17) * 110}px) rotate(${t * 2.5}deg)`;
  });
  const wipe = document.createElement('div');
  wipe.className = 'wipe';
  wipe.innerHTML = '<b></b><i></i>';
  root.append(wipe);
  const cuts = wipedScenes(kit.lesson).map((id) => kit.timing.scenes[id].start);
  kit.everyFrame.push((t) => {
    const cut = cuts.find((c) => Math.abs(t - c) < 0.62);
    wipe.style.visibility = cut === undefined ? 'hidden' : 'visible';
    if (cut === undefined) return;
    [...wipe.children].forEach((el, i) => {
      const p = Math.min(1, Math.max(0, (t - cut + 0.52 - i * 0.07) / 0.97));
      const eased = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      el.style.transform = `translateX(${-3000 + eased * 6000}px)`;
    });
  });
}

window.ready = (async () => {
  const [lesson, timing, { default: scenes }] = await Promise.all([
    load('lesson.json'), load('build/timing.json'), import(`/${dir}/scenes.mjs`),
  ]);
  const kit = makeKit(lesson, timing);
  await scenes(kit);
  dress(kit);
  await Promise.all(['550 40px "Geist Variable"', '500 40px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  window.timing = timing;
  window.seek = async (t) => {
    kit.tl.time(t);
    for (const draw of kit.everyFrame) await draw(t);
  };
  await window.seek(0);
})();
