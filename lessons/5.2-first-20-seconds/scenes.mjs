import * as THREE from 'three';
import { caller, owner } from '/engine/characters.mjs';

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
  const s = scene('hook', `<canvas class="three" width="1920" height="1080"></canvas>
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

function idea({ scene, tl, word, show, hide, line }) {
  const cards = [['Who is this?', 'Your name and WEFIK'], ['Why are you calling me?', 'One true reason'], ['How long will it take?', 'One minute']];
  const s = scene('idea', `
    <div class="abs title" style="left:150px;top:350px"><div class="tag lime mono" style="margin-bottom:28px">Lesson 5.2</div><h1>Your first<br>20 seconds</h1></div>
    <svg class="abs clock" style="left:1230px;top:260px" width="480" height="480" viewBox="0 0 480 480">
      <circle cx="240" cy="240" r="205" fill="none" stroke="#35322d" stroke-width="22"/>
      <circle class="arc" cx="240" cy="240" r="205" fill="none" stroke="#A3E635" stroke-width="22" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 240 240)"/>
      <text x="240" y="292" text-anchor="middle" font-size="150" font-weight="550" fill="#FBF8F3" font-family="Geist Variable">20</text></svg>
    <h2 class="abs head" style="left:150px;top:130px">Three questions in their mind</h2>
    ${cards.map(([q, a], i) => `<div class="card q${i}" style="left:${150 + i * 550}px;top:330px;width:520px;height:420px;padding:44px">
      <div class="mono lime" style="font-size:40px">${i + 1}</div><div style="font-size:56px;font-weight:550;letter-spacing:-.03em;line-height:1.12;margin-top:34px">${q}</div>
      <div class="ans lime" style="position:absolute;bottom:44px;font-size:38px">${a}</div></div>`).join('')}
    <h2 class="abs job" style="left:150px;top:810px;font-size:68px">Your only goal: <span class="lime">earn the next minute</span></h2>`);
  show(s.$('.title'), s.start + 0.2);
  show(s.$('.clock'), s.start + 0.35, { scale: 0.85 });
  tl.fromTo(s.$('.arc'), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: line('n2').end - s.start - 0.4, ease: 'none' }, s.start + 0.4);
  hide([s.$('.title'), s.$('.clock')], line('n3').start - 0.45);
  show(s.$('.head'), line('n3').start);
  show(s.$('.q0'), word('n3', 'Who') - 0.15);
  show(s.$('.q1'), word('n3', 'Why') - 0.15);
  show(s.$('.q2'), word('n3', 'how') - 0.15);
  s.$$('.ans').forEach((a, i) => show(a, word('n4', 'Answer') + 0.2 + i * 0.6, { y: 14 }));
  show(s.$('.job'), word('n4', 'earning') - 0.2);
}

/** The same call scene, played badly and then well. */
function call({ scene, tl, show, hide, bubble, person, line, word, everyFrame }, o) {
  const good = o.id === 'right';
  const s = scene(o.id, `
    <h2 class="abs title ${good ? 'lime' : 'bad'}" style="left:0;width:1920px;top:400px;text-align:center;font-size:120px">${o.title}</h2>
    <div class="play">
      <div class="abs who-c" style="left:110px;top:400px;width:400px">${caller()}</div>
      <div class="abs who-o" style="left:1410px;top:400px;width:400px">${owner()}</div>
      <div class="name" style="left:100px;top:350px">${good ? 'Riya, WEFIK' : 'Caller'}</div>
      <div class="name" style="left:1400px;top:350px">Shop owner (example)</div>
      <div class="abs tag" style="left:1410px;top:226px;width:400px;text-align:center;font-size:28px">Interest</div>
      <div class="meter" style="left:1460px;top:280px;width:300px"><b></b></div>
      ${good ? `<div class="chips">${['Who', 'Why', 'How long'].map((c, i) => `<div class="chip k${i}" style="left:${435 + i * 360}px;top:70px">${c}</div>`).join('')}</div>` : ''}
      <div class="abs mono secs" style="left:150px;top:226px;width:320px;text-align:center;font-size:62px"></div>
      ${[...o.callerLines, ...o.ownerLines].map((id) => `<div class="bubble ${id[0] === 'b' ? 'owner' : ''} l-${id}"></div>`).join('')}
    </div>
    <div class="review"></div>`);
  const callStart = line(o.first).start;
  const review = line(o.review).start;
  show(s.$('.title'), s.start + 0.2, { scale: 0.92 });
  hide(s.$('.title'), callStart - 1.6);
  tl.fromTo(s.$('.play'), { opacity: 0 }, { opacity: 1 }, callStart - 1.35);
  person(s.$('.who-c svg'), o.callerLines);
  person(s.$('.who-o svg'), o.ownerLines);
  if (!good) tl.set(s.$('.who-o .smile'), { attr: { d: 'M178 258q22 -14 44 0' } }, line('c1').start + 3);

  const spots = { b1: [1000, 240], c1: [560, 400], b2: [870, 760], b3: [1000, 200], c2: [560, 330], b4: [1010, 660], c3: [560, 330], b5: [900, 640] };
  for (const id of [...o.callerLines, ...o.ownerLines]) {
    const el = s.$(`.l-${id}`);
    const [x, y] = spots[id];
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, maxWidth: '800px' });
    if (id[0] === 'b') Object.assign(el.style, { left: 'auto', right: `${1920 - 1370}px` });
    bubble(el, id);
  }

  const bar = s.$('.meter b');
  const callEnd = line(o.ownerLines.at(-1)).end;
  tl.set(bar, { scaleX: o.patience[0], backgroundColor: '#A3E635' }, s.start);
  tl.to(bar, { scaleX: o.patience[1], backgroundColor: good ? '#A3E635' : '#ff8a70', duration: callEnd - callStart, ease: 'none' }, callStart);
  const from = line(o.callerLines[0]).start;
  everyFrame.push((t) => {
    if (t < s.start || t >= s.end) return;
    s.$('.secs').textContent = `${Math.floor(Math.max(0, Math.min(t, callEnd) - from))}s`;
  });

  if (good) {
    hide([s.$('.l-b3')], line('c2').start - 0.1);
    hide([s.$('.l-c2'), s.$('.l-b4')], line('c3').start - 0.2);
    const lit = { borderColor: '#A3E635', backgroundColor: '#A3E635', color: '#191817', duration: 0.3 };
    tl.to(s.$('.k0'), lit, word('c2', 'Riya'));
    tl.to(s.$('.k1'), lit, word('c3', 'website'));
    tl.to(s.$('.k2'), lit, word('c3', 'minute'));
    s.$('.review').innerHTML = `<h2 class="abs yes" style="left:0;width:1920px;top:380px;text-align:center;font-size:120px">They said <span class="lime">yes</span><br>to one minute</h2>`;
    hide(s.$('.play'), review - 0.4);
    show(s.$('.yes'), review, { scale: 0.92 });
    return;
  }
  hide(s.$('.l-b1'), line('c1').start - 0.1);
  const over = document.createElement('h2');
  over.className = 'abs bad';
  over.style.cssText = 'left:0;width:1920px;top:110px;text-align:center';
  over.textContent = 'Call ended';
  s.$('.play').append(over);
  show(over, line('b2').end + 0.25, { scale: 0.9 });
  hide(s.$('.play'), review - 0.4);
  const faults = ['Never said their own name', 'Listed every service', 'Never asked if it was a good time'];
  s.$('.review').innerHTML = `<h2 class="abs what" style="left:300px;top:190px">What went wrong?</h2>${faults.map((f, i) => `<div class="point f${i}" style="left:300px;top:${370 + i * 130}px">${cross}<span>${f}</span></div>`).join('')}`;
  show(s.$('.what'), review);
  show(s.$('.f0'), word('n6', 'never') - 0.2, { x: -30 });
  show(s.$('.f1'), word('n6', 'listed') - 0.2, { x: -30 });
  show(s.$('.f2'), word('n6', 'never', 1) - 0.2, { x: -30 });
}

function steps({ scene, tl, show, line }) {
  const list = [
    ['n10', 'Greet, name, WEFIK', '“Good morning. This is Riya from WEFIK.”'],
    ['n11', 'Check the person', '“Am I speaking with the owner of Sharma Sweets?”'],
    ['n12', 'One true reason', '“I looked for your shop online and could not find a website.”'],
    ['n13', 'Ask for one minute', '“May I take one minute to tell you why I called?”'],
  ];
  const s = scene('steps', `<h2 class="abs head" style="left:150px;top:90px">The opening, in four steps</h2>
    ${list.map(([, what, say], i) => `<div class="card step s${i}" style="top:${225 + i * 178}px"><div class="num">${i + 1}</div><div class="do">${what}</div><div class="say">${say}</div></div>`).join('')}`);
  show(s.$('.head'), s.start + 0.2);
  list.forEach(([id], i) => {
    const el = s.$(`.s${i}`);
    show(el, line(id).start - 0.2, { x: -50 });
    tl.to(el, { borderColor: '#A3E635', duration: 0.3 }, line(id).start);
    tl.to(el, { borderColor: '#3a3834', duration: 0.3 }, list[i + 1] ? line(list[i + 1][0]).start : s.end - 0.6);
  });
}

function busy({ scene, tl, show, hide, line, word }) {
  const s = scene('busy', `
    <h2 class="abs head" style="left:150px;top:110px">If they say “I’m busy”</h2>
    <div class="bubble owner them" style="left:150px;top:270px">I’m busy.</div>
    <div class="bubble you" style="left:560px;top:270px;max-width:1210px">No problem. When is a good time to call back, today or tomorrow?</div>
    <h2 class="abs head2" style="left:150px;top:110px">If they say “Don’t call again”</h2>
    <div class="bubble owner them2" style="left:150px;top:270px">Please don’t call me again.</div>
    <div class="bubble you2" style="left:830px;top:270px">I’m sorry. We will not call again.</div>
    <div class="abs log" style="left:150px;top:490px;width:1620px"><div class="tag" style="margin-bottom:20px">Outreach Log (example)</div>
      <div class="card" style="position:relative;overflow:hidden">
        <div class="row head"><span>Lead ID</span><span>Channel</span><span>Agent</span><span>Outcome</span></div>
        <div class="row"><span class="mono">EXAMPLE-1</span><span>Call</span><span>Riya</span><span class="o1 lime">Busy - call back</span></div>
        <div class="row r2"><span class="mono">EXAMPLE-2</span><span>Call</span><span>Riya</span><span class="o2 bad">Asked not to contact</span></div>
      </div></div>`);
  show(s.$('.head'), s.start + 0.2);
  show(s.$('.them'), word('n14', "I'm") - 0.1, { scale: 0.94 });
  show(s.$('.you'), word('n14', 'no') - 0.1, { scale: 0.94 });
  show(s.$('.log'), line('n15').start - 0.2);
  show(s.$('.o1'), word('n15', 'Busy'), { x: -20 });
  hide([s.$('.head'), s.$('.them'), s.$('.you')], line('n16').start - 0.4);
  show(s.$('.head2'), line('n16').start);
  show(s.$('.them2'), word('n16', 'not') - 0.2, { scale: 0.94 });
  show(s.$('.you2'), word('n16', 'sorry') - 0.1, { scale: 0.94 });
  show(s.$('.r2'), word('n16', 'log') - 0.1, { y: 0 });
  show(s.$('.o2'), word('n16', 'Asked'), { x: -20 });
  void tl;
}

function recap({ scene, tl, show, hide, line, word }) {
  const s = scene('recap', `
    ${['Who you are', 'Why you are calling', 'One minute'].map((w, i) => `<h1 class="abs w${i}" style="left:150px;top:${230 + i * 190}px"><span class="mono lime" style="font-size:60px;margin-right:50px;vertical-align:24px">${i + 1}</span>${w}</h1>`).join('')}
    <div class="turn">
      <h2 class="abs" style="left:150px;top:150px;font-size:110px">Your turn</h2>
      ${['Write your own opening', 'Read it aloud with a timer', 'Longer than 20 seconds? Make it shorter', 'Take the quiz'].map((w, i) => `<div class="point p${i}" style="left:150px;top:${350 + i * 120}px"><span class="mono lime">${i + 1}</span><span>${w}</span></div>`).join('')}
      <svg class="abs clock" style="left:1330px;top:300px" width="420" height="420" viewBox="0 0 480 480">
        <circle cx="240" cy="240" r="205" fill="none" stroke="#35322d" stroke-width="22"/>
        <circle class="arc" cx="240" cy="240" r="205" fill="none" stroke="#A3E635" stroke-width="22" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 240 240)"/>
        <text x="240" y="292" text-anchor="middle" font-size="150" font-weight="550" fill="#FBF8F3" font-family="Geist Variable">20</text></svg>
    </div>
    <img class="abs logo" src="/assets/logo.svg" style="left:1590px;top:830px;width:180px">`);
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
