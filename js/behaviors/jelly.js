function jellyPulse(ph){ return ph < 2.0 ? Math.sin(ph / 2.0 * Math.PI / 2) : Math.cos((ph - 2.0) / (6.283 - 2.0) * Math.PI / 2); }
function updateJelly(f, dt){
  f.t += dt;
  if (f.held){ f.phase = (f.phase + dt * 2) % 6.283; f.tilt = (f.tilt || 0) * (1 - dt); updateTentacles(f, dt); return; }
  if (f.thrown > 0){ f.thrown -= dt; f.vx -= f.vx * 1.6 * dt; f.vy -= f.vy * 1.6 * dt; f.tilt = clamp(Math.atan2(f.vx, -f.vy) * 0.5, -1, 1); }
  const period = f.period || (f.period = rand(1.7, 2.6));
  const prev = jellyPulse(f.phase); f.phase = (f.phase + dt * 6.283 / period) % 6.283;
  const c = jellyPulse(f.phase), squeeze = Math.max(0, c - prev) / dt;          // rate of contraction = thrust
  const ang = f.tilt || 0;                                                        // 0 = bell straight up
  f.vx += Math.sin(ang) * squeeze * 26 * dt; f.vy += (-Math.cos(ang) * squeeze * 26 + 9) * dt;
  f.vx -= f.vx * 1.1 * dt; f.vy -= f.vy * 1.1 * dt;                              // water drag
  // wander: slowly re-aim the bell, more sideways near the top so it does not pin to the surface
  f.aim = f.aim ?? 0; if ((f.aimT = (f.aimT ?? 0) - dt) <= 0){ f.aimT = rand(3, 7); f.aim = rand(-0.6, 0.6) + (f.y < H * 0.25 ? (Math.random() < .5 ? -0.7 : 0.7) : 0); }
  f.tilt = ang + (f.aim - ang) * Math.min(1, dt * 0.5);
  f.vz = Math.sin(f.t * 0.07 + f.seed) * 0.02; f.z = clamp(f.z + f.vz * dt, 0, 1);
  f.x += f.vx * dt; f.y += f.vy * dt;
  const top = H * 0.08, bottom = floorY(f.z) - f.h * (1 - f.z * .5) * 0.35;
  if (f.y < top){ f.y = top; f.vy = Math.abs(f.vy) * 0.3; }
  if (f.y > bottom){ f.y = bottom; f.vy = -Math.abs(f.vy) * 0.3; f.aim = 0; }
  if (f.x < f.w * 0.5 || f.x > W - f.w * 0.5){ f.x = clamp(f.x, f.w * 0.5, W - f.w * 0.5); f.vx *= -0.5; f.aim = -f.aim; }
  f.face = f.faceCur = 1;
  updateTentacles(f, dt);
  expire(f);
}
function updateTentacles(f, dt){
  if (f.noProc) return;
  // tentacle chains follow the bell rim with lag
  const c = jellyPulse(f.phase), sc = 1 - f.z * 0.5, s = f.w * sc / f.rig.w, bellY = -30 * s, rimY = bellY + 30 * s * (1 + 0.14 * c);
  if (!f.tents) f.tents = [...Array.from({ length: 24 }, (_, i) => ({ ax: -62 + i * 5.4, thick: false, pts: null, len: rand(0.45, 0.8) })), ...Array.from({ length: 4 }, (_, i) => ({ ax: -18 + i * 12, thick: true, pts: null, len: rand(1.1, 1.4) }))];
  for (const T of f.tents){
    const rimDrop = T.thick ? 0 : -Math.pow(T.ax / 66, 2) * 26 * s;   // the rim curves up toward the sides
    const rx = T.ax * s * (1 - 0.2 * c), ry = rimY + rimDrop;
    const ax = f.x + rx * Math.cos(f.tilt) - ry * Math.sin(f.tilt), ay = f.y + rx * Math.sin(f.tilt) + ry * Math.cos(f.tilt);
    const N = 7, seg = f.h * sc * 0.075 * T.len;
    if (!T.pts) T.pts = Array.from({ length: N }, (_, i) => ({ x: ax, y: ay + i * seg }));
    T.pts[0].x = ax; T.pts[0].y = ay;
    for (let i = 1; i < N; i++){
      const P = T.pts[i], Q = T.pts[i - 1];
      const sway = Math.sin(f.t * 1.3 + i * 0.9 + T.ax * 0.1) * seg * 0.25;
      const tx = Q.x + sway - f.vx * 0.05 * i, ty = Q.y + seg;
      const k = Math.min(1, dt * (7 - i * 0.6));
      P.x += (tx - P.x) * k; P.y += (ty - P.y) * k;
      const dx = P.x - Q.x, dy = P.y - Q.y, d = Math.hypot(dx, dy) || 1, mx = seg * 1.15;   // keep segments from stretching
      if (d > mx){ P.x = Q.x + dx / d * mx; P.y = Q.y + dy / d * mx; }
    }
  }
}
// Crab: walks sideways along the sand in short runs with pauses, never turns its body.
