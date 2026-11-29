function turnTick(f, dt, k = 0, c = 0){
  if (!k){ const fast = f.mode === 'dart' || f.thrown > 0; k = fast ? 70 : 15; c = fast ? 11 : 4.9; }   // a startled fish snaps round in a quarter second; a cruising one takes about half a second and wobbles out of it
  const d = f.face - f.faceCur;
  f.faceVel = (f.faceVel || 0) + (d * k - (f.faceVel || 0) * c) * dt;
  f.faceCur += f.faceVel * dt;
  if (Math.abs(d) < 0.002 && Math.abs(f.faceVel) < 0.02){ f.faceCur = f.face; f.faceVel = 0; }
  f.whip = clamp(Math.abs(f.faceVel) * 0.16, 0, 1);
  if (f.whip > 0.02 && f.anim !== 'plane' && f.anim !== 'ladybug'){ f.phase += dt * f.whip * 5; f.vx -= f.vx * 0.9 * f.whip * dt; }   // the tail beats through the turn and the fish washes off some speed
}
function updateFish(f, dt){
  if(socialMotion(f,dt))return;
  const heldSwimmer = f.resident && !f.anim && !f.rig;
  if (heldSwimmer){
    const pulse = .65 * (.35 + .65 * Math.pow(.5 + .5 * Math.sin(f.t * 4.8 + f.seed), 3));
    const wanted = f.held ? pulse : 0;
    f.struggle = (f.struggle || 0) + (wanted - (f.struggle || 0)) * (1 - Math.exp(-dt * 9));
  }
  if(f.type==='whale') return updateWhale(f,dt);
  if (f.anim === 'plane' || f.anim === 'ladybug') return updateCustomMotion(f, dt);
  if (f.anim === 'jelly') return updateJelly(f, dt);
  if (f.anim === 'crab') return updateCrab(f, dt);
  if (f.anim === 'seahorse') return updateSeahorse(f, dt);
  if (f.anim === 'octopus') return updateOctopus(f, dt);
  if (f.anim === 'eel') return updateEel(f, dt);
  if (window.ReefCritters?.update(f, dt)) return;
  const glider = f.anim === 'turtle' || f.anim === 'ray';   // big slow swimmers: stroke, then glide
  f.t += dt;
  if (f.held){ f.phase += dt * (heldSwimmer ? 4 + 7 * (f.struggle || 0) : 1.2); if (heldSwimmer) f.beat += (1 - f.beat) * (1 - Math.exp(-dt * 4)); turnTick(f, dt); return; }
  if (f.thrown > 0){                                          // coasting after a throw: water drag, glass bounces, then normal swimming resumes
    f.thrown -= dt; f.phase += dt * (1.6 + Math.hypot(f.vx, f.vy) * 0.03);
    f.vx -= f.vx * 1.6 * dt; f.vy = (f.vy - f.vy * 1.6 * dt) + 40 * dt;
    f.x += f.vx * dt; f.y += f.vy * dt;
    const lo = f.w * .3, hi = W - f.w * .3, top = H * 0.06, bottom = floorY(f.z) - f.h * (1 - f.z * .5) * 0.45;
    if (f.x < lo){ f.x = lo; f.vx = Math.abs(f.vx) * .55; } if (f.x > hi){ f.x = hi; f.vx = -Math.abs(f.vx) * .55; }
    if (f.y < top){ f.y = top; f.vy = Math.abs(f.vy) * .4; } if (f.y > bottom){ f.y = bottom; f.vy = -Math.abs(f.vy) * .4; if (f.z < .5) for (let i = 0; i < 3; i++) bubbles.push(newBubble(f.x + rand(-10, 10), f.y, rand(1, 3))); }
    const nf = f.vx > 12 ? 1 : f.vx < -12 ? -1 : f.face; f.face = nf; turnTick(f, dt);
    return;
  }
  // behaviour modes: cruise / rest (hover) / dart; gliders alternate stroke / glide instead
  f.modeT -= dt;
  if (f.modeT <= 0){
    const r = Math.random();
    if (glider){ if (r < 0.4){ f.mode = 'glide'; f.modeT = rand(2, 5); } else { f.mode = 'cruise'; f.modeT = rand(3, 7); } }
    else if (r < 0.28){ f.mode = 'rest'; f.modeT = rand(1.5, 3.5); }
    else if (r < 0.31){ f.mode = 'dart'; f.modeT = rand(0.5, 0.9); f.kick += rand(-2, 2); }
    else { f.mode = 'cruise'; f.modeT = rand(3, 8); }
  }
  const goal = speciesGoal(f,dt);
  if(goal) f.mode=goal.mode;
  const wantedSpeed = f.mode === 'rest' ? 0.12 : f.mode === 'dart' ? 2.0 : f.mode === 'glide' ? 0.55 : 1;
  f.modeSpeed = (f.modeSpeed ?? 1) + (wantedSpeed - (f.modeSpeed ?? 1)) * (1 - Math.exp(-dt * (f.mode === 'dart' ? 4 : 1.5)));
  const modeSpeed = f.modeSpeed;
  // smooth wander from layered sines (no frame-to-frame jitter)
  f.wander = (Math.sin(f.t * 0.55 + f.seed) * 0.55 + Math.sin(f.t * 1.3 + f.seed * 2.1) * 0.3 + Math.sin(f.t * 0.17 + f.seed * 3.7) * 0.4) * (f.mode === 'rest' ? 0.12 : 0.45) + f.kick;
  f.kick *= Math.exp(-dt * 1.5);
  if ((f.diveT = (f.diveT ?? rand(8, 40)) - dt) <= 0){ f.diveT = rand(25, 60); f.zGo = f.z > 0.45 ? rand(0.03, 0.2) : rand(0.7, 0.9); }
  if (f.zGo != null){ const d = f.zGo - f.z; f.z = clamp(f.z + Math.sign(d) * Math.min(Math.abs(d), (0.03 + Math.abs(d) * 0.22) * dt), 0, 1); if (Math.abs(d) < 0.01) f.zGo = null; }
  else { f.z = clamp(f.z + f.vz * dt, 0, 1); f.vz = Math.sin(f.t * 0.09 + f.seed) * 0.03; }
  const sc = 1 - f.z * 0.5;
  const speed = Math.hypot(f.vx, f.vy) || 0.01, ux = f.vx / speed, uy = f.vy / speed;
  let ax = -uy * f.wander * 60, ay = ux * f.wander * 60;
  const m = 110, top = H * 0.08, bottom = floorY(f.z) - f.h * sc * 0.55;
  // Side edges: a creature may swim partly out of view (up to EDGE_OUT of its width past the glass) and turn back in an
  // arc rather than bouncing off an invisible wall. Crossing the edge outward starts a turn: a sideways push that
  // curves it round, plus a new vertical heading and a depth nudge so it comes back on a different line.
  const over = f.x < 0 ? -f.x : f.x > W ? f.x - W : 0, outward = (f.x < 0 && f.vx < 0) || (f.x > W && f.vx > 0);
  if (outward && !f.turn){ f.turn = { side: f.x < 0 ? 1 : -1, t: EDGE_TURN_S, up: (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 1) }; f.vz = rand(-0.06, 0.06); f.kick += rand(-1, 1); }
  if (f.turn){
    f.turn.t -= dt; ax += f.turn.side * 90 * (1 + over / (f.w * EDGE_OUT)); ay += f.turn.up * 70;
    if (f.turn.t <= 0 || (f.turn.side > 0 ? f.vx > 20 : f.vx < -20) && over === 0) f.turn = null;
  } else {   // gentle pressure well inside the glass so most turns start early and stay soft
    if (f.x < m) ax += (m - f.x) * 1.2; if (f.x > W - m) ax -= (f.x - (W - m)) * 1.2;
  }
  if (f.y < top + m) ay += (top + m - f.y) * 2.5; if (f.y > bottom - m) ay -= (f.y - (bottom - m)) * 2.5;
  // food: steer for the nearest flake, faster than cruising; eat when the mouth reaches it
  if ((f.fed || 0) > 0) f.fed -= dt;
  const food = glider || (own(f)&&needs(f).hunger<.15) ? null : nearestFlake(f, 420);
  let foodBoost = 1;
  if (food){
    if (!tryEat(f, food)){ const dx = food.x - f.x, dy = food.y - f.y, d = Math.hypot(dx, dy) || 1; ax += dx / d * 260; ay += dy / d * 260; foodBoost = 1.9; f.mode = 'cruise'; f.modeT = Math.max(f.modeT, 0.5); }
  }
  if(goal && !food && !f.turn){ax+=goal.ax;ay+=goal.ay;}
  const target = f.cruise * sc * modeSpeed * (goal && !food ? goal.boost : 1) * foodBoost * (1 + 0.25 * Math.sin(f.t * 0.6 + f.seed));
  const thrust = ReefSwim.propulsion(f, speed, target, dt, glider);
  ax += ux * thrust; ay += uy * thrust;
  ay -= f.vy * 0.8;
  const previousX = f.vx, previousY = f.vy;
  f.vx += ax * dt; f.vy += ay * dt;
  ReefSwim.steer(f, previousX, previousY, dt);
  const bob = f.mode === 'rest' ? Math.sin(f.t * 1.6) * 3 : Math.sin(f.t * 1.3) * 1.5;
  f.x += f.vx * dt; f.y += f.vy * dt + bob * dt;
  // never stuck outside: past EDGE_MAX of the width the creature is set back to that line and sent inward
  const lim = f.w * EDGE_MAX;
  if (f.x < -lim){ f.x = -lim; f.vx = Math.abs(f.vx) + 20; } else if (f.x > W + lim){ f.x = W + lim; f.vx = -Math.abs(f.vx) - 20; }
  f.y = clamp(f.y, top, bottom);
  // tail beat rate & amplitude follow actual speed
  const rel = speed / (f.cruise * sc);
  f.beat += (clamp(rel * 0.35 + (f.effort ?? 1) * 0.65, 0.12, 1.4) - f.beat) * (1 - Math.exp(-dt * 3));
  if (glider){
    // stroke ~ every 2.5 s while swimming; in a glide the limbs ease to the trailing position and hold
    const held = Math.PI * 1.5, rate = f.mode === 'glide' ? 0 : (f.anim === 'ray' ? 2.2 : 2.6);
    if (rate) f.phase += dt * rate; else { const d = ((held - f.phase) % 6.283 + 6.283) % 6.283; f.phase += Math.min(d, dt * 3); }
  } else f.phase += dt * (1.2 + speed * 0.045 + (f.effort ?? 1) * 2);
  const newFace = f.vx > 12 ? 1 : f.vx < -12 ? -1 : f.face;
  if (newFace !== f.face) f.face = newFace;
  turnTick(f, dt);
  if (f.life !== Infinity && performance.now() - f.born > f.life) f.dead = true;
}

