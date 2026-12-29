import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateLesson, buildTiming } from '../engine/lesson.mjs';
import { notReady } from '../youtube/youtube.mjs';
import { buildCues, toVtt } from '../engine/captions.mjs';

const lesson = JSON.parse(readFileSync(new URL('../lessons/5.2-first-20-seconds/lesson.json', import.meta.url)));
const ids = lesson.scenes.flatMap((s) => s.lines.map((l) => l.id));
const clips = Object.fromEntries(ids.map((id) => [id, { duration: 5 }]));

test('the real lesson has no problems', () => assert.deepEqual(validateLesson(lesson), []));

test('a quiz answer outside its options is reported', () => {
  const bad = structuredClone(lesson);
  bad.quiz.questions[0].answer = 4;
  assert.deepEqual(validateLesson(bad), ['Quiz question 1 has an answer outside its options']);
});

test('a missing voice clip stops the build and names the line', () => {
  const { n6, ...rest } = clips;
  assert.throws(() => buildTiming(lesson, rest), /line n6/);
});

test('a longer clip moves everything after it', () => {
  const before = buildTiming(lesson, clips);
  const after = buildTiming(lesson, { ...clips, n3: { duration: 7 } });
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
  close(after.lines.n4.start - before.lines.n4.start, 2);
  close(after.scenes.recap.start - before.scenes.recap.start, 2);
  close(after.duration - before.duration, 2);
  close(after.lines.n2.start, before.lines.n2.start);
});

test('captions are short, in order and keep every word', () => {
  const cues = buildCues(buildTiming(lesson, clips));
  for (const [i, cue] of cues.entries()) {
    assert.ok(cue.text.length <= 84, cue.text);
    assert.ok(cue.end > cue.start);
    if (i) assert.ok(cue.start >= cues[i - 1].end - 1e-6);
  }
  assert.equal(cues.map((c) => c.text).join(' '), lesson.scenes.flatMap((s) => s.lines.map((l) => l.text)).join(' '));
  assert.match(toVtt(cues), /^WEBVTT\n\n00:00:02\.000 --> /);
});

test('a lesson with a temporary voice cannot be uploaded', () => {
  assert.deepEqual(notReady({ timing: { temporary: ['b1'] }, hasVideo: true, hasCaptions: true }), ['Lines with a temporary voice: b1']);
  assert.deepEqual(notReady({ timing: { temporary: [] }, hasVideo: true, hasCaptions: true }), []);
});
