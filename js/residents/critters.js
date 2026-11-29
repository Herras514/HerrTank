(() => {
'use strict';
let T = null;
const TAU = 6.283;

function eye(g, x, y, r){
  g.fillStyle = '#111'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x + r * 0.35, y - r * 0.35, r * 0.38, 0, TAU); g.fill();
}

function shrimpRig(){
  const body = T.part('body', 150, 60, 80, 32, 0, -22, g => {
    const shape = () => { g.beginPath(); g.moveTo(-54, 0); g.quadraticCurveTo(-30, -18, 8, -15); g.quadraticCurveTo(34, -15, 46, -9); g.lineTo(66, -9); g.lineTo(46, -3); g.quadraticCurveTo(44, 8, 18, 10); g.quadraticCurveTo(-24, 12, -54, 6); g.closePath(); };
    g.fillStyle = 'rgba(40,25,10,0.28)'; g.beginPath(); g.ellipse(2, 17, 54, 5.5, 0, 0, TAU); g.fill();
    const bg = g.createLinearGradient(0, -16, 0, 12); bg.addColorStop(0, '#fbe3bd'); bg.addColorStop(0.6, '#fff1da'); bg.addColorStop(1, '#fffaf0');
    g.fillStyle = bg; shape(); g.fill();
    g.save(); shape(); g.clip();
    const ridge = () => { g.beginPath(); g.moveTo(-56, -3); g.quadraticCurveTo(-30, -21, 8, -18); g.quadraticCurveTo(34, -18, 48, -12); };
    g.lineCap = 'round'; g.strokeStyle = '#c4161a'; g.lineWidth = 15; ridge(); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-50, -7); g.quadraticCurveTo(-28, -21, 8, -19); g.quadraticCurveTo(32, -19, 46, -13); g.stroke();
    g.strokeStyle = 'rgba(150,60,30,0.35)'; g.lineWidth = 1.2;
    for (const x of [-40, -27, -14, -1]){ g.beginPath(); g.moveTo(x + 3, -16); g.quadraticCurveTo(x - 2, -4, x + 2, 10); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(14, 2, 20, 4, -0.05, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(90,25,15,0.85)'; g.lineWidth = 2; shape(); g.stroke();
    g.strokeStyle = '#a5382a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(38, -10); g.lineTo(42, -16); g.stroke();
    eye(g, 43, -17, 4.2);
  });
  const tail = T.part('tail', 60, 50, 50, 25, -50, -21, g => {
    for (const [a, L] of [[-0.5, 30], [-0.18, 34], [0.18, 34], [0.5, 30]]){
      g.save(); g.rotate(Math.PI + a);
      const tg = g.createLinearGradient(0, 0, L, 0); tg.addColorStop(0, '#d3261b'); tg.addColorStop(0.75, '#e2553c'); tg.addColorStop(1, '#fff3ea');
      g.fillStyle = tg; g.beginPath(); g.ellipse(L / 2, 0, L / 2, 6.5, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(120,30,20,0.5)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(L * 0.78, 0, 2.2, 0, TAU); g.fill();
      g.restore();
    }
    g.fillStyle = '#c8261b'; g.beginPath(); g.ellipse(-14, 0, 15, 4.5, 0, 0, TAU); g.fill();
  });
  return { w: 170, h: 70, parts: [tail, body] };
}

function hermitRig(){
  const shell = T.part('shell', 170, 150, 110, 90, -18, -44, g => {
    const whorl = (x, y, rx, ry, a, light) => {
      const sg = g.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 2, x, y, Math.max(rx, ry));
      sg.addColorStop(0, light ? '#fff1d6' : '#f0d6a8'); sg.addColorStop(0.6, '#d9b07a'); sg.addColorStop(1, '#9c6a3a');
      g.fillStyle = sg; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(80,45,20,0.55)'; g.lineWidth = 1.6; g.stroke();
    };
    whorl(-64, -70, 8, 6, -0.6, true);
    whorl(-52, -56, 16, 12, -0.6, true);
    whorl(-32, -34, 28, 20, -0.55, false);
    whorl(0, 0, 50, 38, -0.35, false);
    g.save(); g.beginPath(); g.ellipse(0, 0, 50, 38, -0.35, 0, TAU); g.clip();
    g.strokeStyle = 'rgba(110,60,25,0.55)'; g.lineWidth = 5; g.setLineDash([7, 6]);
    for (const k of [-18, 0, 18]){ g.beginPath(); g.ellipse(-6, k, 52, 10, -0.35, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-14, -20, 22, 8, -0.4, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(36, 14, 15, 22, -0.25, 0, TAU); g.fill();
    g.strokeStyle = '#f2dcb4'; g.lineWidth = 3; g.stroke();
  });
  const front = T.part('front', 120, 120, 34, 78, 20, -36, g => {
    const red = '#c9402a', dark = '#7c2214';
    g.scale(1.3, 1.3);
    g.strokeStyle = dark; g.lineWidth = 3; g.lineCap = 'round';
    for (const [dx, h] of [[10, 40], [18, 34]]){ g.beginPath(); g.moveTo(dx - 4, -6); g.quadraticCurveTo(dx + 2, -h * 0.6, dx + 4, -h); g.stroke(); eye(g, dx + 4, -h - 3, 4.2); }
    g.strokeStyle = 'rgba(240,200,170,0.85)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(20, -10); g.quadraticCurveTo(46, -40, 58, -30); g.stroke();
    g.beginPath(); g.moveTo(22, -8); g.quadraticCurveTo(52, -30, 64, -16); g.stroke();
    const cg = g.createLinearGradient(0, -10, 0, 30); cg.addColorStop(0, '#ec6a4a'); cg.addColorStop(1, dark);
    g.fillStyle = cg; g.beginPath(); g.ellipse(4, 2, 14, 12, 0, 0, TAU); g.fill();
    g.strokeStyle = dark; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = cg; g.beginPath(); g.moveTo(8, 8); g.quadraticCurveTo(30, 4, 46, 12); g.quadraticCurveTo(50, 22, 40, 26); g.quadraticCurveTo(22, 28, 8, 20); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(40, 26); g.quadraticCurveTo(54, 30, 58, 22); g.quadraticCurveTo(50, 22, 46, 18); g.fillStyle = red; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y] of [[18, 12], [28, 16], [36, 14], [24, 22], [4, -2], [10, 4]]){ g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
  });
  return { w: 170, h: 130, parts: [shell, front] };
}

function starRig(){
  const body = T.part('body', 170, 76, 85, 40, 0, -26, g => {
    const arm = (k, r0, r1) => { const pts = []; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5 + k, r = i % 2 ? r0 : r1; pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.36]); } return pts; };
    const path = (pts, dy) => { g.beginPath(); pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length]; const mx = (x + nx) / 2, my = (y + ny) / 2 + dy; i ? g.quadraticCurveTo(x, y + dy, mx, my) : g.moveTo(mx, my); }); const [x, y] = pts[0], [nx, ny] = pts[1]; g.quadraticCurveTo(x, y + dy, (x + nx) / 2, (y + ny) / 2 + dy); g.closePath(); };
    const pts = arm(0.12, 20, 76);
    g.fillStyle = '#9a3d12'; path(pts, 6); g.fill();
    const bg = g.createRadialGradient(-10, -8, 4, 0, 0, 80); bg.addColorStop(0, '#ff9a55'); bg.addColorStop(0.55, '#f06a2a'); bg.addColorStop(1, '#c9461a');
    g.fillStyle = bg; path(pts, 0); g.fill();
    g.strokeStyle = 'rgba(100,30,5,0.6)'; g.lineWidth = 1.4; g.stroke();
    g.save(); path(pts, 0); g.clip();
    g.fillStyle = 'rgba(150,50,15,0.45)';
    for (let i = 0; i < 70; i++){ const a = i * 2.399, r = 6 + (i * 7.3) % 70; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * 0.36, 1.3 + (i % 3) * 0.5, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(-8, -6, 26, 5, -0.1, 0, TAU); g.fill();
    g.restore();
  });
  return { w: 170, h: 60, parts: [body] };
}

function threatNear(f, reach){
  for (const o of T.fish()){
    if (o === f || o.shoal || o.dead || o.held || Math.abs(o.z - f.z) > 0.3) continue;
    const r = reach + o.w * (1 - o.z * 0.5) * 0.45;
    if (Math.abs(o.x - f.x) < r && Math.abs(o.y - f.y) < r) return o;
  }
  return null;
}

function walk(f, dt, o){
  f.t += dt;
  const ground = T.floorY(f.z);
  if (f.held){ f.phase += dt * 8; return true; }
  if (f.thrown > 0 || f.y < ground - 1){
    f.thrown = Math.max(0, (f.thrown || 0) - dt);
    f.vx -= f.vx * (o.drag || 1.6) * dt; f.vy += ((o.sink || 220) - f.vy * 2) * dt;
    f.x = T.clamp(f.x + f.vx * dt, f.w * 0.5, T.W() - f.w * 0.5); f.y += f.vy * dt; f.phase += dt * 4;
    if (f.y >= ground && f.vy >= 0){ f.y = ground; f.vy = 0; f.vx *= 0.3; f.thrown = 0; f.go = 0; f.modeT = T.rand(0.8, 1.6); for (let i = 0; i < 3; i++) T.bubble(f.x + T.rand(-12, 12), f.y, T.rand(1, 2.5)); }
    T.turnTick(f, dt); T.expire(f); return true;
  }
  f.modeT = (f.modeT ?? 0) - dt;
  if (f.modeT <= 0){
    if (f.go){ f.go = 0; f.modeT = T.rand(o.rest[0], o.rest[1]); }
    else { f.go = Math.random() < 0.5 ? -1 : 1; f.modeT = T.rand(o.walk[0], o.walk[1]); f.spd = T.rand(o.spd[0], o.spd[1]); }
  }
  const W = T.W(), stop = f.paused ? 0 : 1;
  f.vx += ((f.go || 0) * (f.spd || o.spd[0]) * (1 - f.z * 0.4) * stop - f.vx) * Math.min(1, dt * 4);
  f.x += f.vx * dt;
  if (f.x < f.w * 0.5){ f.x = f.w * 0.5; f.go = 1; }
  if (f.x > W - f.w * 0.5){ f.x = W - f.w * 0.5; f.go = -1; }
  f.y = ground;
  if (f.go && stop) f.face = f.go;
  f.phase += dt * Math.abs(f.vx) * (o.stride || 0.2);
  T.turnTick(f, dt); T.expire(f);
  return false;
}

function updateShrimp(f, dt){
  f.cool = Math.max(0, (f.cool || 0) - dt); f.snap = Math.max(0, (f.snap || 0) - dt);
  f.scan = (f.scan || 0) - dt;
  let from = null;
  if (f.kick > 0.5){ f.kick = 0; from = { x: f.x + f.face * 10 }; }
  else if (!f.held && !f.cool && f.scan <= 0){ f.scan = 0.25; from = threatNear(f, f.w * 0.6); }
  if (from && !f.held && !(f.thrown > 0)){
    const away = from.x > f.x ? -1 : 1;
    f.face = -away;
    f.vx = away * T.rand(260, 340); f.vy = -T.rand(210, 270); f.y -= 2; f.snap = 0.45; f.cool = 2.5;
    for (let i = 0; i < 4; i++) T.bubble(f.x + T.rand(-10, 10), f.y - f.h * 0.3, T.rand(1, 2.5));
  }
  walk(f, dt, { spd: [14, 30], walk: [0.8, 2.2], rest: [1.2, 3.5], sink: 160, drag: 2.2, stride: 0.35 });
}

function updateHermit(f, dt){
  const h = f.hermit || (f.hermit = { hide: 0, state: 'out', T: 0 });
  h.T -= dt; f.scan = (f.scan || 0) - dt;
  let scare = false;
  if (f.kick > 0.5){ f.kick = 0; f.vx = 0; scare = true; }
  else if (f.held || f.thrown > 0) scare = h.state !== 'hide';
  else if (h.state === 'out' && f.scan <= 0){ f.scan = 0.3; scare = !!threatNear(f, f.w * 0.35); }
  if (scare){ h.state = 'hide'; h.T = T.rand(2.5, 4.5); }
  else if (h.T <= 0 && h.state === 'hide' && !f.held && !(f.thrown > 0)){ h.state = 'peek'; h.T = T.rand(1.2, 2.2); }
  else if (h.T <= 0 && h.state === 'peek'){ h.state = 'out'; h.T = 0; }
  const want = h.state === 'hide' ? 1 : h.state === 'peek' ? 0.55 : 0;
  h.hide += (want - h.hide) * Math.min(1, dt * (want > h.hide ? 14 : 2.5));
  f.paused = h.hide > 0.3;
  walk(f, dt, { spd: [12, 26], walk: [1.2, 3], rest: [1.5, 4], sink: 260, drag: 1.4, stride: 0.3 });
}

function updateStar(f, dt){
  f.squeeze = Math.max(0, (f.squeeze || 0) - dt);
  if (f.kick > 0.5){ f.kick = 0; f.vx = 0; f.squeeze = 1.2; }
  f.paused = f.squeeze > 0;
  walk(f, dt, { spd: [3, 7], walk: [4, 9], rest: [3, 8], sink: 120, drag: 2.5, stride: 0.4 });
}


const POSES = {
  shrimp(f){
    const curl = f.snap > 0 ? Math.sin(Math.min(1, f.snap / 0.45) * Math.PI) : 0, moving = Math.min(1, Math.abs(f.vx) / 10), wig = f.held ? 2.5 : 1;
    return { pitch: -curl * 0.35, parts: { tail: { rot: -curl * 1.1 + Math.sin(f.t * 2 + f.seed) * 0.04 } },
      before(ctx, s){
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#c86a45'; ctx.lineWidth = Math.max(1, 2.6 * s);
        ctx.beginPath();
        for (let i = 0; i < 5; i++){
          const ph = f.phase * 1.2 + i * 1.3, sw = Math.sin(ph) * 5 * moving * wig, lift = Math.max(0, Math.cos(ph)) * 3 * moving;
          const bx = (34 - i * 11) * s, kx = bx + (6 + sw * 0.4) * s, fx = bx + (sw - 2) * s;
          ctx.moveTo(bx, -16 * s); ctx.lineTo(kx, (-9 - lift) * s); ctx.lineTo(fx, -lift * s);
        }
        ctx.stroke();
        ctx.beginPath();
        for (const k of [0, 1]){
          let x = 52 * s, y = -36 * s, a = -1.15 - k * 0.25;
          ctx.moveTo(x, y);
          for (let i = 1; i <= 7; i++){ a -= 0.2 + Math.sin(f.t * 2.4 * wig + i * 0.7 + k * 2 + f.seed) * 0.09; x += Math.cos(a) * 17 * s; y += Math.sin(a) * 17 * s; ctx.lineTo(x, y); }
        }
        for (const k of [-1, 1]){ ctx.moveTo(58 * s, -32 * s); ctx.quadraticCurveTo(70 * s, (-40 + k * 4) * s, (80 + Math.sin(f.t * 5 + k) * 2) * s, (-36 + k * 6) * s); }
        ctx.strokeStyle = 'rgba(90,30,20,0.35)'; ctx.lineWidth = Math.max(1.6, 3.6 * s); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
      } };
  },
  hermit(f){
    const h = f.hermit || { hide: 0 }, out = 1 - h.hide, moving = Math.min(1, Math.abs(f.vx) / 8);
    return { dy: -Math.abs(Math.sin(f.phase)) * 0.025 * moving, rot: Math.sin(f.phase) * 0.03 * moving,
      parts: { front: { dx: -h.hide * 26, dy: h.hide * 6, sx: 1 - h.hide * 0.55, sy: 1 - h.hide * 0.55 } },
      before(ctx, s){
        if (out < 0.4) return;
        ctx.lineCap = 'round'; ctx.strokeStyle = '#8e2a18'; ctx.lineWidth = Math.max(1.5, 5 * s); ctx.globalAlpha *= Math.min(1, (out - 0.4) * 3);
        for (let i = 0; i < 2; i++){
          const ph = f.phase + i * Math.PI, sw = Math.sin(ph) * 7 * moving, lift = Math.max(0, Math.cos(ph)) * 5 * moving;
          const bx = (30 - i * 10) * s, by = -24 * s;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + (18 + sw * 0.5) * s, (-16 - lift) * s); ctx.lineTo(bx + (22 + sw) * s, -lift * s); ctx.stroke();
        }
      } };
  },
  star(f){
    const sq = f.squeeze > 0 ? Math.sin(Math.min(1, f.squeeze / 1.2) * Math.PI) : 0;
    return { parts: { body: { sx: 1 - sq * 0.12 + Math.sin(f.t * 0.8 + f.seed) * 0.015, sy: 1 + sq * 0.25 } }, rot: Math.sin(f.phase * 0.3) * 0.02 };
  },
};

const defs = {
  shrimp:  { rig: () => shrimpRig(), size: 161, anim: 'shrimp', z: () => Math.random() * 0.25 + 0.02, update: updateShrimp },
  hermit:  { rig: () => hermitRig(), size: 110, anim: 'hermit', z: () => Math.random() * 0.25 + 0.02, update: updateHermit },
  seastar: { rig: () => starRig(),   size: 100, anim: 'star',   z: () => Math.random() * 0.22 + 0.02, update: updateStar },
};
const byAnim = Object.fromEntries(Object.values(defs).map(d => [d.anim, d]));

function place(f, dir){
  if (!byAnim[f.anim]) return false;
  f.y = T.floorY(f.z); f.vx = 0; f.vy = 0; f.go = dir || 0; f.modeT = T.rand(0.5, 2); f.face = dir || (Math.random() < 0.5 ? -1 : 1); f.faceCur = f.face;
  return true;
}

window.ReefCritters = {
  defs, poses: POSES,
  init(toolkit){ T = toolkit; },
  update(f, dt){ const d = byAnim[f.anim]; if (!d) return false; d.update(f, dt); return true; },
  onGround: anim => !!byAnim[anim],
  place
};
})();
