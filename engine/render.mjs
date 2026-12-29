// Usage: node engine/render.mjs <lessonDir>
// Draws the video in four parts at once, joins them and adds the sound.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openLesson } from './browser.mjs';

const FPS = 30;
const PARTS = 4;
const dir = resolve(process.argv[2]);
const build = join(dir, 'build');
const { duration } = JSON.parse(readFileSync(join(build, 'timing.json'), 'utf8'));
const { id } = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'));
const frames = Math.round(duration * FPS);

async function renderPart(part) {
  const from = Math.floor((frames * part) / PARTS);
  const to = Math.floor((frames * (part + 1)) / PARTS);
  const file = join(build, `part${part}.mp4`);
  const ffmpeg = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-threads', '1', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const finished = new Promise((ok, fail) => ffmpeg.on('close', (code) => (code ? fail(new Error(`FFmpeg stopped with ${code}`)) : ok())));
  const { page, close } = await openLesson(dir);
  for (let frame = from; frame < to; frame++) {
    await page.evaluate((t) => window.seek(t), frame / FPS);
    const picture = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ffmpeg.stdin.write(picture)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
    if ((frame - from) % 300 === 0) console.log(`Part ${part + 1}: ${frame - from} of ${to - from}`);
  }
  ffmpeg.stdin.end();
  await finished;
  await close();
  return file;
}

const files = await Promise.all(Array.from({ length: PARTS }, (_, i) => renderPart(i)));
writeFileSync(join(build, 'parts.txt'), files.map((f) => `file '${f}'`).join('\n'));
const out = join(build, `wefik-lesson-${id}.mp4`);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(build, 'parts.txt'), '-i', join(build, 'audio.wav'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
copyFileSync(join(build, 'captions.vtt'), join(build, `wefik-lesson-${id}.vtt`));
console.log(`Video ready: ${out}`);
