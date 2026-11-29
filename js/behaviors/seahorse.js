function updateSeahorse(f, dt){
  f.t += dt;
  if (f.held){ f.phase += dt; return; }
  if (f.thrown > 0){ f.thrown -= dt; f.vx -= f.vx * 2.2 * dt; f.vy -= f.vy * 2.2 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.x = clamp(f.x, f.w, W - f.w); f.y = clamp(f.y, H * 0.1, floorY(f.z) - f.h * 0.6); f.tx = f.x; f.ty = f.y; f.phase += dt; expire(f); return; }
  f.modeT -= dt;
  if (f.modeT <= 0){
    if (Math.random() < 0.55){ f.mode = 'rest'; f.modeT = rand(2, 6); f.tx = f.x; f.ty = f.y; }
    else { f.mode = 'cruise'; f.modeT = rand(3, 7); f.tx = clamp(f.x + rand(-160, 160), f.w, W - f.w); f.ty = clamp(f.y + rand(-90, 90), H * 0.25, floorY(f.z) - f.h * 0.6); }
  }
  const env=environmentSpot(f,dt); if(env){f.tx=env.x;f.ty=env.y;}
  const dx = (f.tx ?? f.x) - f.x, dy = (f.ty ?? f.y) - f.y, d = Math.hypot(dx, dy);
  const want = d > 6 ? Math.min(16, d * 0.4) : 0;
  f.vx += ((d ? dx / d : 0) * want - f.vx) * Math.min(1, dt * 0.9);
  f.vy += ((d ? dy / d : 0) * want - f.vy) * Math.min(1, dt * 0.9);
  f.x += f.vx * dt; f.y += f.vy * dt + Math.sin(f.t * 0.9 + f.seed) * 3 * dt;
  f.x = clamp(f.x, f.w, W - f.w); f.y = clamp(f.y, H * 0.25, floorY(f.z) - f.h * (1 - f.z * .5) * 0.6);
  f.face = f.vx > 2 ? 1 : f.vx < -2 ? -1 : f.face;
  turnTick(f, dt, 10, 4.1);
  f.phase += dt;
  expire(f);
}

