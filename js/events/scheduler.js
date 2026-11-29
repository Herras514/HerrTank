let whaleLayer;
function originalWhale(ev, t){
  if (!ev || ev.kind !== 'whale') return;
  const SL = 0.25; if (!whaleLayer || whaleLayer.width !== Math.ceil(W * SL) || whaleLayer.height !== Math.ceil(H * SL)){ whaleLayer = document.createElement('canvas'); whaleLayer.width = Math.ceil(W * SL); whaleLayer.height = Math.ceil(H * SL); }
  const g = whaleLayer.getContext('2d'); g.setTransform(SL, 0, 0, SL, 0, 0); g.clearRect(0, 0, W, H); 
  // the whale itself is above the tank, out of view; what we see is its shadow lying on the sand, so the plan-view
  // silhouette is squashed onto the floor plane (perspective) and slides along the bottom
  const L = W * 0.9, d = ev.dir, x = d > 0 ? -L * 0.8 + (W + L * 1.6) * ev.p : W + L * 0.8 - (W + L * 1.6) * ev.p, floorMid = H*.86 + (H - H*.86) * 0.5, y = floorMid + Math.sin(t * 0.35) * (H - H*.86) * 0.08;
  const beat = Math.sin(t * 1.3) * 0.11, flap = Math.sin(t * 1.3 + 1.2) * 0.05, sway = Math.sin(t * 1.3 - 0.6) * 0.04;   // tail beat, flipper flap, a little body sway
  g.save(); g.translate(x, y); g.scale(d, 0.32); g.rotate(-0.04 * d + sway); g.filter = 'blur(' + Math.max(2, Math.round(12 * SL)) + 'px)'; g.fillStyle = 'rgba(0,0,0,1)';
  g.beginPath();                                                                  // body from above: broad head, long taper to the tail stock
  g.moveTo(L * 0.5, 0); g.bezierCurveTo(L * 0.5, -L * 0.11, L * 0.15, -L * 0.13, -L * 0.15, -L * 0.07); g.quadraticCurveTo(-L * 0.35, -L * 0.03, -L * 0.45, -L * 0.015);
  g.lineTo(-L * 0.45, L * 0.015); g.quadraticCurveTo(-L * 0.35, L * 0.03, -L * 0.15, L * 0.07); g.bezierCurveTo(L * 0.15, L * 0.13, L * 0.5, L * 0.11, L * 0.5, 0); g.fill();
  g.save(); g.translate(-L * 0.44, 0); g.rotate(beat * 1.4);   // the tail stock swings from the body; the flukes ride on it
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-L * 0.08, -L * 0.24 + beat * L * 0.6, -L * 0.28, -L * 0.22 + beat * L * 0.5); g.quadraticCurveTo(-L * 0.16, -L * 0.03, -L * 0.09, 0);
  g.quadraticCurveTo(-L * 0.16, L * 0.03, -L * 0.28, L * 0.22 + beat * L * 0.5); g.quadraticCurveTo(-L * 0.08, L * 0.24 + beat * L * 0.6, 0, 0); g.fill(); g.restore();
  for (const sgn of [-1, 1]){ g.save(); g.translate(L * 0.14, sgn * L * 0.1); g.rotate(sgn * flap); g.beginPath(); g.moveTo(L * 0.06, 0); g.quadraticCurveTo(-L * 0.06, sgn * L * 0.22, -L * 0.22, sgn * L * 0.2); g.quadraticCurveTo(-L * 0.12, sgn * L * 0.05, -L * 0.04, sgn * L * 0.01); g.fill(); g.restore(); }   // flippers flap gently
  g.restore();
  const a = 0.5 * Math.sin(Math.PI * Math.min(1, ev.p * 1.1)) + 0.15;              // fades in and out at the edges of the screen
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(0.7, a); ctx.drawImage(whaleLayer, 0, 0, W, H);  ctx.restore();
  // the whole scene dims a little while it is overhead
  const dim = 0.16 * Math.sin(Math.PI * ev.p);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(150,170,200,${dim})`; ctx.fillRect(0, 0, W, H);  ctx.restore();
}
function originalDiver(ev,t,dt){
  const K = clamp(W / 1400, 1, 2.4) * 1.1, d = ev.dir, x = ev.x, y = H * 0.38 + Math.sin(t * 0.9) * H * 0.03;
  for (const f of fish) if (Math.hypot(f.x - x, f.y - y) < 150 * K && !f.held){ f.vx += (f.x < x ? -1 : 1) * 60 * dt * 8; f.vy += (f.y < y ? -1 : 1) * 30 * dt * 8; f.kick += 3 * dt; }   // fish keep their distance
  if (Math.random() < dt * 2.2) bubbles.push(newBubble(x + d * 46 * K, y - 14 * K, rand(2, 5)));
  const kick = Math.sin(t * 5), wave = (ev.p > 0.42 && ev.p < 0.62) ? Math.sin(t * 7) * 0.5 : 0;
  ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.translate(x, y); ctx.scale(d * K, K); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 70, 60, 8, 0, 0, 6.283); ctx.fill();
  // fins (kicking), legs, wetsuit body, tank, arms, head with mask and snorkel
  ctx.fillStyle = '#e8b400'; ctx.beginPath(); ctx.moveTo(-70, 8 + kick * 8); ctx.quadraticCurveTo(-110, 14 + kick * 18, -118, 6 + kick * 22); ctx.quadraticCurveTo(-100, 2 + kick * 10, -70, 0 + kick * 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-70, -4 - kick * 6); ctx.quadraticCurveTo(-108, -8 - kick * 16, -116, -2 - kick * 20); ctx.quadraticCurveTo(-98, -10 - kick * 8, -70, -12 - kick * 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1b2a44'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-70, 6 + kick * 6); ctx.moveTo(-20, -4); ctx.lineTo(-70, -8 - kick * 5); ctx.stroke();   // legs
  ctx.fillStyle = '#1b2a44'; ctx.beginPath(); ctx.ellipse(8, 0, 40, 20, 0, 0, 6.283); ctx.fill();          // torso
  ctx.fillStyle = '#c9d3dc'; ctx.beginPath(); ctx.roundRect(-14, -34, 46, 16, 8); ctx.fill();               // air tank on the back
  ctx.strokeStyle = '#1b2a44'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(30, 6); ctx.lineTo(62, 16); ctx.stroke();   // arm down
  ctx.save(); ctx.translate(28, -8); ctx.rotate(-1.2 - wave); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke(); ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -44, 7, 0, 6.283); ctx.fill(); ctx.restore();   // arm up, waving hand
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(54, -8, 17, 0, 6.283); ctx.fill();                   // head
  ctx.fillStyle = '#1b2a44'; ctx.beginPath(); ctx.ellipse(54, -24, 18, 8, 0, 0, 6.283); ctx.fill();         // hood
  ctx.fillStyle = '#7fd3f0'; ctx.strokeStyle = '#1b2a44'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(52, -14, 22, 14, 5); ctx.fill(); ctx.stroke();   // mask
  ctx.strokeStyle = '#e8b400'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, -14); ctx.lineTo(40, -40); ctx.stroke();   // snorkel
  ctx.restore();
}
function originalNight(ev){
  if (!ev || ev.kind !== 'night') return;
  const a = 0.42 * clamp(Math.min(ev.p / 0.15, (1 - ev.p) / 0.15),0,1);   // a gentle dusk, not a blackout
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(60,90,170,${a})`; ctx.fillRect(0, 0, W, H); 
  ctx.globalCompositeOperation = 'screen'; const moon = ctx.createRadialGradient(W * 0.72, H * 0.08, 0, W * 0.72, H * 0.08, H * 0.9); moon.addColorStop(0, `rgba(190,210,255,${0.3 * a})`); moon.addColorStop(1, 'rgba(190,210,255,0)'); ctx.fillStyle = moon; ctx.fillRect(0, 0, W, H); 
  // the moon itself, seen through the surface, so people know why it went dark
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 1.6; ctx.fillStyle = 'rgba(235,240,255,0.9)'; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.08, 18 * clamp(W / 1400, 1, 2.4), 0, 6.283); ctx.fill();
  ctx.fillStyle = 'rgba(60,90,170,0.35)'; ctx.beginPath(); ctx.arc(W * 0.72 - 7 * clamp(W / 1400, 1, 2.4), H * 0.08 - 5 * clamp(W / 1400, 1, 2.4), 14 * clamp(W / 1400, 1, 2.4), 0, 6.283); ctx.fill();   // a crescent shadow
  ctx.restore();
}
const activeEvents=new Map();let eventClock=0,lifeDt=0;
function spawnEvent(kind,permanent=false){activeEvents.set(kind,{kind,permanent,age:0,p:0,dir:1,x:permanent?W*.2:-160});}
function updateLife(dt){lifeDt=dt;updateResidents(dt);for(const [kind,c] of Object.entries(life.events)){if(c.permanent&&!activeEvents.get(kind)?.permanent)spawnEvent(kind,true);if(!c.permanent&&activeEvents.get(kind)?.permanent)activeEvents.delete(kind);}if((eventClock+=dt)>=life.interval){eventClock=0;const choices=Object.keys(life.events).filter(k=>life.events[k].random&&!activeEvents.has(k));if(choices.length)spawnEvent(choices[Math.floor(Math.random()*choices.length)]);}for(const [k,e] of activeEvents){e.age+=dt;const duration=life.events[k].duration;if(!e.permanent&&e.age>=duration){activeEvents.delete(k);continue;}e.p=e.permanent?(k==='night'?.5:(e.age%duration)/duration):e.age/duration;if(e.permanent){e.x+=e.dir*dt*(W+320)/duration;if(e.x>W-100||e.x<100){e.x=clamp(e.x,100,Math.max(100,W-100));e.dir=e.x<=100?1:-1;}}else e.x=-160+(W+320)*e.p;}}
function drawLifeBack(t){const e=activeEvents.get('whale');if(e)originalWhale(e,t);}
function drawLifeFront(){const e=activeEvents.get('night');if(e)originalNight(e);}
function drawLifeEvents(t){for(const e of activeEvents.values()){if(!['night','whale'].includes(e.kind)&&artDraw(art.events[e.kind],e.x,H*(['rollingball','cyclist','peloton'].includes(e.kind)?.84:.38)+Math.sin(t*1.1)*H*.035,art.events[e.kind].height,e.dir))continue;if(e.kind==='diver'){originalDiver(e,t,paused?0:lifeDt);continue;}if(['night','whale'].includes(e.kind))continue;drawThemeVisitor(e,t);}}
const visitorIcons={ghost:'👻',ghostship:'⛵',sleigh:'🛷',balloons:'🐡🎈',seaturtle:'🐢',referee:'🧑‍⚖️',rollingball:'⚽',cyclist:'🚴',peloton:'🚴🚴🚴',flypast:'✈️',roadsterflight:'🚗',fishplane:'🐟✈️',blockray:'🔷',crackerschool:'🍪🍪🍪',numberparade:'6 7'};
function drawThemeVisitor(e,t){const ground=['rollingball','cyclist','peloton'].includes(e.kind),y=H*(ground?.84:.38)+Math.sin(t*1.1+e.kind.length)*H*.035;ctx.save();ctx.translate(e.x,y);ctx.globalAlpha=e.kind==='ghost'?.7:1;if(e.kind==='ghost'){ctx.fillStyle='#e2f5fa';ctx.beginPath();ctx.moveTo(-35,30);ctx.quadraticCurveTo(-45,-50,0,-50);ctx.quadraticCurveTo(45,-50,35,30);for(let i=0;i<4;i++)ctx.quadraticCurveTo(35-i*20-10,10+Math.sin(t*3+i)*10,35-(i+1)*20,30);ctx.fill();ctx.fillStyle='#173a50';for(const x of [-13,13]){ctx.beginPath();ctx.ellipse(x,-15,5,8,0,0,7);ctx.fill();}}else{ctx.font='64px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(visitorIcons[e.kind]||'?',0,0);}ctx.restore();}
