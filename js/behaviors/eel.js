function updateEel(f, dt){
  f.t += dt;
  const e = f.eel || (f.eel = { state: 'rest', T: rand(3, 8), dir: Math.random() < .5 ? -1 : 1, rot: 0 });
  const sc = 1 - f.z * 0.5, s = f.w * sc / f.rig.w, low = floorY(f.z) - f.h * sc * 0.5, high = low - f.h * sc * 2.6;
  if (f.held){ updateEelBody(f, dt, s, 0.4); return; }
  if (f.thrown > 0){ f.thrown -= dt; f.vx -= f.vx * 1.4 * dt; f.vy += (30 - f.vy * 1.4) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.x = clamp(f.x, f.w * .3, W - f.w * .3); if (f.y > low){ f.y = low; f.vy = 0; f.thrown = 0; e.state = 'rest'; e.T = 2; } if (f.y < H * .1){ f.y = H * .1; f.vy = Math.abs(f.vy) * .3; } updateEelBody(f, dt, s, 1.4); expire(f); return; }
  e.T -= dt;
  const env=environmentSpot(f,dt); if(env && e.state==='rest' && Math.abs(env.x-f.x)>25){e.state='swim';e.T=rand(8,15);e.dir=Math.sign(env.x-f.x);e.ty=low;} 
  if (e.state === 'rest'){
    f.vx -= f.vx * 2 * dt; f.vy -= f.vy * 2 * dt; f.y += (low - f.y) * Math.min(1, dt);
    if (e.T <= 0){ e.state = 'swim'; e.T = rand(6, 16); e.dir = f.x < W * .25 ? 1 : f.x > W * .75 ? -1 : (Math.random() < .5 ? -1 : 1); e.ty = rand(high, low); }
  } else {
    if(env){e.dir=Math.sign(env.x-f.x)||e.dir;if(Math.abs(env.x-f.x)<20){e.state='rest';e.T=rand(8,18);}}
    const spd = 38 * sc;
    f.vx += (e.dir * spd - f.vx) * Math.min(1, dt * 0.8);                       // slow acceleration: an eel does not dart
    if (e.ty === undefined || Math.random() < dt * 0.25) e.ty = rand(high, low);   // drift up and down the bottom band
    f.vy += ((e.ty - f.y) * 0.6 - f.vy) * Math.min(1, dt * 1.2);
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.x < f.w * .35){ e.dir = 1; } if (f.x > W - f.w * .35){ e.dir = -1; }
    if (e.T <= 0){ e.state = 'rest'; e.T = rand(6, 20); }
  }
  f.y = clamp(f.y, H * 0.1, low);
  const speed = Math.hypot(f.vx, f.vy);
  f.face = f.vx > 3 ? 1 : f.vx < -3 ? -1 : f.face; turnTick(f, dt, 10, 4.1);   // a big animal comes about slowly and barely overshoots
  const want = speed > 5 ? Math.atan2(f.vy, Math.abs(f.vx)) : 0; e.rot += (want - e.rot) * Math.min(1, dt * 2);
  updateEelBody(f, dt, s, e.state === 'swim' ? 1 : 0.35);
  f.vz = Math.sin(f.t * 0.05 + f.seed) * 0.01; f.z = clamp(f.z + f.vz * dt, 0, 1);
  expire(f);
}
function updateEelBody(f, dt, s, wave){
  const N = 16, seg = f.w * (1 - f.z * .5) * 0.058;
  f.phase += dt * (1.4 + Math.hypot(f.vx, f.vy) * 0.03) * wave;
  if (!f.chain) f.chain = Array.from({ length: N }, (_, k) => ({ x: f.x - k * seg * f.face, y: f.y }));
  const C = f.chain, dir = f.face || 1;
  C[0].x = f.x - 12 * s * dir; C[0].y = f.y;                                       // neck
  for (let k = 1; k < N; k++){
    const P = C[k], Q = C[k - 1], u = k / N;
    // preferred: straight behind the previous point, plus a travelling wave growing toward the tail
    let bx = Q.x - dir * seg, by = Q.y + Math.sin(f.phase - k * 0.55) * seg * 0.55 * (0.2 + u) * wave;
    if (k > 1){ const R = C[k - 2]; const ddx = Q.x - R.x, ddy = Q.y - R.y, L = Math.hypot(ddx, ddy) || 1; bx = Q.x + ddx / L * seg * 0.6 + (bx - Q.x) * 0.4; by = Q.y + ddy / L * seg * 0.6 * 0.3 + (by - Q.y) * 0.85; }
    const kf = Math.min(1, dt * (10 - k * 0.35));
    P.x += (bx - P.x) * kf; P.y += (by - P.y) * kf;
    const dx = P.x - Q.x, dy = P.y - Q.y, dd = Math.hypot(dx, dy) || 1;
    if (dd > seg){ P.x = Q.x + dx / dd * seg; P.y = Q.y + dy / dd * seg; }
    const floor = floorY(f.z) + seg * 0.2; if (P.y > floor) P.y = floor;
  }
}
// Seahorse: hangs upright, mostly still, with slow deliberate moves; leans into the direction it goes.
