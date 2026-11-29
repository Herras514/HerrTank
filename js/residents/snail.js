(() => {
'use strict';
const TAU = Math.PI * 2, TRAIL_S = 45, ALGAE_MAX = 9000;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
let A = null, s = null, trail = [], clock = 0, grab = null;
let algae = null, ag = null, aScale = 3, specks = 0, growT = 0, sizeW = 0, sizeH = 0;
let shellTop = null, shellSide = null, spriteR = 0;
const target = { snail: true };

const K = () => clamp(A.W() / 1400, 1, 2.4);
const glassy = m => m === 'glass' || m === 'mount' || m === 'letgo';

function stripes(g, r, ang){
  g.save(); g.rotate(ang); g.strokeStyle = 'rgba(28,18,8,0.92)'; g.lineJoin = 'round';
  for (let y = -r * 1.1, i = 0; y < r * 1.1; y += r * 0.24, i++){
    g.lineWidth = r * (0.075 + (i % 2) * 0.03);
    g.beginPath();
    for (let x = -r * 1.2, k = 0; x <= r * 1.2; x += r * 0.16, k++) g.lineTo(x, y + (k % 2 ? 1 : -1) * r * 0.06);
    g.stroke();
  }
  g.restore();
}
function sprites(r){
  spriteR = r;
  const S = 2, pad = 4, n = Math.ceil((r * 2 + pad * 2) * S);
  shellTop = document.createElement('canvas'); shellTop.width = shellTop.height = n;
  let g = shellTop.getContext('2d'); g.scale(S, S); g.translate(r + pad, r + pad);
  const shape = () => { g.beginPath(); g.ellipse(0, 0, r * 0.78, r * 0.68, 0, 0, TAU); };
  let grd = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r * 0.8); grd.addColorStop(0, '#f0c968'); grd.addColorStop(0.65, '#c4943a'); grd.addColorStop(1, '#7a521c');
  g.fillStyle = grd; shape(); g.fill();
  g.save(); shape(); g.clip(); stripes(g, r, 1.1);
  const sp = g.createRadialGradient(-r * 0.42, 0, 0, -r * 0.42, 0, r * 0.3); sp.addColorStop(0, 'rgba(250,225,160,1)'); sp.addColorStop(1, 'rgba(250,225,160,0)');
  g.fillStyle = sp; g.beginPath(); g.arc(-r * 0.42, 0, r * 0.3, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(60,35,10,0.8)'; g.lineWidth = r * 0.05; g.beginPath();
  for (let a = 0; a < TAU * 1.6; a += 0.3){ const d = r * 0.03 + a * r * 0.03; g.lineTo(-r * 0.42 + Math.cos(a) * d, Math.sin(a) * d); }
  g.stroke();
  const sh = g.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 0.8); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = sh; shape(); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(40,25,10,0.8)'; g.lineWidth = 1; shape(); g.stroke();
  shellSide = document.createElement('canvas'); shellSide.width = shellSide.height = n;
  g = shellSide.getContext('2d'); g.scale(S, S); g.translate(r + pad, r + pad);
  const dome = () => { g.beginPath(); g.ellipse(0, r * 0.42, r * 0.95, r * 1.18, 0, Math.PI, TAU); g.closePath(); };
  grd = g.createLinearGradient(0, -r * 0.8, 0, r * 0.45); grd.addColorStop(0, '#f0c968'); grd.addColorStop(0.6, '#c4943a'); grd.addColorStop(1, '#6a4515');
  g.fillStyle = grd; dome(); g.fill();
  g.save(); dome(); g.clip(); stripes(g, r, 1.25);
  const ds = g.createLinearGradient(-r, 0, r, 0); ds.addColorStop(0, 'rgba(0,0,0,0.3)'); ds.addColorStop(0.4, 'rgba(0,0,0,0)'); ds.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = ds; dome(); g.fill(); g.restore();
  g.strokeStyle = 'rgba(40,25,10,0.8)'; g.lineWidth = 1.1; dome(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.45, r * 0.3, r * 0.1, -0.35, 0, TAU); g.fill();
}

function buildAlgae(){
  const W = A.W(), H = A.H();
  aScale = A.lite() ? 4 : 2;
  const c = document.createElement('canvas'); c.width = Math.ceil(W / aScale); c.height = Math.ceil(H / aScale);
  const g = c.getContext('2d');
  if (algae) g.drawImage(algae, 0, 0, c.width, c.height);
  algae = c; ag = g; sizeW = W; sizeH = H;
  if (!specks){
    const [top, bot] = band(), f = g.createLinearGradient(0, top, 0, bot);
    f.addColorStop(0, 'rgba(95,150,70,0)'); f.addColorStop(0.5, 'rgba(95,150,70,0.01)'); f.addColorStop(1, 'rgba(95,150,70,0)');
    g.fillStyle = f; g.fillRect(0, top, c.width, bot - top); speck(4000);
  }
}
function band(){ return [A.H() * 0.3 / aScale, (A.sand() - 10) / aScale]; }
function speck(n){
  const w = algae.width, [top, bot] = band();
  for (let i = 0; i < n; i++){
    const x = Math.random() * w | 0, y = top + (bot - top) * (Math.random() + Math.random()) / 2 | 0;
    ag.fillStyle = `rgba(${80 + Math.random() * 30 | 0},${140 + Math.random() * 30 | 0},${60 + Math.random() * 20 | 0},${rand(0.03, 0.07).toFixed(3)})`;
    ag.fillRect(x, y, 1, 1);
  }
  specks += n;
}
function graze(){
  if (!algae) return;
  ag.globalCompositeOperation = 'destination-out'; ag.fillStyle = 'rgba(0,0,0,0.9)';
  ag.beginPath(); ag.arc(s.x / aScale, s.y / aScale, s.r * 0.8 / aScale, 0, TAU); ag.fill();
  ag.globalCompositeOperation = 'source-over';
}
function addTrail(brk){
  const l = trail[trail.length - 1];
  if (!brk && l && Math.hypot(s.x - l.x, s.y - l.y) < 3 * K()) return;
  trail.push({ x: s.x, y: s.y, t: clock, brk: !!brk || !l });
}

function make(){
  const W = A.W(), sand = A.sand();
  s = { x: rand(W * .2, W * .8), y: rand(A.H() * .3, sand - 60), ang: rand(0, TAU), t: 0, pause: 0, r: 20 * K(), mode: 'glass', foot: 1, vx: 0, vy: 0, rot: 0, spin: 0, face: 1, k: 0, climb: false, climbTo: 0, bub: 0 };
  if (!A.lite2()) buildAlgae();
  for (let i = 0; i < 120; i++) step(0.5);
}
function crawl(dt){
  const k = K(), sand = A.sand();
  s.t += dt;
  if (s.climb){
    s.ang += (-Math.PI / 2 + Math.sin(s.t * 0.4) * 0.35 - s.ang) * Math.min(1, dt * 1.5);
    const sp = 5.5 * k; s.x += Math.cos(s.ang) * sp * dt; s.y += Math.sin(s.ang) * sp * dt;
    if (s.y < s.climbTo) s.climb = false;
  } else {
    if (s.pause > 0){ s.pause -= dt; return; }
    if (Math.random() < dt * 0.08) s.pause = rand(4, 14);
    s.ang += Math.sin(s.t * 0.13) * 0.25 * dt;
    const sp = 3.2 * k; s.x += Math.cos(s.ang) * sp * dt; s.y += Math.sin(s.ang) * sp * dt;
    const m = 40 * k;
    if (s.x < m || s.x > A.W() - m || s.y < 60 || s.y > sand - 20){ s.ang += Math.PI + rand(-.5, .5); s.x = clamp(s.x, m, A.W() - m); s.y = clamp(s.y, 60, sand - 20); }
  }
  addTrail(); graze();
}
function floorC(){ return A.floor() - s.r * 0.8; }
function detach(vx, vy, how){
  s.mode = 'fall'; s.vx = vx; s.vy = vy; s.rot = 0; s.foot = 0; s.climb = false; s.pause = 0;
  s.face = vx < -5 ? -1 : vx > 5 ? 1 : Math.cos(s.ang) < 0 ? -1 : 1;
  s.spin = clamp(vx / 70, -9, 9) + (Math.random() < .5 ? -1 : 1) * rand(2.5, 4.5);
  plink();
  if (how) A.ev('snail_fall', { via: how });
}
function plink(){ const S = A.sound(); if (S && S.on){ const pan = s.x / A.W() * 2 - 1; S.blip(0.42, pan); setTimeout(() => S.blip(0.6, pan, 0.6), 90); } }
function step(dt){
  clock += dt;
  if (s.mode === 'glass'){ s.foot = Math.min(1, s.foot + dt * 2); crawl(dt); }
  else if (s.mode === 'mount'){
    s.k += dt / 0.9; s.foot = 0.25 + 0.75 * ease(Math.min(1, s.k)); s.y -= 4 * K() * dt;
    if (s.k >= 1){ s.mode = 'glass'; s.climb = true; s.climbTo = rand(A.H() * .35, A.sand() - 90 * K()); addTrail(true); }
  } else if (s.mode === 'letgo'){
    s.k += dt / 0.6; s.foot = 1 - ease(Math.min(1, s.k));
    if (s.k >= 1) detach(rand(-15, 15) * K(), 20 * K());
  } else if (s.mode === 'fall'){
    const k = K(), fl = floorC();
    s.vy = Math.min(s.vy + 220 * k * dt, 150 * k); s.vx *= Math.exp(-1.2 * dt);
    s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.spin * dt; s.spin *= Math.exp(-0.35 * dt);
    const m = 20 * k;
    if (s.x < m || s.x > A.W() - m){ s.x = clamp(s.x, m, A.W() - m); s.vx = -s.vx * 0.5; }
    if (s.y < 20){ s.y = 20; s.vy = Math.abs(s.vy) * 0.3; }
    if ((s.bub -= dt) < 0){ s.bub = rand(0.25, 0.5); A.bubble(s.x, s.y - s.r * 0.5, rand(1, 2.2)); }
    if (s.y >= fl){
      s.y = fl;
      if (s.vy > 70 * k){
        const S = A.sound(); if (S && S.on) S.knock(s.x / A.W() * 2 - 1, 0.45);
        s.vy = -s.vy * 0.33; s.vx *= 0.6; s.spin = s.spin * 0.4 + rand(-2, 2);
        for (let i = 0; i < 3; i++) A.bubble(s.x + rand(-s.r, s.r), s.y + s.r * 0.6, rand(0.8, 1.6));
      } else {
        s.mode = 'upside'; s.vx = s.vy = 0; s.k = rand(3.5, 5.5);
        s.rot = Math.PI + Math.round((s.rot - Math.PI) / TAU) * TAU; s.base = s.rot; s.spin = 0;
      }
    }
  } else if (s.mode === 'upside'){
    s.foot = 0.85; s.k -= dt; s.t += dt;
    s.rot = s.base + Math.sin(s.t * 2.3) * 0.14 * (s.k < 1.5 ? 1.8 : 1);
    if (s.k <= 0) startFlip();
  } else if (s.mode === 'flip'){
    s.k += dt / 0.8; const e = ease(Math.min(1, s.k));
    s.rot = s.from + (s.to - s.from) * e; s.y = floorC() - Math.sin(Math.PI * Math.min(1, s.k)) * 10 * K();
    if (s.k >= 1){ s.mode = 'sand'; s.rot = 0; s.y = floorC(); s.k = rand(3, 5); s.foot = 0.5; }
  } else if (s.mode === 'sand'){
    const k = K(); s.foot = Math.min(1, s.foot + dt); s.k -= dt; s.t += dt;
    s.x += s.face * 6 * k * dt;
    if (s.x < 30 * k || s.x > A.W() - 30 * k) s.face = -s.face;
    if (s.k <= 0){ s.mode = 'mount'; s.k = 0; s.ang = -Math.PI / 2; s.foot = 0.25; s.y = A.floor() - s.r; }
  } else if (s.mode === 'held'){ s.foot = Math.max(0, s.foot - dt * 4); s.t += dt; }
  const cut = clock - TRAIL_S; let i = 0; while (i < trail.length && trail[i].t < cut) i++; if (i) trail.splice(0, i);
}
function startFlip(){ s.mode = 'flip'; s.k = 0; s.from = s.rot; s.to = s.base + (s.face > 0 ? Math.PI : -Math.PI); s.base = 0; }

function scare(){
  if(!s || grab) return false;
  if(s.mode==='letgo'){s.mode='glass';s.k=0;}
  if(s.mode==='fall'||s.mode==='held')return false;
  s.hideFor=rand(2.5,4);return true;
}
function update(dt){
  if (!A || !A.W()) return;
  if (!s) make();
  if (s.r !== 20 * K()) s.r = 20 * K();
  if (!A.lite2() && (!algae || sizeW !== A.W() || sizeH !== A.H())) buildAlgae();
  if (algae && specks < ALGAE_MAX && (growT += dt) > 3){ growT = 0; speck(6); }
  if(s.hideFor>0){
    s.hideFor=Math.max(0,s.hideFor-dt);
    s.foot=Math.max(0,s.foot-dt*5);
    return;
  }
  step(Math.min(dt, 0.1));
}

function drawTrail(c){
  if (trail.length < 2) return;
  const lite = A.lite();
  for (const pass of lite ? [1] : [0, 1]){
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (pass === 0){ c.lineWidth = s.r * 1.1; } else { c.lineWidth = Math.max(1, 1.3 * K()); c.setLineDash(lite ? [] : [2 * K(), 6 * K()]); }
    let bucket = -1;
    for (let i = 1; i < trail.length; i++){
      const p = trail[i], q = trail[i - 1];
      if (p.brk) continue;
      const b = Math.min(4, (clock - p.t) / TRAIL_S * 5 | 0);
      if (b !== bucket){
        if (bucket >= 0) c.stroke();
        bucket = b; const a = 1 - b / 5;
        c.strokeStyle = pass === 0 ? `rgba(215,240,245,${(0.07 * a).toFixed(3)})` : `rgba(255,255,255,${(0.32 * a).toFixed(3)})`;
        c.beginPath(); c.moveTo(q.x, q.y);
      }
      c.lineTo(p.x, p.y);
    }
    if (bucket >= 0) c.stroke();
    c.setLineDash([]);
  }
}
function tentacle(c, x0, y0, x1, y1, w){ c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + w, (y0 + y1) / 2, x1, y1); c.stroke(); }
function drawGlassView(c){
  const r = s.r, f = s.foot, wob = s.mode === 'letgo' ? Math.sin(s.k * 40) * 0.05 * s.k : 0;
  c.save(); c.translate(s.x, s.y); c.rotate(s.ang + wob);
  const fx = r * 0.25, frx = r * 1.45 * (0.55 + 0.45 * f), fry = r * 0.95 * (0.7 + 0.3 * f);
  if (f > 0.02){
    const fg = c.createRadialGradient(fx + r * 0.3, 0, r * 0.2, fx, 0, frx); fg.addColorStop(0, 'rgba(228,222,208,0.66)'); fg.addColorStop(0.8, 'rgba(200,194,180,0.56)'); fg.addColorStop(1, 'rgba(180,174,160,0.42)');
    c.fillStyle = fg; c.beginPath(); c.ellipse(fx, 0, frx, fry, 0, 0, TAU); c.fill();
    c.strokeStyle = `rgba(255,252,240,${(0.75 * f).toFixed(2)})`; c.lineWidth = Math.max(1.2, r * 0.07); c.stroke();
    c.strokeStyle = `rgba(120,110,95,${(0.3 * f).toFixed(2)})`; c.lineWidth = r * 0.07;
    for (let i = 0; i < 4; i++){ const px = fx + frx * (0.9 - ((s.t * 0.3 + i / 4) % 1) * 1.8), h = fry * Math.sqrt(Math.max(0, 1 - ((px - fx) / frx) ** 2)) * 0.85; c.beginPath(); c.moveTo(px, -h); c.quadraticCurveTo(px - r * 0.15, 0, px, h); c.stroke(); }
  }
  const sc = s.r / spriteR, sw2 = shellTop.width / 4 * sc;
  c.drawImage(shellTop, -r * 0.4 - sw2, -sw2, sw2 * 2, sw2 * 2);
  if (f > 0.02){
    const hx = fx + frx * 0.92;
    c.fillStyle = `rgba(95,88,78,${(0.85 * f).toFixed(2)})`; c.beginPath(); c.ellipse(hx, 0, r * 0.32, r * 0.42, 0, 0, TAU); c.fill();
    c.strokeStyle = `rgba(80,74,66,${(0.95 * f).toFixed(2)})`; c.lineWidth = Math.max(1.6, r * 0.13); c.lineCap = 'round';
    const tl = r * 0.8 * f, sw = Math.sin(s.t * 1.7) * r * 0.08;
    tentacle(c, hx + r * 0.1, -r * 0.18, hx + r * 0.1 + tl, -r * 0.18 - tl * 0.55, sw);
    tentacle(c, hx + r * 0.1, r * 0.18, hx + r * 0.1 + tl, r * 0.18 + tl * 0.55, -sw);
    c.fillStyle = '#050505'; for (const sg of [-1, 1]){ c.beginPath(); c.arc(hx + r * 0.05, sg * r * 0.33, Math.max(1.4, r * 0.09), 0, TAU); c.fill(); }
  }
  c.restore();
}
function drawSideView(c){
  const r = s.r, f = s.foot;
  c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.scale(s.face, 1);
  if (f > 0.02){
    const wig = s.mode === 'upside' ? Math.sin(s.t * 9) * 0.18 : 0;
    c.save(); c.translate(r * 0.1, r * 0.42); c.rotate(wig);
    const fl = r * 1.3 * (0.5 + 0.5 * f);
    c.fillStyle = 'rgba(218,208,188,0.95)'; c.beginPath(); c.ellipse(r * 0.1, r * 0.14 * f, fl, r * 0.2 * f + 1, 0, 0, TAU); c.fill();
    const hx = r * 0.1 + fl * 0.85;
    c.fillStyle = '#6d655a'; c.beginPath(); c.ellipse(hx, r * 0.02, r * 0.3, r * 0.22, -0.2, 0, TAU); c.fill();
    c.strokeStyle = '#5c554b'; c.lineWidth = Math.max(1.5, r * 0.11); c.lineCap = 'round';
    const tl = r * 0.75 * f, sw = Math.sin(s.t * (s.mode === 'upside' ? 7 : 1.7)) * r * 0.12;
    tentacle(c, hx + r * 0.1, -r * 0.05, hx + r * 0.1 + tl * 0.8, -tl * 0.8, sw); tentacle(c, hx, -r * 0.08, hx + tl * 0.35, -tl, -sw);
    c.fillStyle = '#050505'; c.beginPath(); c.arc(hx + r * 0.05, -r * 0.13, Math.max(1.3, r * 0.08), 0, TAU); c.fill();
    c.restore();
  } else {
    c.fillStyle = '#8f6c38'; c.strokeStyle = 'rgba(50,30,10,0.85)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(0, r * 0.44, r * 0.62, r * 0.13, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(50,30,10,0.5)'; c.beginPath(); c.ellipse(-r * 0.1, r * 0.44, r * 0.3, r * 0.06, 0, 0, TAU); c.stroke();
  }
  const sc = r / spriteR, sw2 = shellSide.width / 4 * sc;
  c.drawImage(shellSide, -sw2, -sw2, sw2 * 2, sw2 * 2);
  c.restore();
}
function drawReflection(c){
  if (!glassy(s.mode)) return;
  const r = s.r;
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(s.x - r * 0.35, s.y - r * 0.45, r * 0.55, r * 0.11, -0.75, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(s.x - r * 0.62, s.y - r * 0.2, Math.max(1, r * 0.07), 0, TAU); c.fill();
}
function draw(){
  if (!s) return;
  const c = A.ctx();
  if (spriteR !== s.r) sprites(s.r);
  c.save();
  if (algae && !A.lite2()){ c.imageSmoothingEnabled = true; c.drawImage(algae, 0, 0, algae.width * aScale, algae.height * aScale); }
  drawTrail(c);
  if (glassy(s.mode)) drawGlassView(c); else drawSideView(c);
  drawReflection(c);
  c.restore();
}

function at(x, y){ return s && Math.hypot(x - s.x, y - s.y) < Math.max(26, s.r * 1.7); }
function showCard(remote){
  if (!window.ReefFishFacts || !A.cardOk(remote)) return;
  const p = locate(); if (p) ReefFishFacts.show('nerite', p.x + (p.x < innerWidth / 2 ? 1 : -1) * Math.min(220, innerWidth * 0.3), Math.min(p.y, innerHeight * 0.25), A.ev);
}
function tap(remote){
  if (!s) return false;
  A.ev('snail_tap');
  if (s.mode === 'upside'){ A.ev('snail_flip_help'); startFlip(); for (let i = 0; i < 3; i++) A.bubble(s.x + rand(-s.r, s.r), s.y, rand(1, 2)); return true; }
  if (s.mode === 'glass' || s.mode === 'mount'){ s.hideFor=0; s.mode = 'letgo'; s.k = 0; A.ev('snail_fall', { via: remote ? 'remote' : 'tap' }); }
  showCard(remote);
  return true;
}
function fling(dx, dy){
  if (!s || s.mode === 'held') return false;
  const v = 420 * K();
  if (s.mode === 'upside' || s.mode === 'flip') s.y = floorC() - 2;
  detach(dx * v, dy * v, 'remote');
  return true;
}
function down(x, y, id){
  if (!at(x, y) || grab) return false;
  grab = { id, x0: x, y0: y, dx: s.x - x, dy: s.y - y, t0: performance.now(), moved: false, samples: [{ x, y, t: performance.now() }] };
  return true;
}
function move(x, y, id){
  if (!grab || grab.id !== id) return false;
  if (!grab.moved && Math.hypot(x - grab.x0, y - grab.y0) > 10) {
    s.hideFor=0; grab.moved = true; grab.was = s.mode; s.mode = 'held'; s.climb = false; s.spin = 0;
    if (glassy(grab.was)){ s.rot = 0; s.face = Math.cos(s.ang) < 0 ? -1 : 1; }
  }
  if (grab.moved){
    const now = performance.now(), px = s.x;
    s.x = clamp(x + grab.dx, 10, A.W() - 10); s.y = clamp(y + grab.dy, 10, floorC());
    s.rot += ((s.x - px) * 0.04 - s.rot * 0.1);
    grab.samples.push({ x: s.x, y: s.y, t: now }); while (grab.samples.length > 6) grab.samples.shift();
  }
  return true;
}
function up(id, type){
  if (!grab || grab.id !== id) return false;
  const g = grab; grab = null;
  if (!g.moved){ if (type !== 'pointercancel' && performance.now() - g.t0 < 600) tap(false); return true; }
  const a = g.samples[0], b = g.samples[g.samples.length - 1], dt = Math.max(0.016, (b.t - a.t) / 1000);
  let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt; const sp = Math.hypot(vx, vy), max = 700 * K();
  if (sp > max){ vx *= max / sp; vy *= max / sp; }
  if (type === 'pointercancel') vx = vy = 0;
  detach(vx, vy, sp > 60 ? 'throw' : 'drop');
  return true;
}
function locate(){
  if (!s) return null;
  return { x: s.x - A.cam(), y: s.y, w: s.r * 2.8, h: s.r * 2.4 };
}
addEventListener('blur', () => { if (grab) up(grab.id, 'pointercancel'); });
window.ReefSnail = {
  init: api => { A = api; },
  update, draw, down, move, up, tap, fling, locate, target, scare,
  state: () => s && { mode: s.mode, x: s.x, y: s.y, r: s.r, foot: s.foot, rot: s.rot, trail: trail.length, specks, held: !!grab }
};
})();
