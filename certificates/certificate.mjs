// Course completion certificates, A4 landscape, ready to print.
//
//   node certificates/certificate.mjs samples
//   node certificates/certificate.mjs make <courseCode> "<learner name>" <YYYY-MM-DD> <certificateId> <verifyUrl> <out.pdf>
//
// An LMS server can import certificateHtml() and print it with its own browser.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import QRCode from 'qrcode';

const root = fileURLToPath(new URL('..', import.meta.url));
const courses = JSON.parse(readFileSync(join(root, 'catalog/courses.json'), 'utf8'));
const logo = readFileSync(join(root, 'assets/logo.svg'), 'utf8');
const font = (path) => `data:font/woff2;base64,${readFileSync(join(root, 'node_modules', path)).toString('base64')}`;
const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const EMBLEMS = {
  phone: '<path d="M-17-22c-6 5-7 12-3 20 6 14 17 25 31 31 8 4 15 3 20-3l3-4c2-3 1-6-1-8l-10-7c-3-2-6-2-8 1l-4 4c-9-4-14-9-18-18l4-4c3-2 3-5 1-8l-7-10c-2-2-5-3-8-1z"/><path d="M8-28a22 22 0 0 1 22 22M8-16a10 10 0 0 1 10 10" fill="none" stroke-width="5" stroke-linecap="round"/>',
  handshake: '<path d="M-36-10l14-12 14 4 10-6 12 4 8-4 14 12M-36-10l8 20M36-12l-8 22M-28 10l18 17c3 3 7 3 9 0 4 3 8 2 10-2 4 2 8 0 9-4 4 1 8-2 8-6L6-6-6 4c-4 3-9-2-6-6L2-14" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  megaphone: '<path d="M-32-8v16h14l34 18v-52L-18-8z"/><path d="M-20 10l6 20h10l-5-17M26-14c8 6 8 22 0 28" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M0-34l28 10v20c0 18-12 30-28 38c-16-8-28-20-28-38v-20z" fill="none" stroke-width="5" stroke-linejoin="round"/><path d="M-12-1l9 9 16-18" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  chat: '<path d="M-34-26h48v32h-26l-12 11v-11h-10z"/><path d="M22-10h14v30h-9v11l-12-11h-21v-6" fill="none" stroke-width="5" stroke-linejoin="round"/>',
};

/** Fine engraved line pattern, like the ones on banknotes. */
function rosette(radius, waves, depth, turns, phase = 0) {
  const points = Array.from({ length: 1441 }, (_, i) => {
    const a = (i / 1440) * Math.PI * 2 * turns;
    const r = radius * (1 + depth * Math.sin((waves / turns) * a + phase));
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  });
  return `<path d="M${points.join('L')}"/>`;
}

const scallop = (r, n, depth) => `M${Array.from({ length: 361 }, (_, i) => {
  const a = (i / 180) * Math.PI;
  const d = r + depth * Math.cos(n * a);
  return `${(d * Math.cos(a)).toFixed(2)} ${(d * Math.sin(a)).toFixed(2)}`;
}).join('L')}Z`;

const mix = (hex, other, share) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - share) + parseInt(other.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`;

export async function certificateHtml({ courseCode, name, date, id, verifyUrl, signatory = 'Authorised signatory' }) {
  const course = courses.find((c) => c.code === courseCode);
  if (!course) throw new Error(`No course ${courseCode}`);
  if (!name?.trim()) throw new Error('A certificate needs the learner’s name');
  const { accent } = course;
  const night = mix(accent, '#0d0f0b', 0.72);
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) throw new Error(`"${date}" is not a date`);
  const written = day.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const qr = await QRCode.toString(verifyUrl, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#191817', light: '#0000' } });

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${safe(name)} - ${safe(course.certificate)}</title><style>
@font-face{font-family:Geist;src:url(${font('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:GeistExt;src:url(${font('@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:Fraunces;src:url(${font('@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:FrauncesExt;src:url(${font('@fontsource-variable/fraunces/files/fraunces-latin-ext-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:Mono;src:url(${font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')})}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box;margin:0}
body{width:297mm;height:210mm;position:relative;overflow:hidden;background:#FBF8F3;color:#191817;font-family:Geist,GeistExt,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bg,.band{position:absolute;top:0;height:210mm}.bg{left:0;width:297mm}.band{left:0;width:86mm;background:${night};overflow:hidden}
.band svg.lines{position:absolute;left:0;top:0}.band::after{content:'';position:absolute;inset:0;background:linear-gradient(${night} 8%,${night}00 34%,${night}00 70%,${night} 92%)}.logo,.word,.seal,.badge{z-index:1}.logo{position:absolute;left:14mm;top:15mm;width:25mm}
.word{position:absolute;left:14mm;top:33mm;color:#FBF8F3;font-size:5.2mm;font-weight:600;letter-spacing:.02em}.word small{display:block;font-size:3.3mm;font-weight:400;color:#ffffffb0;margin-top:.8mm;letter-spacing:0}
.seal{position:absolute;left:11mm;top:75mm;width:64mm;height:64mm}
.badge{position:absolute;left:14mm;bottom:15mm;color:#FBF8F3;font-size:3.5mm;line-height:1.5;width:60mm}.badge b{display:block;font-size:4.4mm;font-weight:600}
.main{position:absolute;left:104mm;right:18mm;top:19mm;bottom:15mm}
h1{font-family:Fraunces,FrauncesExt,serif;font-weight:420;font-size:13.2mm;letter-spacing:-.02em;line-height:1}
.to{margin-top:14mm;font-size:4.6mm;color:#5d584f}
.name{font-family:Fraunces,FrauncesExt,serif;font-weight:560;letter-spacing:-.025em;line-height:1.1;white-space:nowrap;color:${mix(accent, '#000000', 0.25)};margin-top:3mm;font-size:21mm;transform-origin:left;display:inline-block}
.namebox{height:27mm;display:flex;align-items:flex-end}
.rule{height:.5mm;width:100%;background:linear-gradient(90deg,${accent},${accent}00);margin-top:3mm}
.text{margin-top:6.5mm;font-size:4.9mm;line-height:1.5;color:#3b3833;max-width:165mm}.text b{color:#191817;font-weight:600}
.award{margin-top:6mm;font-family:Fraunces,FrauncesExt,serif;font-weight:520;font-size:8.6mm;letter-spacing:-.015em;color:${accent}}
.foot{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1fr auto;gap:9mm;align-items:end}
.foot div{font-size:3.4mm;color:#5d584f}.foot strong{display:block;font-size:4.5mm;font-weight:600;color:#191817;padding-bottom:2mm;margin-bottom:2mm;border-bottom:.25mm solid #b9b4aa;min-height:8.5mm}
.foot .id{font-family:Mono,monospace;font-size:3.9mm}.sig strong{min-height:16mm}.qr{width:25mm;text-align:center}.qr svg{width:25mm;height:25mm;display:block;margin-bottom:1.6mm}
</style></head><body>
<svg class="bg" viewBox="0 0 297 210"><g fill="none" stroke="${accent}" stroke-width=".13" opacity=".22" transform="translate(256 134)">${[0, 1, 2, 3, 4, 5].map((i) => rosette(19 + i * 1.6, 48, 0.24, 7, i * 0.52)).join('')}</g>
<path d="M92 6H291V204H92" fill="none" stroke="${accent}" stroke-width=".25" opacity=".55"/><g fill="${accent}"><path d="M289.6 4.6h2.8v2.8h-2.8zM289.6 202.6h2.8v2.8h-2.8z"/></g></svg>
<div class="band"><svg class="lines" width="86mm" height="210mm" viewBox="0 0 86 210"><g fill="none" stroke="#A3E635" stroke-width=".14" opacity=".42" transform="translate(43 107)">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => rosette(46 + i * 6, 48, 0.24, 7, i * 0.39)).join('')}</g><path d="M85.2 0v210" stroke="#A3E635" stroke-width="1.6"/></svg>
<div class="logo">${logo}</div><div class="word">WEFIK<small>Learning</small></div>
<svg class="seal" viewBox="-100 -100 200 200"><defs><path id="ring" d="M0 69A69 69 0 1 1 .1 69"/><radialGradient id="metal" cx=".35" cy=".3"><stop stop-color="#e2ff9c"/><stop offset=".55" stop-color="#A3E635"/><stop offset="1" stop-color="#6f9f22"/></radialGradient></defs>
<path d="${scallop(93, 40, 3.2)}" fill="url(#metal)"/><circle r="85" fill="none" stroke="${night}" stroke-width="1"/><circle r="82" fill="${night}"/><circle r="55" fill="none" stroke="#A3E635" stroke-width="1"/>
<g fill="none" stroke="#A3E635" stroke-width=".35" opacity=".7">${[0, 1, 2].map((i) => rosette(46, 24, 0.14, 5, i * 0.7)).join('')}</g><circle r="38" fill="url(#metal)"/>
<text font-family="Geist" font-size="13" font-weight="600" fill="#FBF8F3" ><textPath href="#ring" textLength="420" lengthAdjust="spacing">WEFIK LEARNING • COURSE COMPLETED • </textPath></text>
<g transform="scale(.66)" fill="${night}" stroke="${night}">${EMBLEMS[course.emblem]}</g></svg>
<div class="badge"><b>${safe(course.title)}</b>${course.modules.length} modules, ${course.lessonCount} lessons</div></div>
<div class="main"><h1>Certificate of Completion</h1><p class="to">This certificate is presented to</p><div class="namebox"><div class="name">${safe(name)}</div></div><div class="rule"></div>
<p class="text">for watching every lesson of <b>${safe(course.title)}</b>, scoring at least <b>${course.passPercent}%</b> in every quiz, and passing the final assessment.</p><p class="award">${safe(course.certificate)}</p>
<div class="foot"><div><strong>${written}</strong>Date of completion<strong class="id" style="margin-top:4mm">${safe(id)}</strong>Certificate number</div><div class="sig"><strong></strong>${safe(signatory)}</div><div class="qr">${qr}Scan to verify</div></div></div>
<script>document.fonts.ready.then(()=>{const n=document.querySelector('.name'),w=document.querySelector('.main').clientWidth;if(n.offsetWidth>w)n.style.fontSize=(parseFloat(getComputedStyle(n).fontSize)*w/n.offsetWidth*.99)+'px';document.body.dataset.ready='1'})</script>
</body></html>`;
}

export async function printCertificates(items) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  try {
    for (const { out, preview, ...details } of items) {
      const page = await browser.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 2 });
      await page.setContent(await certificateHtml(details));
      await page.waitForSelector('body[data-ready]');
      mkdirSync(dirname(out), { recursive: true });
      await page.pdf({ path: out, width: '297mm', height: '210mm', printBackground: true });
      if (preview) await page.screenshot({ path: preview });
      await page.close();
      console.log(out);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, courseCode, name, date, id, verifyUrl, out] = process.argv.slice(2);
  if (command === 'samples') {
    await printCertificates(courses.map((c) => ({
      courseCode: c.code, name: 'Learner Name', date: '2026-12-30', id: `SAMPLE-${c.code}-0001`, verifyUrl: 'https://lms.wefik.in',
      out: join(root, 'certificates/samples', `${c.slug}.pdf`), preview: join(root, 'certificates/samples', `${c.slug}.png`),
    })));
  } else if (command === 'make' && out) await printCertificates([{ courseCode, name, date, id, verifyUrl, out: resolve(out) }]);
  else throw new Error('Use: samples, or make <courseCode> "<name>" <YYYY-MM-DD> <certificateId> <verifyUrl> <out.pdf>');
}
