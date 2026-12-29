/** Problems with a lesson file, in plain words. An empty list means it is ready to build. */
export function validateLesson(lesson) {
  const problems = [];
  const seen = new Set();
  for (const scene of lesson.scenes ?? []) {
    for (const line of scene.lines) {
      if (seen.has(line.id)) problems.push(`Line ${line.id} is used twice`);
      seen.add(line.id);
      if (!line.text?.trim()) problems.push(`Line ${line.id} has no words`);
      if (!lesson.voices?.[line.speaker]) problems.push(`Line ${line.id} has no voice for "${line.speaker}"`);
    }
  }
  if (!seen.size) problems.push('The lesson has no lines');
  const questions = lesson.quiz?.questions ?? [];
  if (!questions.length) problems.push('The lesson has no quiz');
  questions.forEach(({ options, answer }, i) => {
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length)
      problems.push(`Quiz question ${i + 1} has an answer outside its options`);
  });
  if (!lesson.task?.trim()) problems.push('The lesson has no task');
  return problems;
}

/** Places every scene and line on one clock, using the real length of each voice clip. */
export function buildTiming(lesson, clips) {
  let clock = 0;
  const scenes = {};
  const lines = {};
  for (const scene of lesson.scenes) {
    const start = clock;
    clock += scene.lead;
    scene.lines.forEach((line, i) => {
      const clip = clips[line.id];
      if (!(clip?.duration > 0)) throw new Error(`No voice clip for line ${line.id}`);
      lines[line.id] = {
        start: clock,
        end: clock + clip.duration,
        speaker: line.speaker,
        text: line.text,
        words: clip.words ?? estimateWords(line.text, clip.duration),
      };
      clock += clip.duration + (i < scene.lines.length - 1 ? line.pause ?? 0.4 : 0);
    });
    clock += scene.tail;
    scenes[scene.id] = { start, end: clock };
  }
  return { duration: clock, scenes, lines };
}

/** Without measured word times, share the clip by letters, giving punctuation a short rest. */
function estimateWords(text, duration) {
  const words = text.split(/\s+/);
  const weights = words.map((w) => w.length + 1 + (/[.?!:]$/.test(w) ? 5 : /,$/.test(w) ? 2 : 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let at = 0;
  return words.map((word, i) => {
    const start = (at / total) * duration;
    at += weights[i];
    return { text: word, start, end: (at / total) * duration };
  });
}
