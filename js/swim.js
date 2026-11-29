(function (root) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function steer(f, previousX, previousY, dt) {
    const oldSpeed = Math.hypot(previousX, previousY), speed = Math.hypot(f.vx, f.vy);
    if (oldSpeed < 2 || speed < 2) return;
    const from = Math.atan2(previousY, previousX), to = Math.atan2(f.vy, f.vx);
    const difference = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    const agility = clamp(140 / Math.max(60, f.w || 140), 0.55, 1.35);
    const rate = (f.mode === 'dart' ? 2.4 : f.turn ? 1.8 : 0.85) * agility;
    const wanted = clamp(difference / dt, -rate, rate);
    f.yawRate = (f.yawRate || 0) + clamp(wanted - (f.yawRate || 0), -rate * 4 * dt, rate * 4 * dt);
    const heading = from + f.yawRate * dt;
    const acceleration = f.cruise * (f.mode === 'dart' ? 3 : 0.8);
    const nextSpeed = clamp(speed, Math.max(0, oldSpeed - acceleration * dt), oldSpeed + acceleration * dt);
    f.vx = Math.cos(heading) * nextSpeed;
    f.vy = Math.sin(heading) * nextSpeed;
  }
  function propulsion(f, speed, target, dt, glider) {
    const passive = f.mode === 'rest' || f.mode === 'glide';
    const stroke = glider ? Math.max(0, Math.sin(f.phase)) : Math.sin(f.phase * 2);
    const desired = target * (passive ? 1 : 1 + stroke * (glider ? 0.18 : 0.07));
    const drag = glider ? 0.3 : 0.55;
    const thrust = passive ? 0 : Math.max(0, desired * drag + (desired - speed) * 1.3);
    const acceleration = thrust - drag * speed * speed / Math.max(8, desired);
    f.effort = (f.effort ?? 1) + ((passive ? 0.12 : clamp(thrust / Math.max(1, f.cruise), 0.15, 1.6)) - (f.effort ?? 1)) * (1 - Math.exp(-dt * 3));
    return acceleration;
  }
  function shadow(f, floor, height, low) {
    const scale = 1 - f.z * 0.5, width = f.w * scale, bodyHeight = f.h * scale;
    if (f.dead || f.shoal || width < (low ? 85 : 45)) return null;
    const lift = clamp((floor - f.y - bodyHeight * 0.25) / Math.max(1, height * 0.75), 0, 1);
    return { x: f.x + lift * width * 0.12, y: floor + 3, width: width * (0.85 + lift * 0.35), height: Math.max(10, bodyHeight * 0.22 + lift * 18), alpha: (0.28 - lift * 0.19) * (1 - f.z * 0.65) };
  }
  function warpSize(width, height, low, lowest, displayWidth, sliceWidth = displayWidth) {
    const limit = lowest ? 192 : low ? 288 : 512;
    const sized = Number.isFinite(displayWidth) && displayWidth > 0;
    const longest = sized ? Math.min(limit, Math.max(96, Math.ceil(displayWidth * Math.max(1, height / width) * 1.25 / 64) * 64)) : limit;
    const scale = Math.min(1, longest / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    return { width: w, height: h, slices: Math.min(w, lowest ? 16 : low ? 28 : 48, sized ? Math.max(8, Math.ceil(sliceWidth / 12)) : 48), padX: Math.ceil(w * 0.15), padY: Math.ceil(h * 0.56) };
  }
  function customMotion(f, dt, width, height, floor, kind) {
    if (!(dt > 0) || !Number.isFinite(dt + width + height + floor)) return;
    const tick = 1 / 120;
    f.motionRemainder = (f.motionRemainder || 0) + Math.min(dt, 0.1);
    const scale = 1 - f.z * 0.5, halfW = f.w * scale * 0.5, halfH = f.h * scale * 0.5;
    const lo = Math.min(width / 2, halfW + 4), hi = Math.max(lo, width - halfW - 4);
    const top = Math.min(height * 0.45, height * 0.09 + halfH);
    const bottom = Math.max(top, Math.min(height * 0.68, floor - halfH - height * 0.12));
    const ground = floor - halfH;
    if (!f.motionDir) f.motionDir = f.vx < 0 ? -1 : 1;
    while (f.motionRemainder + 1e-9 >= tick) {
      f.motionRemainder -= tick;
      f.t += tick;
      if (f.held) continue;
      f.thrown = Math.max(0, (f.thrown || 0) - tick);
      if (kind === 'plane') {
        const turnSpace = Math.max(halfW, Math.min(120, width * 0.1));
        if (f.x < lo + turnSpace && f.vx < 0) f.motionDir = 1;
        else if (f.x > hi - turnSpace && f.vx > 0) f.motionDir = -1;
        const speed = (f.cruise || 70) * scale;
        const lane = top + (bottom - top) * (0.45 + 0.18 * Math.sin(f.t * 0.24 + f.seed));
        const targetY = clamp((lane - f.y) * 0.65, -speed * 0.22, speed * 0.22);
        const ease = 1 - Math.exp(-tick * (f.thrown > 0 ? 0.75 : 1.8));
        f.vx += (f.motionDir * speed - f.vx) * ease;
        f.vy += (targetY - f.vy) * ease;
        f.x += f.vx * tick; f.y += f.vy * tick;
        if (f.x < lo) { f.x = lo; f.vx = Math.abs(f.vx) * 0.55; f.motionDir = 1; }
        if (f.x > hi) { f.x = hi; f.vx = -Math.abs(f.vx) * 0.55; f.motionDir = -1; }
        if (f.y < top) { f.y = top; f.vy = Math.abs(f.vy) * 0.35; }
        if (f.y > bottom) { f.y = bottom; f.vy = -Math.abs(f.vy) * 0.35; }
      } else {
        const cycle = ((f.t + f.seed * 0.7) % 7 + 7) % 7;
        const walking = cycle < 4.5;
        const speed = walking ? (f.cruise || 37) * scale * (0.9 + Math.sin(f.t * 8) * 0.12) : 0;
        if (f.x < lo + 8) f.motionDir = 1;
        if (f.x > hi - 8) f.motionDir = -1;
        f.vx += (f.motionDir * speed - f.vx) * (1 - Math.exp(-tick * 6));
        f.x += f.vx * tick;
        if (f.x < lo) { f.x = lo; f.vx = Math.abs(f.vx); f.motionDir = 1; }
        if (f.x > hi) { f.x = hi; f.vx = -Math.abs(f.vx); f.motionDir = -1; }
        if (f.y < ground - 0.1 || f.thrown > 0) {
          f.vy += (260 - f.vy * 2.2) * tick;
          f.y = Math.min(ground, f.y + f.vy * tick);
          if (f.y >= ground) { f.vy = 0; f.thrown = 0; }
        } else { f.y = ground; f.vy = 0; }
        f.y = Math.max(top, f.y);
        f.phase += Math.abs(f.vx) * tick * 0.2;
        f.motionHop = walking && f.y >= ground - 0.1 ? Math.max(0, Math.sin(f.phase)) * Math.min(3, f.h * scale * 0.035) : 0;
        f.mode = walking ? 'scuttle' : 'rest';
      }
      if (Math.abs(f.vx) > 8) f.face = f.vx < 0 ? -1 : 1;
    }
  }
  function plane(f, dt, width, height, floor) { customMotion(f, dt, width, height, floor, 'plane'); }
  function ladybug(f, dt, width, height, floor) { customMotion(f, dt, width, height, floor, 'ladybug'); }
  function collideThrown(fish, dt) {
    const list = fish.filter(f => !f.dead && !f.held && !f.remote);
    if (!list.some(f => f.thrown > 0)) return 0;
    let hits = 0;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (!(a.thrown > 0 || b.thrown > 0) || Math.abs(a.z - b.z) > 0.22) continue;
      const sa = 1 - a.z * 0.5, sb = 1 - b.z * 0.5;
      const rx = Math.max(12, (a.w * sa + b.w * sb) * 0.34), ry = Math.max(10, (a.h * sa + b.h * sb) * 0.38);
      const dx = b.x - a.x, dy = b.y - a.y, vx = b.vx - a.vx, vy = b.vy - a.vy;
      const px = dx / rx, py = dy / ry, ux = vx / rx, uy = vy / ry;
      const gap = px * px + py * py - 1;
      let contact = 0;
      if (gap > 0) {
        const speed = ux * ux + uy * uy, approach = px * ux + py * uy;
        if (speed < 0.000001 || approach >= 0) continue;
        const discriminant = approach * approach - speed * gap;
        if (discriminant < 0) continue;
        contact = (-approach - Math.sqrt(discriminant)) / speed;
        if (contact < 0 || contact > dt) continue;
      }
      let nx = (dx + vx * contact) / (rx * rx), ny = (dy + vy * contact) / (ry * ry);
      let normal = Math.hypot(nx, ny);
      if (normal < 0.000001) { nx = -vx; ny = -vy; normal = Math.hypot(nx, ny); }
      if (normal < 0.000001) continue;
      nx /= normal; ny /= normal;
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (closing < 20) continue;
      const ma = clamp(Math.sqrt(a.w * a.h) * sa, 20, 300), mb = clamp(Math.sqrt(b.w * b.h) * sb, 20, 300);
      const impulse = 1.35 * closing / (1 / ma + 1 / mb);
      a.vx -= impulse * nx / ma; a.vy -= impulse * ny / ma;
      b.vx += impulse * nx / mb; b.vy += impulse * ny / mb;
      if (gap < 0) {
        const push = Math.min(8, (1 - Math.sqrt(gap + 1)) * Math.min(rx, ry) * 0.6);
        a.x -= nx * push * mb / (ma + mb); a.y -= ny * push * mb / (ma + mb);
        b.x += nx * push * ma / (ma + mb); b.y += ny * push * ma / (ma + mb);
      }
      for (const f of [a, b]) {
        f.thrown = Math.max(f.thrown || 0, 0.55);
        f.mode = 'dart'; f.modeT = 0.4;
        f.kick = clamp((f.kick || 0) + 0.5, -2, 2);
      }
      hits++;
    }
    return hits;
  }
  const api = { steer, propulsion, shadow, warpSize, plane, ladybug, collideThrown };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReefSwim = api;
})(typeof window !== 'undefined' ? window : globalThis);
