import test from 'node:test';
import assert from 'node:assert/strict';
import { WatchGate, markQuiz, parseVtt } from '../player/gate.js';

/** Plays from `from` for `seconds`, checking five times a second. Returns the first correction, if any. */
const play = (gate, { from, seconds, rate = 1, clock = { now: 0 }, step = 0.2 }) => {
  for (let t = 0; t <= seconds; t += step) {
    const back = gate.tick({ position: from + t * rate, playing: true, now: clock.now + t * 1000 });
    if (back !== null) return back;
  }
  clock.now += seconds * 1000;
  return null;
};

test('normal watching reaches the end', () => {
  const gate = new WatchGate();
  assert.equal(play(gate, { from: 0, seconds: 60 }), null);
  assert.ok(gate.isComplete(60));
});

test('jumping ahead sends the learner back', () => {
  const gate = new WatchGate();
  const clock = { now: 0 };
  play(gate, { from: 0, seconds: 10, clock });
  assert.ok(Math.abs(gate.tick({ position: 50, playing: true, now: clock.now + 200 }) - 10) < 0.3);
  assert.ok(!gate.isComplete(60));
});

test('jumping ahead while paused is also stopped', () => {
  const gate = new WatchGate({ furthest: 10 });
  assert.equal(gate.tick({ position: 55, playing: false, now: 0 }), 10);
  assert.equal(gate.tick({ position: 55, playing: true, now: 100 }), 10);
});

test('double speed is caught', () => {
  assert.notEqual(play(new WatchGate(), { from: 0, seconds: 20, rate: 2 }), null);
});

test('going back, pausing, buffering and slow background checks are all fine', () => {
  const gate = new WatchGate();
  const clock = { now: 0 };
  assert.equal(play(gate, { from: 0, seconds: 20, clock }), null);
  assert.equal(play(gate, { from: 5, seconds: 20, clock }), null); // rewound to 5, now at 25
  assert.equal(gate.tick({ position: 25, playing: false, now: clock.now }), null);
  clock.now += 60000;
  assert.equal(play(gate, { from: 25, seconds: 10, clock }), null);
  assert.equal(gate.tick({ position: 35, playing: true, now: clock.now + 8000 }), null); // stuck, buffering
  clock.now += 8000;
  assert.equal(play(gate, { from: 35, seconds: 24.5, clock, step: 1 }), null);
  assert.ok(gate.isComplete(60));
});

test('watched stretches are handed over once', () => {
  const gate = new WatchGate();
  const clock = { now: 0 };
  play(gate, { from: 0, seconds: 10, clock });
  assert.ok(Math.abs(gate.takeSegments()[0][1] - 10) < 0.3);
  assert.deepEqual(gate.takeSegments(), []);
});

test('quiz marking uses the pass mark', () => {
  const quiz = { passPercent: 80, questions: Array.from({ length: 5 }, () => ({ answer: 1, why: '' })) };
  assert.deepEqual([markQuiz(quiz, [1, 1, 1, 1, 0]).score, markQuiz(quiz, [1, 1, 1, 1, 0]).passed], [80, true]);
  assert.equal(markQuiz(quiz, [1, 1, 1, 0, 0]).passed, false);
});

test('captions are read', () => {
  assert.deepEqual(parseVtt('WEBVTT\n\n00:01:02.500 --> 00:01:04.000\nHello there\n'), [{ start: 62.5, end: 64, text: 'Hello there' }]);
});
