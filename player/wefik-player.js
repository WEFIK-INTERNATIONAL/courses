// <wefik-player> : the WEFIK lesson player. See README.md in this folder.
import { WatchGate, markQuiz, parseVtt } from './gate.js';
import { openFile, openYouTube } from './sources.js';

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  play: icon('<path d="M7 4.5v15l13-7.5z"/>'), pause: icon('<path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/>'),
  back: icon('<path d="M12 5V1.5L6.5 6 12 10.500V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/><text x="12" y="16.2" font-size="6.5" font-weight="700" text-anchor="middle">10</text>'),
  sound: icon('<path d="M4 9v6h4l5 4.500v-15L8 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
  mute: icon('<path d="M4 9v6h4l5 4.500v-15L8 9z"/><path d="M16.5 9.500l5 5M21.5 9.500l-5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
  captions: icon('<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.500v11A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.500v-11A1.5 1.5 0 0 1 4 5zm1.5 7.500v2h7v-2zm9 0v2h4v-2zm-9-4v2h4v-2zm6 0v2h7v-2z" fill-rule="evenodd"/>'),
  full: icon('<path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/>'),
  lock: icon('<path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10zm2 0h6V7.500a3 3 0 0 0-6 0z" fill-rule="evenodd"/>'),
};
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const STYLE = `
:host{--lime:#A3E635;--deep:#51731A;--ink:#151413;--panel:#1f1e1c;--line:#3a3834;--text:#FBF8F3;--soft:#b9b4aa;--bad:#ff8a70;display:block;color:var(--text);font-family:'Geist Variable',Geist,system-ui,sans-serif;font-size:16px;line-height:1.5}
*{box-sizing:border-box;margin:0}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}svg{width:24px;height:24px;fill:currentColor;display:block}
:focus-visible{outline:3px solid var(--lime);outline-offset:3px}[hidden]{display:none!important}
.shell{background:var(--ink);border:1px solid var(--line);border-radius:20px;overflow:hidden}.shell:fullscreen{border:0;border-radius:0;display:flex;flex-direction:column;justify-content:center}
.screen{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden}.shell:fullscreen .screen{aspect-ratio:auto;flex:1;min-height:0}
.video,.video video,.video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.video{pointer-events:none}
.start{position:absolute;inset:0;width:100%;display:grid;place-items:center;background:#000 center/cover}.start i{display:grid;place-items:center;width:104px;height:104px;border-radius:50%;background:var(--lime);color:#191817;transition:transform .2s}.start:hover i{transform:scale(1.07)}.start svg{width:46px;height:46px;margin-left:5px}
.start.wait i{animation:beat 1s infinite alternate}@keyframes beat{to{opacity:.5}}
.caption{min-height:62px;display:grid;place-items:center;padding:8px 20px;text-align:center;font-size:19px;background:#0d0c0b;text-wrap:balance}.shell:fullscreen .caption{min-height:88px;font-size:28px}
.track{position:relative;height:22px;margin:0 18px;display:flex;align-items:center;cursor:pointer}.track span{position:relative;flex:1;height:6px;border-radius:3px;background:#35322d;overflow:hidden}.track b,.track u{position:absolute;inset:0;transform-origin:left;transform:scaleX(0)}.track u{background:#6a6459}.track b{background:var(--lime)}
.bar{display:flex;align-items:center;gap:6px;padding:2px 12px 12px}.bar button{width:44px;height:44px;border-radius:50%;display:grid;place-items:center}.bar button:hover{background:#ffffff14}.bar .main{background:var(--lime);color:#191817}.bar .main:hover{background:#b8f04f}.bar button[aria-pressed=false]{color:#857f74}
.time{font-variant-numeric:tabular-nums;color:var(--soft);font-size:15px;margin:0 8px;white-space:nowrap}.gap{flex:1}.bar input{width:86px;accent-color:var(--lime)}
.note{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 20px;border-top:1px solid var(--line);color:var(--soft);font-size:15px}.note svg{width:20px;height:20px;flex:none}.note span{flex:1 1 200px}.note .act{padding:10px 22px;font-size:16px}.note.warn{color:var(--bad)}
.quiz{padding:clamp(24px,5vw,56px);min-height:420px;display:flex;flex-direction:column;gap:22px}.quiz h2{font-size:clamp(26px,3.6vw,38px);line-height:1.15;letter-spacing:-.03em;font-weight:600;text-wrap:balance}.count{color:var(--soft);font-size:15px}
.dots{display:flex;gap:6px}.dots i{height:6px;flex:1;border-radius:3px;background:#35322d}.dots .ok{background:var(--lime)}.dots .no{background:var(--bad)}.dots .now{background:#857f74}
.options{display:grid;gap:12px;border:0;padding:0;min-width:0}.options label{display:flex;gap:16px;align-items:center;padding:16px 20px;border:2px solid var(--line);border-radius:14px;background:var(--panel);cursor:pointer;font-size:18px}.options label:hover{border-color:#6a6459}.options label:has(:checked){border-color:var(--lime)}.options label:has(:focus-visible){outline:3px solid var(--lime);outline-offset:3px}.options input{width:20px;height:20px;accent-color:var(--lime);flex:none}
.options label.right{border-color:var(--lime);background:#2a3a1b}.options label.wrong{border-color:var(--bad);background:#3a211b}.options[disabled] label{cursor:default}
.why{padding:16px 20px;border-radius:14px;background:#2a3a1b}.why.no{background:#3a211b}.why b{display:block}
.act{align-self:flex-start;background:var(--lime);color:#191817;font-weight:600;padding:14px 28px;border-radius:40px;font-size:18px}.act:hover{background:#b8f04f}.act:disabled{background:#35322d;color:#a09a8e;cursor:not-allowed}.act.second{background:none;color:var(--text);border:2px solid var(--line)}.acts{display:flex;flex-wrap:wrap;gap:12px}
.score{font-size:clamp(64px,12vw,120px);line-height:1;font-weight:600;letter-spacing:-.05em;color:var(--lime)}.score.no{color:var(--bad)}
.rise{animation:rise .35s ease-out}@keyframes rise{from{opacity:0;transform:translateY(14px)}}
@media(max-width:560px){.bar input,.time .of{display:none}.caption{font-size:16px}.start i{width:80px;height:80px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

export class WefikPlayer extends HTMLElement {
  #source; #gate; #timer; #cues = []; #lastReport = 0; #sound;
  #ui = {};

  /** { title, quiz, youtubeId | src, poster, captions, furthest, watched } */
  set lesson(lesson) {
    this.#stop();
    this.data = lesson;
    this.#draw();
  }

  /** Replace this in the LMS so the server marks the answers: async (answers) => ({ score, passed, results }) */
  checkQuiz = async (answers) => markQuiz(this.data.quiz, answers);

  disconnectedCallback() { this.#stop(); }

  #emit(name, detail) { this.dispatchEvent(new CustomEvent(`wefik:${name}`, { detail, bubbles: true, composed: true })); }

  #stop() {
    clearInterval(this.#timer);
    document.removeEventListener('visibilitychange', this.#hidden);
    this.#source?.destroy();
    this.#source = undefined;
  }

  #hidden = () => { if (document.hidden && this.#source?.playing()) { this.#source.pause(); this.#say('Paused, because you left this page.'); } };

  #draw() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${STYLE}</style><section class="shell" aria-label="Lesson video">
      <div class="screen"><div class="video"></div><button class="start" aria-label="Play the lesson"><i>${ICONS.play}</i></button></div>
      <div class="caption" aria-live="off"></div>
      <div class="track"><span><u></u><b></b></span></div>
      <div class="bar"><button class="main" aria-label="Play">${ICONS.play}</button><button class="back" aria-label="Go back 10 seconds">${ICONS.back}</button>
        <span class="time"><span class="at">0:00</span><span class="of"></span></span><span class="gap"></span>
        <button class="mute" aria-label="Mute">${ICONS.sound}</button><input type="range" min="0" max="100" value="100" aria-label="Volume">
        <button class="cc" aria-label="Captions" aria-pressed="true">${ICONS.captions}</button><button class="full" aria-label="Full screen">${ICONS.full}</button></div>
      <div class="note" role="status">${ICONS.lock}<span></span></div></section>`;
    const $ = (s) => root.querySelector(s);
    this.#ui = { shell: $('.shell'), video: $('.video'), start: $('.start'), caption: $('.caption'), track: $('.track'), seen: $('.track u'), now: $('.track b'), main: $('.main'), back: $('.back'), at: $('.at'), of: $('.of'), mute: $('.mute'), volume: $('.bar input'), cc: $('.cc'), full: $('.full'), note: $('.note') };
    const ui = this.#ui;
    if (this.data.poster) ui.start.style.backgroundImage = `url("${encodeURI(this.data.poster)}")`;
    ui.start.onclick = () => this.#begin();
    ui.main.onclick = () => this.#toggle();
    ui.back.onclick = () => this.#source?.seek(Math.max(0, this.#source.position() - 10));
    ui.track.onclick = (e) => {
      if (!this.#source) return;
      const box = ui.track.firstChild.getBoundingClientRect();
      const wanted = ((e.clientX - box.left) / box.width) * this.#source.duration();
      if (wanted > this.#gate.furthest) return this.#say('You can go back, but not ahead. Watch this part first.', true);
      this.#source.seek(Math.max(0, wanted));
    };
    const loud = () => { const v = Number(ui.volume.value) / 100; this.#source?.volume(v); ui.mute.innerHTML = v ? ICONS.sound : ICONS.mute; ui.mute.setAttribute('aria-label', v ? 'Mute' : 'Turn sound on'); };
    let before = 100;
    ui.volume.oninput = loud;
    ui.mute.onclick = () => { if (Number(ui.volume.value)) { before = ui.volume.value; ui.volume.value = 0; } else ui.volume.value = before; loud(); };
    ui.cc.onclick = () => { const on = ui.cc.getAttribute('aria-pressed') !== 'true'; ui.cc.setAttribute('aria-pressed', on); ui.caption.hidden = !on; };
    ui.full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : ui.shell.requestFullscreen?.());
    ui.full.hidden = !document.fullscreenEnabled;
    this.#say(this.data.watched ? 'You have finished this video. Play it again, or go to the questions.' : 'Watch to the end to open the questions.');
    if (this.data.watched) ui.note.querySelector('svg').remove(), ui.note.append(el('button', { className: 'act', textContent: 'Go to the questions', onclick: () => this.#questions() }));
  }

  #say(text, warn = false) {
    this.#ui.note.querySelector('span').textContent = text;
    this.#ui.note.classList.toggle('warn', warn);
  }

  async #begin() {
    const { start, of } = this.#ui;
    if (start.classList.contains('wait')) return;
    start.classList.add('wait');
    try {
      const { youtubeId, src, captions, furthest = 0, watched } = this.data;
      const [source, vtt] = await Promise.all([
        youtubeId ? openYouTube(this.#ui.video, youtubeId) : openFile(this.#ui.video, src),
        captions ? fetch(captions).then((r) => (r.ok ? r.text() : '')).catch(() => '') : '',
      ]);
      this.#source = source;
      this.#cues = parseVtt(vtt);
      this.#gate = new WatchGate({ furthest: watched ? Infinity : furthest });
      if (furthest > 3 && !watched) source.seek(furthest);
      of.textContent = ` / ${clock(source.duration())}`;
      start.hidden = true;
      document.addEventListener('visibilitychange', this.#hidden);
      this.#timer = setInterval(() => this.#tick(), 200);
      await source.play();
      this.#ui.main.focus();
    } catch (error) {
      this.#ui.video.replaceChildren();
      this.#say(error.message, true);
    } finally {
      start.classList.remove('wait');
    }
  }

  #toggle() {
    if (!this.#source) return this.#begin();
    if (this.#source.playing()) this.#source.pause();
    else { this.#source.play(); this.#say('Watch to the end to open the questions.'); }
  }

  #tick() {
    const { main, at, now, seen, caption } = this.#ui;
    const source = this.#source;
    source.steady();
    const position = source.position();
    const duration = source.duration();
    const playing = source.playing();
    const goBack = this.#gate.tick({ position, playing, now: performance.now() });
    if (goBack !== null) { source.seek(goBack); this.#say('Skipping ahead is off. You are back where you stopped.', true); return; }
    if (main.dataset.on !== String(playing)) {
      main.dataset.on = playing;
      main.innerHTML = playing ? ICONS.pause : ICONS.play;
      main.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      if (!playing) this.#report();
    }
    at.textContent = clock(position);
    now.style.transform = `scaleX(${position / duration || 0})`;
    seen.style.transform = `scaleX(${Math.min(1, this.#gate.furthest / duration) || 0})`;
    const line = this.#cues.find((c) => position >= c.start && position < c.end + 0.25)?.text ?? '';
    if (caption.textContent !== line) caption.textContent = line;
    if (playing && performance.now() - this.#lastReport > 10000) this.#report();
    if ((source.ended() || position >= duration - 0.3) && this.#gate.isComplete(duration)) this.#finish();
  }

  /** The same three fields the WEFIK LMS already saves for YouTube lessons. */
  #report() {
    this.#lastReport = performance.now();
    const furthest = Math.min(this.#gate.furthest, this.#source.duration());
    this.#emit('progress', { segments: this.#gate.takeSegments(), positionSec: this.#source.position(), durationSec: this.#source.duration(), furthestSec: furthest });
  }

  #finish() {
    this.#report();
    this.data.watched = true;
    this.#emit('watched', { durationSec: this.#source.duration() });
    if (document.fullscreenElement) document.exitFullscreen();
    this.#questions();
  }

  #tone(good) {
    const context = (this.#sound ??= new AudioContext());
    (good ? [659, 988] : [294, 220]).forEach((pitch, i) => {
      const [wave, level] = [context.createOscillator(), context.createGain()];
      const start = context.currentTime + i * 0.11;
      wave.type = 'sine'; wave.frequency.value = pitch;
      level.gain.setValueAtTime(0.0001, start);
      level.gain.exponentialRampToValueAtTime(0.13, start + 0.015);
      level.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
      wave.connect(level).connect(context.destination);
      wave.start(start); wave.stop(start + 0.34);
    });
  }

  #questions() {
    this.#stop();
    const { shell } = this.#ui;
    const { quiz } = this.data;
    const answers = [];
    const marks = [];
    const panel = el('div', { className: 'quiz' });
    shell.setAttribute('aria-label', 'Questions');
    shell.replaceChildren(panel);

    const ask = (i) => {
      const { q, options } = quiz.questions[i];
      const heading = el('h2', { textContent: q, tabIndex: -1, id: 'q' });
      const dots = el('div', { className: 'dots', ariaHidden: 'true' }, ...quiz.questions.map((_, n) => el('i', { className: n < marks.length ? (marks[n] ? 'ok' : 'no') : n === i ? 'now' : '' })));
      const set = el('fieldset', { className: 'options' }, ...options.map((text, n) => el('label', {}, el('input', { type: 'radio', name: 'option', value: n }), el('span', { textContent: text }))));
      set.setAttribute('aria-labelledby', 'q');
      const next = el('button', { className: 'act', textContent: 'Check answer', disabled: true });
      set.onchange = () => { next.disabled = false; };
      next.onclick = async () => {
        const chosen = Number(set.querySelector(':checked').value);
        answers[i] = chosen;
        next.disabled = true;
        set.disabled = true;
        let result;
        try { result = (await this.checkQuiz(answers)).results[i]; } catch { next.disabled = false; set.disabled = false; return why('Your answer could not be saved. Try again.', '', false); }
        marks[i] = result.correct;
        this.#tone(result.correct);
        set.children[result.answer]?.classList.add('right');
        if (!result.correct) set.children[chosen].classList.add('wrong');
        dots.children[i].className = result.correct ? 'ok' : 'no';
        why(result.correct ? 'Correct' : 'Not quite', result.why, result.correct);
        next.textContent = i + 1 < quiz.questions.length ? 'Next question' : 'See your score';
        next.disabled = false;
        next.onclick = () => (i + 1 < quiz.questions.length ? ask(i + 1) : this.#score(panel, answers));
        next.focus();
      };
      const why = (title, text, good) => { panel.querySelector('.why')?.remove(); set.after(el('div', { className: `why rise ${good ? '' : 'no'}`, role: 'status' }, el('b', { textContent: title }), text)); };
      panel.replaceChildren(el('p', { className: 'count', textContent: `Question ${i + 1} of ${quiz.questions.length}` }), dots, heading, set, next);
      heading.focus({ preventScroll: true });
    };
    ask(0);
  }

  async #score(panel, answers) {
    const { score, passed } = await this.checkQuiz(answers);
    this.#emit('quiz', { score, passed, answers });
    const heading = el('h2', { textContent: passed ? 'Well done. You passed.' : `You need ${this.data.quiz.passPercent}% to pass.`, tabIndex: -1 });
    const buttons = el('div', { className: 'acts' });
    if (passed && this.data.next) buttons.append(el('button', { className: 'act', textContent: 'Next lesson', onclick: () => this.#emit('next') }));
    if (!passed) buttons.append(el('button', { className: 'act', textContent: 'Try the questions again', onclick: () => this.#questions() }));
    buttons.append(el('button', { className: 'act second', textContent: 'Watch the lesson again', onclick: () => this.#draw() }));
    panel.replaceChildren(el('div', { className: `score rise ${passed ? '' : 'no'}`, textContent: `${score}%` }), heading, ...(passed && this.data.task ? [el('p', {}, el('b', { textContent: 'Your task: ' }), this.data.task)] : []), buttons);
    heading.focus({ preventScroll: true });
  }
}

if (!customElements.get('wefik-player')) customElements.define('wefik-player', WefikPlayer);
