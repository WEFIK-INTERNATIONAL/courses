// Usage: node engine/thumbnail.mjs <lessonDir>   writes build/wefik-lesson-<id>.jpg for YouTube and build/poster.jpg for the player
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openLesson } from './browser.mjs';

const dir = resolve(process.argv[2]);
const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'));
const { page, close } = await openLesson(dir);
const moment = lesson.posterLine && (await page.evaluate((line) => window.timing.lines[line]?.start, lesson.posterLine));
if (moment) {
  await page.evaluate((t) => window.seek(t), moment - 0.5);
  await page.screenshot({ path: join(dir, 'build/poster.jpg'), type: 'jpeg', quality: 88 });
}
await page.evaluate(async ({ id, title, module }) => {
  const [{ caller }, { shop }] = await Promise.all([import('/engine/characters.mjs'), import('/engine/sets.mjs')]);
  document.querySelector('#stage').innerHTML = `<div style="position:absolute;inset:0">${shop()}</div>
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,#151413 38%,#151413aa 62%,transparent)"></div>
    <div style="position:absolute;left:980px;top:70px;width:860px">${caller()}</div>
    <img src="/assets/logo.svg" style="position:absolute;left:110px;top:90px;width:190px">
    <h1 class="t" style="position:absolute;left:110px;top:310px;width:900px;font-size:176px;font-weight:650;line-height:1"></h1>
    <div class="m lime" style="position:absolute;left:110px;top:900px;font-size:58px;font-weight:600"></div>`;
  document.querySelector('.t').textContent = title;
  document.querySelector('.m').textContent = `${module} · Lesson ${id}`;
  document.querySelector('.lids').style.opacity = 0;
  document.querySelector('.mouth').style.opacity = 0;
  await document.querySelector('img').decode();
}, lesson);
const full = join(dir, 'build/thumbnail.png');
await page.screenshot({ path: full });
await close();
const out = join(dir, 'build', `wefik-lesson-${lesson.id}.jpg`);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', full, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', out]);
console.log(`Thumbnail ready: ${out}`);
