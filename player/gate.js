// The rules for "watch it all": no jumping ahead, no fast playback. Kept apart from the screen so it can be tested.
const SLACK = 1.25; // seconds the video may run ahead of the clock before it counts as skipping

export class WatchGate {
  constructor({ furthest = 0 } = {}) {
    this.furthest = furthest;
    this.anchor = null;
    this.open = null;
    this.segments = [];
  }

  /** Call often with the player's state. Returns a position to go back to, or null when all is well. */
  tick({ position, playing, now }) {
    if (!playing) {
      this.#close();
      return position > this.furthest + SLACK ? this.furthest : null;
    }
    if (!this.anchor || position < this.anchor.position) this.anchor = { position, now };
    const expected = this.anchor.position + (now - this.anchor.now) / 1000;
    if (position > this.furthest + SLACK && position > expected + SLACK) return this.#goBack();
    if (position > expected + SLACK) return this.#goBack();
    if (position < expected - SLACK) this.anchor = { position, now }; // buffering or a rewind
    if (position > this.furthest + SLACK && !this.open) return this.#goBack();
    this.open ??= { from: position, to: position };
    if (position < this.open.from) this.#close(), (this.open = { from: position, to: position });
    this.open.to = Math.max(this.open.to, position);
    this.furthest = Math.max(this.furthest, position);
    return null;
  }

  #goBack() {
    this.anchor = null;
    this.#close();
    return this.furthest;
  }

  #close() {
    if (this.open && this.open.to > this.open.from) this.segments.push([this.open.from, this.open.to]);
    this.open = null;
    this.anchor = null;
  }

  /** The stretches watched since the last call, for the server. */
  takeSegments() {
    if (this.open && this.open.to > this.open.from) {
      this.segments.push([this.open.from, this.open.to]);
      this.open = { from: this.open.to, to: this.open.to };
    }
    return this.segments.splice(0);
  }

  isComplete(duration) {
    return duration > 0 && this.furthest >= duration - 1;
  }
}

/** Marks answers here in the browser. In the LMS, the server does this instead (see README). */
export function markQuiz(quiz, answers) {
  const results = quiz.questions.map((q, i) => ({ correct: answers[i] === q.answer, answer: q.answer, why: q.why }));
  const score = Math.round((results.filter((r) => r.correct).length / results.length) * 100);
  return { score, passed: score >= quiz.passPercent, results };
}

export function parseVtt(text) {
  const seconds = (stamp) => stamp.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  return text.replaceAll('\r', '').split('\n\n').slice(1).filter((b) => b.includes('-->')).map((block) => {
    const [times, ...words] = block.split('\n').slice(block.split('\n').findIndex((l) => l.includes('-->')));
    const [start, end] = times.split(' --> ').map(seconds);
    return { start, end, text: words.join(' ').trim() };
  });
}
