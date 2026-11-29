function nativeArtPart(id,w,h,px,py,x,y,draw){const c=document.createElement("canvas");c.width=w*2;c.height=h*2;const g=c.getContext("2d");g.scale(2,2);g.translate(px,py);draw(g);return {id,c,w,h,px,py,x,y};}
function nativeEelRig(){
  // just the head; the body is a chain drawn per frame. Head faces right, pivot at the neck.
  const head = nativeArtPart('head', 90, 60, 14, 30, 0, 0, g => {
    const bg = g.createLinearGradient(0, -22, 0, 22); bg.addColorStop(0, '#4f6b3a'); bg.addColorStop(0.5, '#8a9a5a'); bg.addColorStop(1, '#d8cf9a');
    g.fillStyle = bg; g.strokeStyle = 'rgba(30,40,20,0.7)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-14, -16); g.quadraticCurveTo(30, -26, 60, -8); g.quadraticCurveTo(72, 0, 60, 8); g.quadraticCurveTo(30, 22, -14, 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(30,40,20,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(34, 4); g.quadraticCurveTo(52, 8, 64, 2); g.stroke();   // mouth
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 9; i++){ g.beginPath(); g.arc(-4 + i * 7, -6 + (i % 2) * 9, 2.2, 0, 6.283); g.fill(); }    // mottling
    const eg = g.createRadialGradient(40, -8, 1, 40, -8, 5); eg.addColorStop(0, '#fff'); eg.addColorStop(1, '#c9b46a');
    g.fillStyle = eg; g.beginPath(); g.arc(40, -8, 5, 0, 6.283); g.fill(); g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(41, -8, 3, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(42.2, -9.2, 1.1, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(30,40,20,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(14, 2, 10, -1.2, 1.2); g.stroke();                              // gill
  });
  return { w: 300, h: 70, parts: [head] };
}

function nativeEelPose(f){
    const e = f.eel || { rot: 0 }, sc = 1 - f.z * 0.5, s = f.w * sc / f.rig.w;
    return { rot: e.rot * (f.face < 0 ? -1 : 1),
      world(ctx, alpha){
        const C = f.chain; if (!C) return;
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = alpha;
        // dorsal ridge first (a lighter fin along the top), then the body in tapering segments, belly lighter
        ctx.strokeStyle = 'rgba(200,210,150,0.45)'; ctx.lineWidth = 3 * s;
        ctx.beginPath(); for (let k = 0; k < C.length; k++){ const P = C[k]; k ? ctx.lineTo(P.x, P.y - (26 - k * 1.2) * s * 0.55) : ctx.moveTo(P.x, P.y - 12 * s); } ctx.stroke();
        for (let k = 1; k < C.length; k++){
          const P = C[k], Q = C[k - 1], u = k / C.length, wdt = Math.max(1.5, (30 - k * 1.7) * s);
          const g2 = ctx.createLinearGradient(0, Q.y - wdt / 2, 0, Q.y + wdt / 2); g2.addColorStop(0, '#4f6b3a'); g2.addColorStop(0.5, '#8a9a5a'); g2.addColorStop(1, '#d8cf9a');
          ctx.strokeStyle = g2; ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(Q.x, Q.y); ctx.lineTo(P.x, P.y); ctx.stroke();
          if (k % 2 === 0){ ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.arc((P.x + Q.x) / 2, (P.y + Q.y) / 2 - wdt * 0.15, wdt * 0.14, 0, 6.283); ctx.fill(); }   // mottling
        }
        ctx.restore();
      } };
  }
function drawNativeEel(f){const p=nativeEelPose(f),s=f.w*(1-f.z*.5)/f.rig.w;p.world(ctx,f.alpha);const h=f.rig.parts[0];ctx.save();ctx.globalAlpha=f.alpha;ctx.translate(f.x,f.y);ctx.scale(f.faceCur||.01,1);ctx.rotate(p.rot);ctx.drawImage(h.c,-h.px*s,-h.py*s,h.w*s,h.h*s);ctx.restore();}
