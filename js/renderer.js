function fishAlpha(f){
  const age = performance.now() - f.born;
  const fadeIn = Math.min(1, age / 900);
  const fadeOut = f.life === Infinity ? 1 : clamp((f.life - age) / 2500, 0, 1);
  return fadeIn * fadeOut;
}
// per-fish offscreen canvas for the body warp (created once, resized if the sprite changes)
function warpCanvas(f, w, h){
  if (!f._warp){ f._warp = document.createElement('canvas'); renderPasses.count('warpAllocations'); }
  if (f._warp.width !== w || f._warp.height !== h){ f._warp.width = w; f._warp.height = h; renderPasses.count('warpResizes'); }
  return f._warp;
}
function drawFish(f){
  if (!Number.isFinite(f.x + f.y + f.w + f.h + f.z)){ console.warn('dropping creature with bad state', f.kind, f.anim, f.id, f.x, f.y, f.w, f.h, f.z); f.dead = true; return; }
  const alpha = camouflageAlpha(f) * fishAlpha(f) * (1 - f.z * (PHOTO ? 0.12 : 0.3));   // over a photo the water haze is in the picture already; keep creatures solid
  const sc = 1 - f.z * 0.5;
  const w = f.w * sc, h = f.h * sc;
  const img = f.variants && f.variants[Math.min(3, Math.floor(f.z * 4))];
  if (glowing && f.anim === 'jelly' && !f.noProc) jellyGlow(f, alpha);
  if (f.rig) return drawSpecies(f,w,h,alpha);
  const ps = parShift(f.z), spotRoot = window.ReefSpotBox?.wanted(f) ? ctx.getTransform() : null;
  ctx.save();
  ctx.translate(f.x + ps.x, f.y + ps.y);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = LITE ? 'low' : 'high';
  const struggle = (f.struggle || 0) * (reduceMotion ? .2 : 1);
  const pitch = Math.atan2(f.vy, Math.abs(f.vx) + 20) * 0.6;
  ctx.rotate(Math.sin(f.phase * .7) * struggle * .065);
  ctx.rotate(pitch * (f.face < 0 ? -1 : 1));
  if (f.faceVel) ctx.rotate(clamp(f.faceVel * 0.022, -0.20, 0.20) * (f.headLeft ? -1 : 1));   // leans into the turn and rights itself as the spring settles
  // A turn is a manoeuvre in the round, not a card flipping over. The body never gets thinner than about half its
  // width; it banks (a shear), the C-bend is deep, and the tail end slides towards the head so it reads as swinging
  // round behind. Before 2026-09-19 the sprite squeezed to 16% and flipped, which looked like a sheet of paper turning.
  ctx.scale(Math.max(0.42, Math.abs(f.faceCur)) * Math.sign(f.faceCur || 1), 1);
  ctx.transform(1, 0, clamp((f.faceVel || 0) * 0.012, -0.22, 0.22) * (f.headLeft ? -1 : 1), 1, 0, 0);
  // whole-body yaw: the head swings a little opposite to the tail
  ctx.rotate(Math.sin(f.phase + 2.6) * (f.type==='whale'?.006:.03) * f.beat);
  ctx.globalAlpha = alpha;
  const ampFrac = (f.type==='whale' ? .17 : f.resident ? 0.06 : 0.05) * f.beat * f.tailAmp * (1 + struggle * 1.8) * (1 + 0.9 * (f.whip || 0));   // wave amplitude as a fraction of body height; the turn whips it
  const bend = clamp(-(f.faceVel || 0) * 0.018, -0.2, 0.2) + Math.sin(f.phase * .8) * struggle * .07;   // signed by the spring, so it reverses on the overshoot
  const curl = clamp(Math.abs(f.faceVel || 0) * 0.010, 0, 0.14);   // how far the tail end slides towards the head through the turn
  const budget = ReefSwim.warpSize(img.width, img.height, LITE, LITE2, w * (LITE ? DPR : Math.min(DPR, 1.5)), w);
  const iw = budget.width, ih = budget.height, ampPx = Math.max(budget.padY, Math.ceil(ih * (Math.abs(ampFrac) * 1.9 + Math.abs(bend))) + 2), padX = Math.max(budget.padX, Math.ceil(iw * curl) + 2);
  if (spotRoot) ReefSpotBox.record(f, ctx, spotRoot, f.img || img, -w / 2, -h / 2, w, h);
  if (LITE3){ ctx.drawImage(img, -w / 2, -h / 2, w, h); if (sparks && f.glowPts) glowSlices(f, w, h, 0, 0, alpha); ctx.restore(); if (f.name) drawNameTag(f, w, h, alpha); drawSpot(f, w, h); return; }
  const wc = warpCanvas(f, iw + 2 * padX, ih + 2 * ampPx), g = wc.getContext('2d'); g.clearRect(0, 0, wc.width, wc.height);
  renderPasses.count('warpSlices', budget.slices);
  const S = budget.slices, sliceW = iw / S, mirror = f.headLeft;
  for (let i = 0; i < S; i++){
    const x0 = i * sliceW, cw = Math.min(sliceW, iw - x0);
    const j = mirror ? S - 1 - i : i, u = 1 - j / Math.max(1, S - 1), env = f.type==='whale' ? Math.pow(Math.max(0,(u-.35)/.65),2) : 0.06 + 0.94 * u * u;
    const fin = u > 0.82 ? 1 + (u - 0.82) / 0.18 * 0.9 : 1;
    const ph = f.phase - u * 4.2 - (fin - 1) * 0.5;
    const oy = Math.sin(ph) * ih * ampFrac * env * fin + bend * ih * env;
    const ox = padX + curl * iw * u * u * (mirror ? -1 : 1);
    g.drawImage(img, x0 / iw * img.width, 0, cw / iw * img.width, img.height, x0 + ox, ampPx + oy, cw + 0.6, ih);
  }
  const scale = w / iw;
  creatureRect(-w / 2 - padX * scale, -(ih + 2 * ampPx) * scale / 2, wc.width * scale, wc.height * scale);
  ctx.drawImage(wc, 0, 0, wc.width, wc.height, -w / 2 - padX * scale, -(ih + 2 * ampPx) * scale / 2, wc.width * scale, wc.height * scale);
  if (sparks && f.glowPts) glowSlices(f, w, h, ampFrac, bend, alpha);
  ctx.restore();
  if (f.name) drawNameTag(f, w, h, alpha);
  drawSpot(f, w, h);
}


const expire = f => { if (f.life !== Infinity && performance.now() - f.born > f.life) f.dead = true; };
// Jellyfish: a fast bell contraction gives one upward pulse, then a long relaxed sink.
// The bell tilts into its direction of travel; tentacles are a lagging chain that trails behind.

// Single-image creatures use the original gait, with local deformation for visible limbs.
function drawSpecies(f,w,h,alpha){
  const img=f.img, phase=f.phase, a=f.anim;
  ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=alpha;
  if(a==='jelly') ctx.rotate(f.tilt||0);
  else if(a==='octopus') ctx.rotate(f.oct?.rot||0);
  else if(a==='seahorse') ctx.rotate(Math.sin(f.t*.9+f.seed)*.06+clamp(Math.abs(f.vx)*.014,0,.35)*f.face);
  else if(a==='crab') ctx.translate(0,-Math.abs(Math.sin(phase))*h*.035*Math.min(1,Math.abs(f.vx)/15));
  else ctx.rotate(Math.atan2(f.vy,Math.abs(f.vx)+20)*.45*f.face);
  if(!['crab','jelly','octopus'].includes(a)) ctx.scale(Math.sign(f.faceCur||1)*Math.max(.42,Math.abs(f.faceCur)),1);
  const pulse=a==='jelly'?jellyPulse(phase):a==='octopus'?(f.oct?.squeeze||0):0;
  ctx.scale(1-.16*pulse,1+.14*pulse);
  const n=32;
  // Horizontal bands keep upright bodies stable and animate lower tentacles/legs.
  for(let i=0;i<n;i++){
    const u=i/n, sh=img.height/n, dh=h/n;
    let dx=0, sx=1, dy=0;
    if(a==='jelly'||a==='octopus') dx=Math.sin(phase*1.4-u*7+f.t)*w*.055*Math.pow(u,3);
    if(a==='crab') dx=Math.sin(phase+u*9)*w*.035*Math.pow(u,3)*Math.min(1,Math.abs(f.vx)/15);
    if(a==='seahorse') dx=Math.sin(f.t*3-u*5)*w*.025*u*u;
    if(a==='ray'||a==='turtle'){const beat=f.mode==='glide'?.25:1; sx=1-.14*Math.abs(Math.sin(phase))*Math.abs(u-.5)*2*beat; dx=Math.sin(phase+u*5)*w*.025*beat;}
    ctx.drawImage(img,0,i*sh,img.width,sh,-w*sx/2+dx,-h/2+i*dh+dy,w*sx,dh+.5);
  }
  ctx.restore();
}
