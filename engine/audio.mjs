// Usage: node engine/audio.mjs <lessonDir> [--draft]
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTiming, validateLesson } from './lesson.mjs';
import { wipedScenes } from './wipes.mjs';
import { buildCues, toVtt } from './captions.mjs';
import { loadClips, makeTemporaryVoices } from './voice.mjs';

const dir = resolve(process.argv[2]);
const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'));
const problems = validateLesson(lesson);
if (problems.length) throw new Error(problems.join('\n'));

const audioDir = join(dir, 'audio');
if (process.argv.includes('--draft')) makeTemporaryVoices(audioDir, lesson);
const clips = loadClips(audioDir, lesson);
const timing = buildTiming(lesson, clips);
timing.temporary = Object.keys(clips).filter((id) => clips[id].temporary);

const out = join(dir, 'build');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'timing.json'), JSON.stringify(timing));
writeFileSync(join(out, 'captions.vtt'), toVtt(buildCues(timing)));

// Phone tones, placed relative to scenes and lines so they move with the voice.
const ring = (at, length) => ({ at, src: `aevalsrc='0.11*sin(2*PI*400*t)*(0.6+0.4*sin(2*PI*25*t))*lt(mod(t,0.6),0.4)':d=${length}` });
const beep = (at) => ({ at, src: `aevalsrc='0.09*sin(2*PI*425*t)*lt(mod(t,0.4),0.22)':d=1.2` });
const tick = (at) => ({ at, src: `aevalsrc='0.12*sin(2*PI*880*t)*exp(-22*t)':d=0.25` });
const { lines, scenes } = timing;
const sounds = [];
if (scenes.hook) sounds.push(ring(scenes.hook.start + 0.3, 1.6));
if (lines.b1) sounds.push(ring(lines.b1.start - 1.5, 1.2), beep(lines.b2.end + 0.3));
if (lines.b3) sounds.push(ring(lines.b3.start - 1.5, 1.2));
// A soft sweep on every scene change that has a wipe (see WIPES in stage.mjs).
const whoosh = (at) => ({ at: Math.max(0, at - 0.42), src: `anoisesrc=d=0.85:c=pink:a=0.5:seed=7:r=48000,bandpass=f=900:w=1100,volume='0.5*pow(sin(PI*t/0.85),3)':eval=frame`, ready: true });
for (const id of wipedScenes(lesson)) sounds.push(whoosh(scenes[id].start));
for (const id of ['n10', 'n11', 'n12', 'n13']) if (lines[id]) sounds.push(tick(lines[id].start - 0.15));

// One volume per person, so the natural louds and softs between their lines are kept.
const LOUDNESS = -15.5;
const gains = {};
for (const speaker of new Set(Object.values(lines).map((l) => l.speaker))) {
  const own = Object.keys(clips).filter((id) => lines[id].speaker === speaker).flatMap((id) => ['-i', clips[id].file]);
  const { stderr } = spawnSync('ffmpeg', [...own, '-filter_complex', `concat=n=${own.length / 2}:v=0:a=1,ebur128`, '-f', 'null', '-'], { encoding: 'utf8' });
  gains[speaker] = LOUDNESS - Number(stderr.match(/Integrated loudness:\s+I:\s+(\S+) LUFS/)[1]);
}

const inputs = [];
const filters = [];
const labels = [];
const place = (at) => `adelay=${Math.round(at * 1000)}:all=1`;
Object.entries(clips).forEach(([id, clip], i) => {
  inputs.push('-i', clip.file);
  filters.push(`[${i}:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=70,volume=${gains[lines[id].speaker]}dB,alimiter=limit=0.85:level=0,atrim=0:${clip.duration},${place(lines[id].start)}[v${i}]`);
  labels.push(`[v${i}]`);
});
sounds.forEach((s, i) => {
  filters.push(`${s.src}${s.ready ? '' : ':s=48000'},${place(s.at)}[s${i}]`);
  labels.push(`[s${i}]`);
});
// Music sits well under the voice, dips further while someone speaks, and is silent during the phone calls.
const quiet = (lesson.music?.silent ?? []).map(([from, to]) => {
  const [a, b] = [lines[from].start - 2, lines[to].end + 1.6];
  return `(1-min(clip((t-${a})/0.8,0,1),clip((${b}-t)/0.8,0,1)))`;
});
const ending = `clip((${timing.duration}-t)/2.5,0,1)`;
inputs.push('-stream_loop', '-1', '-i', fileURLToPath(new URL('../assets/music.flac', import.meta.url)));
filters.push(
  `${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,asetpts=N/SR/TB,apad=whole_dur=${timing.duration},atrim=0:${timing.duration},aformat=channel_layouts=stereo,asplit[main][key]`,
  `[${Object.keys(clips).length}:a]aresample=48000,atrim=0:${timing.duration},volume='0.3*${[...quiet, ending].join('*')}':eval=frame[bed]`,
  `[bed][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600[ducked]`,
  `[main][ducked]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.9:level=0[out]`,
);
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-ar', '48000', '-t', String(timing.duration), join(out, 'audio.wav')]);
console.log(`Sound ready: ${timing.duration.toFixed(1)} s. Temporary voice on ${timing.temporary.length} of ${Object.keys(clips).length} lines.`);
