function updateOctopus(f, dt){
  f.t += dt;
  if(f.type==='squid'&&!f.held&&!f.thrown){const q=f.squidMotion||(f.squidMotion={timer:0,x:f.x,y:H*.45,rot:0});q.timer-=dt;if(q.timer<=0){q.timer=rand(2,5);q.x=rand(W*.15,W*.85);q.y=rand(H*.28,H*.65);}const dx=q.x-f.x,dy=q.y-f.y,d=Math.hypot(dx,dy)||1,pulse=.45+.55*Math.pow(.5+.5*Math.sin(f.t*3),2);f.vx+=(dx/d*100*pulse-f.vx)*Math.min(1,dt*1.5);f.vy+=(dy/d*75*pulse-f.vy)*Math.min(1,dt*1.5);f.x=clamp(f.x+f.vx*dt,0,W);f.y=clamp(f.y+f.vy*dt,H*.15,H*.78);const o=f.oct||(f.oct={rot:0,squeeze:0,hue:0});o.state='jet';o.squeeze=pulse*.25;const want=Math.atan2(f.vy,f.vx)+Math.PI/2;o.rot+=Math.atan2(Math.sin(want-o.rot),Math.cos(want-o.rot))*Math.min(1,dt*2);f.face=f.faceCur=1;return;}
  const o = f.oct || (f.oct = { state: 'sit', T: rand(3, 8), rot: 0, squeeze: 0, hue: 0, dir: 1 });
  const sc = 1 - f.z * 0.5, s = f.w * sc / f.rig.w, ground = floorY(f.z) - f.h * sc * 0.12;
  o.hue += (Math.sin(f.t * 0.23 + f.seed) * 0.5 + 0.5 - o.hue) * Math.min(1, dt * 0.4);   // slow colour drift
  if (f.held){ o.state = 'held'; o.squeeze *= 1 - dt * 3; f.vx = f.vy = 0; updateArms(f, dt, s, 'dangle'); return; }
  if (f.thrown > 0){ f.thrown -= dt; o.state = 'jet'; o.T = 0; }
  o.T -= dt;
  if(o.state==='travel'){
    const margin=Math.min(W*.25,f.w*.5), target=clamp(o.targetX,margin,W-margin);
    const dx=target-f.x, lane=Math.max(H*.48,ground-Math.max(35,Math.min(H*.20,f.h*sc*.85)));
    const pulse=.45+.55*Math.pow(.5+.5*Math.sin(f.t*4.5),2);
    f.vx+=(Math.sign(dx)*Math.min(155*sc*pulse,Math.abs(dx)*2)-f.vx)*Math.min(1,dt*3);
    f.vy+=(clamp((lane-f.y)*2,-100,100)-f.vy)*Math.min(1,dt*3);
    f.x=clamp(f.x+f.vx*dt,margin,W-margin);f.y=clamp(f.y+f.vy*dt,H*.12,ground);
    o.squeeze=.12+.23*pulse; const want=Math.atan2(f.vy,f.vx)+Math.PI/2;
    o.rot+=Math.atan2(Math.sin(want-o.rot),Math.cos(want-o.rot))*Math.min(1,dt*3);
    f.face=f.faceCur=1;updateArms(f,dt,s,'jet');
    if(Math.abs(dx)<12||o.T<=0){o.state='jet';o.T=0;f.vx*=.25;f.vy=15;}
    expire(f);return;
  }
  function startTravel(x){o.state='travel';o.targetX=x;o.T=Math.abs(x-f.x)/Math.max(20,45*sc)+12;}

  if (o.state === 'sit'){
    f.vx -= f.vx * 4 * dt; f.vy -= f.vy * 4 * dt; f.y += (ground - f.y) * Math.min(1, dt * 3);
    o.squeeze = Math.sin(f.t * 1.6) * 0.04;                                        // breathing
    if (o.T <= 0){ const env=environmentSpot(f,dt); if(f.type==='octopus'&&((env&&Math.abs(env.x-f.x)>W*.28)||Math.random()<.20)){startTravel(env&&Math.abs(env.x-f.x)>W*.28?env.x:(f.x<W*.5?W*.85:W*.15));return;} if (Math.random() < (speciesAI.enabled && f.type==='squid' ? .08 : .6)){ o.state = 'crawl'; o.T = rand(3, 7); o.dir = Math.random() < .5 ? -1 : 1; } else startJet(); }
  } else if (o.state === 'crawl'){
    const env=environmentSpot(f,dt); if(env){if(f.type==='octopus'&&Math.abs(env.x-f.x)>W*.28){startTravel(env.x);return;}o.dir=Math.sign(env.x-f.x)||1;if(Math.abs(env.x-f.x)<18){o.state='sit';o.T=rand(4,9);}}
    const spd = 22 * sc; f.vx += (o.dir * spd - f.vx) * Math.min(1, dt * 2); f.vy = 0; f.y += (ground - f.y) * Math.min(1, dt * 3);
    f.x += f.vx * dt; o.squeeze = Math.sin(f.t * 2.2) * 0.03;
    if (f.x < f.w * 0.5 || f.x > W - f.w * 0.5){ f.x = clamp(f.x, f.w * 0.5, W - f.w * 0.5); o.dir *= -1; }
    if (o.T <= 0){ o.state = 'sit'; o.T = rand(3, 9); }
  } else if (o.state === 'jet'){
    f.vx -= f.vx * 1.6 * dt; f.vy += (40 - f.vy * 1.6) * dt;                       // drag and a slow sink
    f.x += f.vx * dt; f.y += f.vy * dt; o.squeeze += (0 - o.squeeze) * Math.min(1, dt * 2.5);
    if (f.x < f.w * 0.5){ f.x = f.w * 0.5; f.vx = Math.abs(f.vx) * .5; } if (f.x > W - f.w * 0.5){ f.x = W - f.w * 0.5; f.vx = -Math.abs(f.vx) * .5; }
    if (f.y < H * 0.12){ f.y = H * 0.12; f.vy = Math.abs(f.vy) * .3; }
    if (f.y >= ground){ f.y = ground; f.vy = 0; if (Math.hypot(f.vx, f.vy) < 25 || f.thrown <= 0){ o.state = 'sit'; o.T = speciesAI.enabled && f.type==='squid' ? rand(.5,2) : rand(4,10); if (f.z < .6) for (let i = 0; i < 4; i++) bubbles.push(newBubble(f.x + rand(-20, 20), f.y, rand(1, 3))); } }
    else if (Math.hypot(f.vx, f.vy) < 8 && o.T < -6){ o.state = 'sit'; o.T = 2; }   // stalled mid-water: settle down
  }
  function startJet(){
    const toCentre = f.x < W * .3 ? 1 : f.x > W * .7 ? -1 : (Math.random() < .5 ? -1 : 1);
    const ang = -rand(0.35, 1.1); const v = rand(200, 300) * sc * (speciesAI.enabled && f.type==='squid' ? 1.45 : 1);
    f.vx = Math.cos(ang) * v * toCentre; f.vy = Math.sin(ang) * v; o.state = 'jet'; o.T = 0; o.squeeze = 0.35;
    if (f.z < .6) for (let i = 0; i < 6; i++) bubbles.push(newBubble(f.x + rand(-10, 10), f.y + rand(-10, 10), rand(1, 2.5)));
    
  }
  // orientation: upright when sitting or crawling; mantle-first (pointing along the velocity) when jetting
  const speed = Math.hypot(f.vx, f.vy);
  const want = o.state === 'jet' && speed > 30 ? Math.atan2(f.vy, f.vx) + Math.PI / 2 : Math.sin(f.t * 0.7 + f.seed) * 0.06;
  let d = want - o.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rot += d * Math.min(1, dt * 3);
  f.face = f.faceCur = 1;
  updateArms(f, dt, s, o.state);
  f.vz = Math.sin(f.t * 0.05 + f.seed) * 0.01; f.z = clamp(f.z + f.vz * dt, 0, 1);
  expire(f);
}
function updateArms(f, dt, s, state){
  if (f.noProc) return;
  const o = f.oct, N = 9, seg = f.h * (1 - f.z * .5) * 0.052;
  if (!f.arms) f.arms = Array.from({ length: 8 }, (_, i) => ({ base: (i - 3.5) / 3.5, side: i < 4 ? -1 : 1, pts: null, ph: rand(0, 6.283), len: rand(0.85, 1.15) }));
  const cos = Math.cos(o.rot), sin = Math.sin(o.rot);
  for (const A of f.arms){
    const ax0 = A.base * 34 * s, ay0 = 16 * s;                                   // anchor under the head, in rig space
    const ax = f.x + ax0 * cos - ay0 * sin, ay = f.y + ax0 * sin + ay0 * cos;
    if (!A.pts) A.pts = Array.from({ length: N }, (_, k) => ({ x: ax + A.base * 20 * k, y: ay + k * seg }));
    A.pts[0].x = ax; A.pts[0].y = ay;
    // preferred direction per segment: spread out and curl when sitting, walk when crawling, stream back when jetting, hang when held
    let baseAng = Math.PI / 2 + A.base * 0.9, curl = A.side * 0.22, sway = 0.25, amp = seg * 0.3;
    if (state === 'crawl'){ baseAng = Math.PI / 2 + A.base * 0.7; curl = A.side * 0.12; sway = 1.1; amp = seg * 0.9; }
    if (state === 'jet'){ const va = Math.atan2(f.vy, f.vx); baseAng = va + Math.PI + A.base * 0.25; curl = 0.02 * A.side; sway = 0.6; amp = seg * 0.25; }
    if (state === 'dangle'){ baseAng = Math.PI / 2 + A.base * 0.5; curl = 0.05 * A.side; sway = 0.7; amp = seg * 0.4; }
    for (let k = 1; k < N; k++){
      const P = A.pts[k], Q = A.pts[k - 1];
      const ang = baseAng + curl * k + Math.sin(f.t * sway * 2 + A.ph + k * 0.6) * (amp / seg) * 0.6;
      const L = seg * A.len * (1 - k * 0.02);
      const tx = Q.x + Math.cos(ang) * L, ty = Q.y + Math.sin(ang) * L;
      const kf = Math.min(1, dt * (8 - k * 0.5));
      P.x += (tx - P.x) * kf; P.y += (ty - P.y) * kf;
      const dx = P.x - Q.x, dy = P.y - Q.y, dd = Math.hypot(dx, dy) || 1, mx = L * 1.1;
      if (dd > mx){ P.x = Q.x + dx / dd * mx; P.y = Q.y + dy / dd * mx; }
      const floor = floorY(f.z) + seg * 0.3; if (P.y > floor) P.y = floor;   // arms rest on the sand, never under it
    }
  }
}
// Eel: the head steers slowly along the bottom band and the body is a chain that follows it with a travelling
// wave (head to tail), so the whole animal undulates. Rests coiled for long spells, then cruises; turns are slow arcs.
