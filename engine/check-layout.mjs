// Usage: node engine/check-layout.mjs <lessonDir> [folder for pictures]
import { resolve, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { openLesson } from './browser.mjs';

const { page, close } = await openLesson(resolve(process.argv[2]));
const pictures = process.argv[3];
if (pictures) mkdirSync(pictures, { recursive: true });
const lines = await page.evaluate(() => window.timing.lines);
const problems = [];
for (const [id, { end }] of Object.entries(lines)) {
  await page.evaluate((t) => window.seek(t), end - 0.02);
  problems.push(...await page.evaluate((lineId) => {
    const visible = (el) => {
      for (let e = el; e && e.id !== 'stage'; e = e.parentElement) {
        const c = getComputedStyle(e);
        if (c.visibility === 'hidden' || Number(c.opacity) < 0.05) return false;
      }
      return true;
    };
    const boxes = [];
    const walk = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      if (!node.textContent.trim() || node.parentElement.closest('[data-decor]') || !visible(node.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      boxes.push({ text: node.textContent.trim(), r, heading: node.parentElement.closest('h1, h2') });
    }
    const bad = boxes.filter(({ r }) => r.left < 60 || r.right > 1860 || r.top < 40 || r.bottom > 950)
      .map((b) => `${lineId}: "${b.text}" is outside the safe area (${Math.round(b.r.left)}, ${Math.round(b.r.top)} to ${Math.round(b.r.right)}, ${Math.round(b.r.bottom)})`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      if (boxes[i].heading && boxes[i].heading === boxes[j].heading) continue;
      const [a, b] = [boxes[i].r, boxes[j].r];
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 8 && h > 14) bad.push(`${lineId}: "${boxes[i].text}" overlaps "${boxes[j].text}"`);
    }
    const bubbles = [...document.querySelectorAll('.bubble')].filter(visible).map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (const [i, a] of bubbles.entries()) for (const b of bubbles.slice(i + 1))
      if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom)
        bad.push(`${lineId}: bubble "${a.el.textContent}" touches "${b.el.textContent}"`);
    return bad;
  }, id));
  if (pictures) await page.screenshot({ path: join(pictures, `${id}.jpg`), quality: 85, type: 'jpeg' });
}
await close();
console.log(problems.length ? [...new Set(problems)].join('\n') : `Layout is clear at all ${Object.keys(lines).length} lines.`);
process.exitCode = problems.length ? 1 : 0;
