import * as THREE from 'three';
import { caller, owner } from '/engine/characters.mjs';
import { counter, office, shop } from '/engine/sets.mjs';

const cross = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#ff8a7022"/><path d="M20 20l20 20M40 20L20 40" stroke="#ff8a70" stroke-width="6" stroke-linecap="round"/></svg>';

export default async function scenes(kit) {
  hook(kit);
  await intro(kit);
  idea(kit);
  call(kit, {
    id: 'wrong', title: 'The wrong way', intro: 'n5', callerLines: ['c1'], ownerLines: ['b1', 'b2'], review: 'n6', first: 'b1', patience: [0.75, 0.05],
  });
  call(kit, {
    id: 'right', title: 'A better way', intro: 'n7', callerLines: ['c2', 'c3'], ownerLines: ['b3', 'b4', 'b5'], review: 'n8', first: 'b3', patience: [0.75, 0.95],
  });
  steps(kit);
  busy(kit);
  recap(kit);
}

/** A ringing phone in 3D. */
function hook({ scene, tl, word, show, everyFrame, line }) {
  const s = scene('hook', `<div class="behind">${shop()}</div><canvas class="three" width="1920" height="1080"></canvas>
    <h2 class="abs q" style="left:1010px;top:300px;width:800px">What you say next decides…</h2>
    <h2 class="abs a lime" style="left:1010px;top:540px">they listen</h2>
    <h2 class="abs b bad" style="left:1010px;top:660px">or hang up</h2>`);
  const renderer = new THREE.WebGLRenderer({ canvas: s.$('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(1920, 1080, false);
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 12);

  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(roundedBox(2.5, 5, 0.32, 0.38), new THREE.MeshStandardMaterial({ color: '#4a4741', roughness: 0.3, metalness: 0.6 })));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 4.72), new THREE.MeshBasicMaterial({ map: phoneScreen(), transparent: true }));
  screen.position.z = 0.215;
  phone.add(screen);
  phone.position.x = -2.9;
  world.add(phone);
  const rings = [0, 1, 2].map(() => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: '#A3E635', transparent: true }));
    ring.position.set(-2.9, 0, -1);
    world.add(ring);
    return ring;
  });
  world.add(new THREE.AmbientLight('#fff', 1.2));
  const key = new THREE.DirectionalLight('#fff', 3);
  key.position.set(-3, 4, 6);
  const rim = new THREE.PointLight('#A3E635', 60);
  rim.position.set(0.5, 1, -1);
  world.add(key, rim);

  everyFrame.push((t) => {
    if (t >= s.end) return;
    const buzz = t % 1.8 < 1 ? Math.sin(t * 55) * 0.022 : 0;
    phone.rotation.set(-0.05, 0.42 - Math.min(t, 4) * 0.05, buzz);
    phone.scale.setScalar(1 - 0.35 * Math.exp(-t * 5));
    rings.forEach((ring, i) => {
      const p = (t / 1.8 + i / 3) % 1;
      ring.scale.setScalar(1.8 + p * 1.7);
      ring.material.opacity = (1 - p) * 0.55;
    });
    renderer.render(world, camera);
  });
  show(s.$('.q'), word('n1', 'What') - 0.1);
  show(s.$('.a'), word('n1', 'listen') - 0.15);
  show(s.$('.b'), word('n1', 'hang') - 0.25);
  void tl; void line;
}

function roundedBox(w, h, depth, r) {
  const p = new THREE.Shape();
  const [x, y] = [-w / 2, -h / 2];
  p.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r)
    .quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r)
    .lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(p, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 16 });
  return g.translate(0, 0, -depth / 2);
}

function phoneScreen() {
  const c = Object.assign(document.createElement('canvas'), { width: 672, height: 1416 });
  const g = c.getContext('2d');
  g.fillStyle = '#1b1a18';
  g.beginPath(); g.roundRect(0, 0, 672, 1416, 96); g.fill();
  g.textAlign = 'center';
  g.fillStyle = '#b9b4aa'; g.font = '44px sans-serif'; g.fillText('Incoming call', 336, 260);
  g.fillStyle = '#FBF8F3'; g.font = '600 72px sans-serif'; g.fillText('Unknown', 336, 370); g.fillText('number', 336, 456);
  g.fillStyle = '#35322d'; g.beginPath(); g.arc(336, 700, 120, 0, 7); g.fill();
  g.fillStyle = '#b9b4aa'; g.font = '600 130px sans-serif'; g.fillText('?', 336, 746);
  for (const [x, colour, turn] of [[180, '#ff8a70', 2.35], [492, '#A3E635', 0]]) {
    g.fillStyle = colour; g.beginPath(); g.arc(x, 1140, 84, 0, 7); g.fill();
    g.save(); g.translate(x, 1140); g.rotate(turn); g.scale(3, 3); g.fillStyle = '#191817';
    g.fill(new Path2D('M-10-12c-3 3-3 6-1 10 3 6 7 10 13 13 4 2 7 2 10-1l1-2c1-1 0-2-1-3l-4-3c-1-1-2-1-3 0l-2 2c-4-2-6-4-8-8l2-2c1-1 1-2 0-3l-3-4c-1-1-2-2-3-1z'));
    g.restore();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** The logo intro made in Blender: 90 numbered pictures. */
async function intro({ scene, everyFrame, tl }) {
  const s = scene('intro', `<img class="frames"><div class="abs tag" style="left:0;width:1920px;top:850px;text-align:center;font-size:38px">Telecaller course</div>`);
  const pictures = await Promise.all(Array.from({ length: 90 }, async (_, i) => {
    const img = new Image();
    img.src = `/assets/intro/${String(i + 1).padStart(4, '0')}.jpg`;
    await img.decode();
    return img.src;
  }));
  const img = s.$('.frames');
  tl.fromTo(s.$('.tag'), { opacity: 0 }, { opacity: 1 }, s.start + 1.3);
  everyFrame.push(async (t) => {
    if (t < s.start || t >= s.end) return;
    const src = pictures[Math.min(89, Math.floor((t - s.start) * 30 + 1e-6))];
    if (img.src !== src) { img.src = src; await img.decode(); }
  });
}

const narration = (kit, sceneId) => kit.lesson.scenes.find((s) => s.id === sceneId).lines.filter((l) => l.speaker === 'narrator').map((l) => l.id);

function idea(kit) {
  const { scene, tl, word, show, hide, line, person } = kit;
  const cards = [['Who is this?', 'Your name + WEFIK', 90, 200], ['Why are you calling me?', 'One true reason', 690, 90], ['How long will it take?', 'One minute', 1290, 200]];
  const s = scene('idea', `
    <div class="abs title" style="left:150px;top:300px"><div class="tag lime mono" style="margin-bottom:28px;font-size:36px">Lesson 5.2</div><h1>Your first<br>20 seconds</h1></div>
    <div class="abs host" style="left:1080px;top:190px;width:700px">${caller()}</div>
    <div class="abs him" style="left:680px;top:420px;width:560px">${owner()}</div>
    ${cards.map(([q, a, x, y], i) => `<div class="think q${i}" style="left:${x}px;top:${y}px"><div class="q">${q}</div><div class="ans">${a}</div></div>`).join('')}
    <svg class="abs dots" style="left:0;top:0" width="1920" height="1080">${[[650, 480, 14], [715, 520, 9], [960, 376, 14], [960, 412, 9], [1270, 480, 14], [1205, 520, 9]].map(([x, y, r], i) => `<circle class="d${i >> 1}" cx="${x}" cy="${y}" r="${r}" fill="#FBF8F3"/>`).join('')}</svg>
    <div class="abs job" style="left:0;top:560px;width:1920px;text-align:center"><div class="soft" style="font-size:52px;margin-bottom:18px">Your only goal</div><h1 class="lime">Earn the next minute</h1></div>`);
  person(s.$('.host svg'), ['n2']);
  person(s.$('.him svg'), ['b1']);
  show(s.$('.title'), s.start + 0.25, { x: -60 });
  tl.fromTo(s.$('.host'), { y: 260, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, s.start + 0.2);
  hide([s.$('.title'), s.$('.host')], line('n3').start - 0.4);
  tl.fromTo(s.$('.him'), { y: 420, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, line('n3').start - 0.15);
  ['Who', 'Why', 'how'].forEach((w, i) => {
    const at = word('n3', w) - 0.2;
    tl.fromTo(s.$$(`.d${i}`), { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: -0.08 }, at - 0.1);
    tl.fromTo(s.$(`.q${i}`), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.7)' }, at);
  });
  s.$$('.ans').forEach((a, i) => tl.fromTo(a, { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: 'back.out(1.6)' }, word('n4', 'Answer') + 0.3 + i * 0.7));
  tl.to(s.$('.him'), { y: 520, opacity: 0, duration: 0.5, ease: 'power2.in' }, word('n4', 'You', 1) - 0.5);
  tl.to(s.$('.dots'), { opacity: 0, duration: 0.3 }, word('n4', 'You', 1) - 0.5);
  tl.fromTo(s.$('.job'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, ease: 'back.out(1.5)' }, word('n4', 'You', 1));
}

/** The same call, played badly and then well, in two rooms side by side. */
function call({ scene, tl, show, hide, bubble, person, line, word, everyFrame }, o) {
  const good = o.id === 'right';
  const s = scene(o.id, `
    <div class="play">
      <div class="room l"><div class="abs cam" style="inset:0">${office()}</div><div class="abs who-c" style="left:170px;top:360px;width:560px">${caller()}</div></div>
      <div class="room r"><div class="abs cam" style="inset:0">${shop()}</div><div class="glow"></div><div class="abs who-o" style="left:330px;top:318px;width:540px">${owner()}</div>${counter()}<div class="shade"></div></div>
      <svg class="slash" width="1920" height="1080"><path d="M1034 0L894 1080" stroke="${good ? '#A3E635' : '#ff8a70'}" stroke-width="12"/></svg>
      <div class="hud" style="left:60px"><span>${good ? 'Riya, WEFIK' : 'Caller'}</span><span class="mono secs lime" style="min-width:64px"></span></div>
      <div class="hud" style="right:60px"><span>Shop owner (example)</span><div class="meter"><b></b></div></div>
      ${good ? ['Who', 'Why', 'How long'].map((c, i) => `<div class="chip k${i}" style="left:${524 + i * 232}px;top:46px">${c}</div>`).join('') : ''}
      ${[...o.callerLines, ...o.ownerLines].map((id) => `<div class="bubble ${id[0] === 'b' ? 'owner' : ''} l-${id}"></div>`).join('')}
      <div class="abs over" style="inset:0;background:#150705cc;display:grid;place-items:center"><h1 class="bad">Call ended</h1></div>
    </div>
    <h2 class="abs title ${good ? 'lime' : 'bad'}" style="left:0;width:1920px;top:390px;text-align:center;font-size:170px">${o.title}</h2>
    <div class="review"></div>`);
  const callStart = line(o.first).start;
  const callEnd = line(o.ownerLines.at(-1)).end;
  const review = line(o.review).start;
  tl.fromTo(s.$('.title'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, ease: 'back.out(1.5)' }, s.start + 0.3);
  tl.to(s.$('.title'), { opacity: 0, scale: 1.25, duration: 0.35, ease: 'power2.in' }, callStart - 1.6);
  tl.set(s.$('.over'), { opacity: 0 }, s.start);
  tl.fromTo(s.$('.room.l'), { x: -1100 }, { x: 0, duration: 0.8 }, callStart - 1.45);
  tl.fromTo(s.$('.room.r'), { x: 1100 }, { x: 0, duration: 0.8 }, callStart - 1.45);
  tl.fromTo([s.$('.slash'), ...s.$$('.hud'), ...s.$$('.chip')], { opacity: 0 }, { opacity: 1, duration: 0.3 }, callStart - 0.8);
  s.$$('.cam').forEach((cam) => tl.fromTo(cam, { scale: 1 }, { scale: 1.07, duration: review - callStart + 1.5, ease: 'none' }, callStart - 1.45));
  person(s.$('.who-c svg'), o.callerLines);
  person(s.$('.who-o svg'), o.ownerLines);

  const spots = { b1: [1290, 250], c1: [110, 160], b2: [1250, 250], b3: [1290, 250], c2: [110, 160], b4: [1290, 250], c3: [110, 180], b5: [1200, 250] };
  for (const id of [...o.callerLines, ...o.ownerLines]) {
    const el = s.$(`.l-${id}`);
    const [x, y] = spots[id];
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, maxWidth: '800px', whiteSpace: id[0] === 'c' ? 'normal' : 'nowrap', fontSize: id[0] === 'c' ? '38px' : '46px' });
    el.style.setProperty('--tail', id[0] === 'c' ? '330px' : '110px');
    bubble(el, id);
  }

  const bar = s.$('.meter b');
  tl.set(bar, { scaleX: o.patience[0], backgroundColor: '#A3E635' }, s.start);
  tl.to(bar, { scaleX: o.patience[1], backgroundColor: good ? '#A3E635' : '#ff8a70', duration: callEnd - callStart, ease: 'none' }, callStart);
  const from = line(o.callerLines[0]).start;
  everyFrame.push((t) => {
    if (t < s.start || t >= s.end) return;
    s.$('.secs').textContent = `${Math.floor(Math.max(0, Math.min(t, callEnd) - from))}s`;
    s.$$('.lamps').forEach((l) => { l.style.opacity = 0.9 + 0.1 * Math.sin(t * 2.2); });
  });

  if (good) {
    hide([s.$('.l-b3')], line('c2').start + 0.6);
    hide([s.$('.l-c2'), s.$('.l-b4')], line('c3').start - 0.15);
    const lit = { borderColor: '#A3E635', backgroundColor: '#A3E635', color: '#191817', duration: 0.3 };
    [['k0', word('c2', 'Riya')], ['k1', word('c3', 'website')], ['k2', word('c3', 'minute')]].forEach(([k, at]) => {
      tl.to(s.$(`.${k}`), lit, at);
      tl.fromTo(s.$(`.${k}`), { scale: 1 }, { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }, at);
    });
    tl.to(s.$('.glow'), { opacity: 1, duration: 1.2 }, line('b5').start);
    s.$('.review').innerHTML = `<svg class="abs" style="inset:0" width="1920" height="1080">${Array.from({ length: 70 }, (_, i) => `<path class="bit" d="M0 0l26 9-9 24z" fill="${['#A3E635', '#51731A', '#FBF8F3', '#f2a93b'][i % 4]}"/>`).join('')}</svg>
      <h1 class="abs yes" style="left:0;width:1920px;top:350px;text-align:center;font-size:170px">They said <span class="lime">yes</span></h1><div class="abs yes2 soft" style="left:0;width:1920px;top:570px;text-align:center;font-size:64px">to one minute</div>`;
    hide(s.$('.play'), review - 0.35);
    tl.fromTo(s.$('.yes'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, ease: 'back.out(1.6)' }, review);
    show(s.$('.yes2'), review + 0.35);
    const bits = s.$$('.bit');
    everyFrame.push((t) => {
      const age = t - review;
      const chance = (i, k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
      bits.forEach((bit, i) => {
        const spread = (chance(i, 1) * 2 - 1) * 1000 * (1 - Math.exp(-2.4 * Math.max(0, age)));
        const y = 560 - (280 + chance(i, 2) * 480) * age + 200 * age * age;
        bit.setAttribute('transform', `translate(${960 + spread} ${y}) rotate(${age * (chance(i, 3) * 720 - 360)}) scale(${0.8 + chance(i, 4) * 0.9})`);
        bit.style.opacity = age > 0 && age < 5 ? Math.min(1, (5 - age) / 1.5) : 0;
      });
    });
    return;
  }
  hide(s.$('.l-b1'), line('c1').start + 0.9);
  tl.set(s.$('.who-o .smile'), { attr: { d: 'M176 260q24 -16 48 0' } }, line('c1').start + 2);
  tl.to(s.$('.who-o .brows'), { attr: { transform: 'translate(0 8)' }, duration: 0.4 }, line('c1').start + 2);
  tl.to(s.$('.shade'), { opacity: 0.5, duration: line('b2').start - line('c1').start - 1, ease: 'none' }, line('c1').start + 1);
  tl.fromTo(s.$('.over'), { opacity: 0 }, { opacity: 1, duration: 0.25 }, line('b2').end + 0.25);
  tl.fromTo(s.$('.over h1'), { scale: 1.6 }, { scale: 1, duration: 0.35 }, line('b2').end + 0.25);
  hide(s.$('.play'), review - 0.4);
  const faults = ['Never said their own name', 'Listed every service', 'Never asked if it was a good time'];
  s.$('.review').innerHTML = `<div class="abs host" style="left:1230px;top:300px;width:600px">${caller()}</div><h2 class="abs what" style="left:150px;top:150px;font-size:110px">What went wrong?</h2>${faults.map((f, i) => `<div class="card point f${i}" style="left:150px;top:${340 + i * 180}px;width:1030px;height:148px;padding:0 40px;background:#1f1e1cee">${cross}<span>${f}</span></div>`).join('')}`;
  person(s.$('.review .host svg'), ['n6']);
  tl.fromTo(s.$('.review .host'), { y: 300, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, review - 0.1);
  show(s.$('.what'), review);
  show(s.$('.f0'), word('n6', 'never') - 0.2, { x: -60 });
  show(s.$('.f1'), word('n6', 'listed') - 0.2, { x: -60 });
  show(s.$('.f2'), word('n6', 'never', 1) - 0.2, { x: -60 });
}

function steps(kit) {
  const { scene, tl, show, line, person } = kit;
  const list = [
    ['n10', 'Greet, name, WEFIK', '“Good morning. This is Riya from WEFIK.”'],
    ['n11', 'Check the person', '“Am I speaking with the owner of Sharma Sweets?”'],
    ['n12', 'One true reason', '“I looked for your shop online and could not find a website.”'],
    ['n13', 'Ask for one minute', '“May I take one minute to tell you why I called?”'],
  ];
  const s = scene('steps', `<h2 class="abs head" style="left:120px;top:64px">The opening, in four steps</h2>
    <div class="abs host" style="left:1240px;top:260px;width:640px">${caller()}</div>
    ${list.map(([, what, say], i) => `<div class="card step s${i}" style="top:${184 + i * 190}px"><div class="num">${i + 1}</div><div><div class="do">${what}</div><div class="say">${say}</div></div></div>`).join('')}`);
  person(s.$('.host svg'), narration(kit, 'steps'));
  tl.fromTo(s.$('.host'), { x: 500, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }, s.start + 0.25);
  show(s.$('.head'), s.start + 0.3);
  list.forEach(([id], i) => {
    const el = s.$(`.s${i}`);
    show(el, line(id).start - 0.2, { x: -120 });
    tl.fromTo(s.$(`.s${i} .num`), { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, line(id).start - 0.05);
    tl.to(el, { borderColor: '#A3E635', duration: 0.3 }, line(id).start);
    if (list[i + 1]) tl.to(el, { borderColor: '#3a3834', opacity: 0.62, duration: 0.3 }, line(list[i + 1][0]).start);
  });
  tl.to(s.$$('.step'), { opacity: 1, borderColor: '#A3E635', duration: 0.4 }, line('n13').end + 0.1);
}

function busy({ scene, tl, show, hide, line, word, person }) {
  const s = scene('busy', `
    <h2 class="abs head" style="left:120px;top:64px">If they say “I’m busy”</h2>
    <h2 class="abs head2" style="left:120px;top:64px">If they say “Don’t call again”</h2>
    <div class="avatar o" style="left:120px;top:210px">${owner()}</div><div class="avatar c" style="left:1650px;top:350px">${caller()}</div>
    <div class="bubble owner them" style="left:310px;top:230px;--tail:40px">I’m busy.</div>
    <div class="bubble you" style="--tail:calc(100% - 76px);right:310px;top:368px;max-width:1180px">No problem. When is a good time to call back, today or tomorrow?</div>
    <div class="bubble owner them2" style="left:310px;top:230px;--tail:40px">Please don’t call me again.</div>
    <div class="bubble you2" style="--tail:calc(100% - 76px);right:310px;top:368px">I’m sorry. We will not call again.</div>
    <div class="abs log" style="left:120px;top:590px;width:1680px"><div class="tag" style="margin-bottom:18px">Outreach Log (example)</div>
      <div class="card" style="position:relative;overflow:hidden">
        <div class="row head"><span>Lead ID</span><span>Channel</span><span>Agent</span><span>Outcome</span></div>
        <div class="row"><span class="mono">EXAMPLE-1</span><span>Call</span><span>Riya</span><span class="o1 lime">Busy - call back</span></div>
        <div class="row r2"><span class="mono">EXAMPLE-2</span><span>Call</span><span>Riya</span><span class="o2 bad">Asked not to contact</span></div>
      </div></div>`);
  person(s.$('.avatar.o svg'), ['b2']);
  person(s.$('.avatar.c svg'), ['n14', 'n16']);
  const pop = (el, at) => tl.fromTo(el, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)' }, at);
  show(s.$('.head'), s.start + 0.3);
  pop(s.$('.avatar.o'), word('n14', "I'm") - 0.3);
  pop(s.$('.them'), word('n14', "I'm") - 0.1);
  pop(s.$('.avatar.c'), word('n14', 'no') - 0.3);
  pop(s.$('.you'), word('n14', 'no') - 0.1);
  show(s.$('.log'), line('n15').start - 0.2);
  pop(s.$('.o1'), word('n15', 'Busy'));
  hide([s.$('.head'), s.$('.them'), s.$('.you')], line('n16').start - 0.4);
  show(s.$('.head2'), line('n16').start);
  pop(s.$('.them2'), word('n16', 'not') - 0.2);
  pop(s.$('.you2'), word('n16', 'sorry') - 0.1);
  show(s.$('.r2'), word('n16', 'log') - 0.1, { y: 0 });
  pop(s.$('.o2'), word('n16', 'Asked'));
}

function recap({ scene, tl, show, hide, line, word, person }) {
  const s = scene('recap', `
    ${['Who you are', 'Why you are calling', 'One minute'].map((w, i) => `<h1 class="abs w${i}" style="left:150px;top:${230 + i * 190}px"><span class="mono lime" style="font-size:60px;margin-right:50px;vertical-align:24px">${i + 1}</span>${w}</h1>`).join('')}
    <div class="abs host" style="left:1350px;top:340px;width:560px">${caller()}</div>
    <div class="turn">
      <h2 class="abs" style="left:150px;top:150px;font-size:110px">Your turn</h2>
      ${['Write your own opening', 'Read it aloud with a timer', 'Longer than 20 seconds? Make it shorter', 'Take the quiz'].map((w, i) => `<div class="point p${i}" style="left:150px;top:${350 + i * 120}px"><span class="mono lime">${i + 1}</span><span>${w}</span></div>`).join('')}
      <svg class="abs clock" style="left:1330px;top:300px" width="420" height="420" viewBox="0 0 480 480">
        <circle cx="240" cy="240" r="205" fill="none" stroke="#35322d" stroke-width="22"/>
        <circle class="arc" cx="240" cy="240" r="205" fill="none" stroke="#A3E635" stroke-width="22" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 240 240)"/>
        <text x="240" y="292" text-anchor="middle" font-size="150" font-weight="550" fill="#FBF8F3" font-family="Geist Variable">20</text></svg>
    </div>
    <img class="abs logo" src="/assets/logo.svg" style="left:1590px;top:830px;width:180px">`);
  person(s.$('.host svg'), ['n17']);
  tl.fromTo(s.$('.host'), { y: 300, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, s.start + 0.2);
  hide(s.$('.host'), line('n18').start - 0.45);
  show(s.$('.w0'), word('n17', 'Who') - 0.15, { x: -40 });
  show(s.$('.w1'), word('n17', 'Why') - 0.15, { x: -40 });
  show(s.$('.w2'), word('n17', 'one') - 0.15, { x: -40 });
  hide([s.$('.w0'), s.$('.w1'), s.$('.w2')], line('n18').start - 0.45);
  tl.fromTo(s.$('.turn'), { opacity: 0 }, { opacity: 1 }, line('n18').start - 0.1);
  show(s.$('.p0'), word('n18', 'Write') - 0.15, { x: -30 });
  show(s.$('.p1'), word('n18', 'read') - 0.15, { x: -30 });
  show(s.$('.p2'), word('n18', 'If') - 0.15, { x: -30 });
  show(s.$('.p3'), word('n18', 'quiz') - 0.4, { x: -30 });
  tl.fromTo(s.$('.arc'), { strokeDashoffset: 0 }, { strokeDashoffset: 100, duration: line('n18').end - word('n18', 'read'), ease: 'none' }, word('n18', 'read'));
  show(s.$('.logo'), line('n18').end, { y: 10 });
}
