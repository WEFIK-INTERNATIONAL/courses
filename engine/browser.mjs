import { createRequire } from 'node:module';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './server.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');

/** Opens a lesson in Chromium. Resolves to { page, close }. */
export async function openLesson(dir) {
  const server = await serve();
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${server.url}/engine/stage.html?lesson=${relative(fileURLToPath(new URL('..', import.meta.url)), dir)}`);
  await page.waitForFunction(() => window.ready).catch(() => {});
  await page.evaluate(() => window.ready);
  if (errors.length) throw new Error(errors.join('\n'));
  return { page, close: async () => { await browser.close(); server.close(); } };
}
