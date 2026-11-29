function updateCrab(f, dt){
  f.t += dt;
  if (f.held){ f.phase += dt * 6; return; }                                 // legs wriggle while lifted
  const ground = floorY(f.z) - f.h * (1 - f.z * .5) * 0.10;
  if (f.thrown > 0 || f.y < ground - 1){                                    // in the water: sink back to the sand
    f.thrown = Math.max(0, (f.thrown || 0) - dt);
    f.vx -= f.vx * 2 * dt; f.vy += (220 - f.vy * 2) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.phase += dt * 5;
    f.x = clamp(f.x, f.w * 0.6, W - f.w * 0.6);
    if (f.y >= ground){ f.y = ground; f.vy = 0; f.thrown = 0; f.modeT = rand(0.5, 1.5); f.crabDir = 0; for (let i = 0; i < 4; i++) bubbles.push(newBubble(f.x + rand(-20, 20), f.y, rand(1, 3))); }
    f.face = f.faceCur = 1; expire(f); return;
  }
  f.modeT -= dt;
  if (f.modeT <= 0){
    if (f.crabDir){ f.crabDir = 0; f.modeT = rand(1.5, 4.5); }                                       // stop and look around
    else { f.crabDir = Math.random() < 0.5 ? -1 : 1; f.modeT = rand(0.8, 2.6); f.crabSpd = rand(28, 62); }
  }
  const env=environmentSpot(f,dt); if(env) f.crabDir=Math.abs(env.x-f.x)<15?0:Math.sign(env.x-f.x);
  const spd = (f.crabSpd || 40) * (1 - f.z * 0.4);
  f.vx += ((f.crabDir || 0) * spd - f.vx) * Math.min(1, dt * 5);
  f.x += f.vx * dt;
  if (f.x < f.w * 0.6){ f.x = f.w * 0.6; f.crabDir = 1; }
  if (f.x > W - f.w * 0.6){ f.x = W - f.w * 0.6; f.crabDir = -1; }
  f.y = ground;
  f.phase += dt * Math.abs(f.vx) * 0.22;                     // leg cycle tied to ground speed
  f.face = f.faceCur = 1;
  expire(f);
}
// Octopus: sits and breathes, crawls along the bottom on its arms, now and then jets mantle-first and glides,
// sinks back and settles. Colour drifts slowly. Arms are eight lagging chains that spread when sitting, walk when
// crawling and stream behind when jetting.
