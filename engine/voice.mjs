import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const allLines = (lesson) => lesson.scenes.flatMap((s) => s.lines);

const seconds = (file) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));

/** Finds each line's clip: the real voice if it is there, else the temporary one. */
export function loadClips(audioDir, lesson) {
  const clips = {};
  for (const { id } of allLines(lesson)) {
    const real = join(audioDir, `${id}.mp3`);
    const temp = join(audioDir, 'temp', `${id}.wav`);
    const file = existsSync(real) ? real : existsSync(temp) ? temp : null;
    if (!file) continue;
    const words = join(audioDir, `${id}.json`);
    clips[id] = {
      file,
      duration: seconds(file),
      temporary: file === temp,
      ...(file === real && existsSync(words) ? { words: JSON.parse(readFileSync(words, 'utf8')) } : {}),
    };
  }
  return clips;
}

/** Makes a computer voice for lines that have no real voice yet. For drafts only. */
export function makeTemporaryVoices(audioDir, lesson) {
  mkdirSync(join(audioDir, 'temp'), { recursive: true });
  const style = { narrator: ['en-gb+f3', 150], caller: ['en-gb+f4', 160], owner: ['en-gb+m3', 150] };
  for (const { id, speaker, text } of allLines(lesson)) {
    const file = join(audioDir, 'temp', `${id}.wav`);
    if (existsSync(join(audioDir, `${id}.mp3`))) continue;
    const [voice, speed] = style[speaker];
    execFileSync('espeak-ng', ['-v', voice, '-s', String(speed), '-w', file, text.replaceAll('WEFIK', 'Weefik')]);
  }
}
