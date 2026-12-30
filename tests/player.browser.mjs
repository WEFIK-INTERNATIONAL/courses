// Usage: node tests/player.browser.mjs [folder for pictures]
// Drives the real player in Chromium with a rendered lesson. Not part of npm test, because it needs the video.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../engine/server.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const shots = process.argv[2];
const { url, close } = await serve();
const browser = await chromium.launch({ channel: undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const shot = async (name, options) => shots && page.screenshot({ path: `${shots}/${name}.png`, ...options });
const state = () => page.evaluate(() => { const v = document.querySelector('wefik-player').shadowRoot.querySelector('video'); return v && { t: v.currentTime, d: v.duration, paused: v.paused, rate: v.playbackRate, err: v.error?.message }; });
const lesson = `${url}/player/lesson.html?course=TC&lesson=5.2`;

await page.goto(`${url}/player/index.html`); await page.waitForSelector('.course'); await shot('hub', { fullPage: true });
await page.goto(`${url}/player/index.html?course=TC`); await page.waitForSelector('.module'); await shot('course', { fullPage: true });
await page.goto(lesson);
const player = page.locator('wefik-player');
await player.locator('.start').waitFor(); await shot('start');
await player.locator('.start').click();
await page.waitForTimeout(3500);
const first = await state();
assert.ok(first && first.t > 1.5 && !first.paused, `plays: ${JSON.stringify(first)}`);
await shot('playing');

const jump = (t) => page.evaluate((to) => { document.querySelector('wefik-player').shadowRoot.querySelector('video').currentTime = to; }, t);
await jump(120); await page.waitForTimeout(900);
assert.ok((await state()).t < 8, 'jumping ahead is undone'); await shot('skipped');
const track = await player.locator('.track').boundingBox();
await page.mouse.click(track.x + track.width * 0.8, track.y + track.height / 2); await page.waitForTimeout(500);
assert.ok((await state()).t < 9, 'clicking ahead on the bar does nothing');
await page.evaluate(() => { document.querySelector('wefik-player').shadowRoot.querySelector('video').playbackRate = 4; }); await page.waitForTimeout(500);
assert.equal((await state()).rate, 1, 'speed is put back to normal');
assert.equal(await player.locator('.quiz').count(), 0, 'questions stay closed');
const [kept] = await page.evaluate(() => [JSON.parse(localStorage.getItem('wefik-TC-5.2') ?? '{}')]);
await player.locator('.main').click(); await page.waitForTimeout(300);
assert.ok((await state()).paused, 'pause works');

// Come back later, close to the end, as someone who has honestly watched most of it.
await page.evaluate((d) => localStorage.setItem('wefik-TC-5.2', JSON.stringify({ furthest: d - 4 })), first.d);
await page.reload(); await player.locator('.start').click(); await page.waitForTimeout(1200);
assert.ok((await state()).t > first.d - 5, 'resumes where the learner stopped');
await player.locator('.quiz').waitFor({ timeout: 12000 }); await shot('question');

const answer = async (pick) => {
  await player.locator('.options input').nth(pick).check();
  await player.locator('.act').click(); await player.locator('.why').waitFor();
};
const key = [1, 3, 2, 0, 3];
for (const [i, right] of key.entries()) { // two wrong: 60%, not a pass
  await answer(i < 2 ? (right + 1) % 4 : right);
  if (i === 0) await shot('wrong');
  await player.locator('.act').click();
}
await player.locator('.score', { hasText: '60%' }).waitFor(); await shot('failed');
await player.getByRole('button', { name: 'Try the questions again' }).click();
for (const right of key) { await answer(right); await player.locator('.act').click(); }
await player.locator('.score', { hasText: '100%' }).waitFor(); await shot('passed');
await page.goto(`${url}/player/index.html?course=TC`); await page.locator('.state', { hasText: 'Passed' }).waitFor();
await page.setViewportSize({ width: 390, height: 844 }); await page.goto(lesson); await player.locator('.start').waitFor(); await shot('phone');
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling on a phone');
// The same rules with YouTube, using a stand-in for its player so no real video is needed.
await page.setViewportSize({ width: 1360, height: 900 });
await page.route('https://www.youtube.com/iframe_api', (route) => route.fulfill({ contentType: 'text/javascript', body: `
  window.YT = { Player: class { constructor(spot, o) { window.fake = this; this.o = o; this.t = 0; this.on = false; this.r = 1; this.at = performance.now(); setTimeout(() => o.videoId === 'gone' ? o.events.onError({ data: 100 }) : o.events.onReady(), 50); }
    getCurrentTime() { const n = performance.now(); if (this.on) this.t = Math.min(12, this.t + (n - this.at) / 1000 * this.r); this.at = n; if (this.t >= 12) this.on = false; return this.t; }
    getDuration() { return 12; } getPlayerState() { this.getCurrentTime(); return this.t >= 12 ? 0 : this.on ? 1 : 2; }
    playVideo() { this.getCurrentTime(); this.on = true; } pauseVideo() { this.getCurrentTime(); this.on = false; } seekTo(t) { this.getCurrentTime(); this.t = t; }
    unMute() {} setVolume() {} getPlaybackRate() { return this.r; } setPlaybackRate(r) { this.r = r; } destroy() { window.destroyed = true; } } };
  window.onYouTubeIframeAPIReady();` }));
const withVideo = async (id) => {
  await page.unroute('**/lesson.json').catch(() => {});
  await page.route('**/lesson.json', async (route) => { const r = await route.fetch(); await route.fulfill({ json: { ...(await r.json()), youtubeId: id } }); });
  await page.evaluate(() => localStorage.clear()); await page.goto(lesson); await player.locator('.start').click();
};
await withVideo('gone'); await player.locator('.note.warn', { hasText: 'removed or is private' }).waitFor();
await withVideo('abc'); await page.waitForTimeout(1500);
const vars = await page.evaluate(() => window.fake.o.playerVars);
assert.deepEqual([vars.controls, vars.disablekb, vars.fs], [0, 1, 0]);
await page.evaluate(() => window.fake.seekTo(11)); await page.waitForTimeout(500);
assert.ok((await page.evaluate(() => window.fake.getCurrentTime())) < 4, 'YouTube: jumping ahead is undone');
assert.equal(await player.locator('.quiz').count(), 0);
await player.locator('.quiz').waitFor({ timeout: 14000 });
assert.ok(await page.evaluate(() => window.destroyed), 'YouTube is removed before the questions, so no other videos are suggested');
assert.deepEqual(errors, []);
await browser.close(); close();
console.log('Player works: no skipping, no speeding up, resumes, questions only after the full video.');
void kept;
