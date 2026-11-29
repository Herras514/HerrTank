// Only catalog-created creatures participate. Time is simulation seconds.
const socialRules={attackChance:.03,territoryChance:.05,escapeChance:.9,duel:[.45,.35,.15,.05],cooldown:[60,180],respawn:[5,10],immunity:30};
const own=f=>f.ownCreature===true&&!f.resident;
const hostile=f=>own(f)&&(f.hostile===true||(f.hostile==null&&['shark','crocodile'].includes(f.type)));
const territorial=f=>own(f)&&f.territorial===true;
const available=f=>own(f)&&!f.dead&&!f.held&&!f.reentry&&!f.immunity&&!f.conflict&&!f.cooldown&&!f.escape&&!f.camouflage;
let socialClock=0; const encounters=new Map();
function needs(f){return f.needs||(f.needs={hunger:rand(.2,.65),energy:rand(.65,1),curiosity:Math.random(),bravery:Math.random(),sociability:Math.random(),fear:0});}
function defeat(f){f.dead=true;f.respawnIn=rand(...socialRules.respawn);f.conflict=null;f.ai=null;}
const escapeInk=[];
function emitEscapeInk(f,amount=1){
 if(escapeInk.length>=12)escapeInk.shift();
 escapeInk.push({x:f.x,y:f.y,z:f.z,t:0,r:Math.max(18,f.w*.24),p:Array.from({length:7*amount},()=>({x:rand(-1,1),y:rand(-1,1),r:rand(.5,1)}))});
}
function flee(f,g,kind='attack'){
 const dx=f.x-g.x||1,dy=f.y-g.y,d=Math.hypot(dx,dy)||1;
 if(kind==='attack'&&f.type==='octopus'){
  emitEscapeInk(f);let dir=Math.sign(dx);if(f.x<W*.15)dir=1;if(f.x>W*.85)dir=-1;
  f.escape={x:dir,y:0,t:3,jet:true,hideAfter:.65};return;
 }
 f.escape={x:dx/d,y:dy/d,t:3,jet:kind==='attack'&&f.type==='squid'};
 if(f.escape.jet)emitEscapeInk(f,2);
}
function tickEscapeInk(dt){for(let i=escapeInk.length-1;i>=0;i--){const c=escapeInk[i];c.t+=dt;if(c.t>=4)escapeInk.splice(i,1);}}
function drawEscapeInk(){ctx.save();for(const c of escapeInk){const r=c.r*(1+c.t*.65)*(1-c.z*.5),a=.48*Math.pow(1-c.t/4,1.5);for(const p of c.p){const x=c.x+p.x*r,y=c.y+p.y*r-c.t*3,rr=r*p.r;const g=ctx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(12,16,28,${a})`);g.addColorStop(1,'rgba(12,16,28,0)');ctx.fillStyle=g;ctx.fillRect(x-rr,y-rr,rr*2,rr*2);}}ctx.restore();}
function camouflageAlpha(f){const c=f.camouflage;return !c?1:c.t<.35?1-c.t/.35:c.t<.8?0:Math.min(1,(c.t-.8)/.55);}
function tickCamouflage(f,dt){const c=f.camouflage;c.t+=dt;if(c.t>=.45&&!c.moved){c.moved=true;const old=f.x;const margin=Math.min(W*.25,f.w*.5);const left=rand(margin,Math.max(margin,W*.35)),right=rand(Math.min(W-margin,W*.65),W-margin);f.x=old>W*.5?left:right;f.y=floorY(f.z)-f.h*(1-f.z*.5)*.12;f.vx=f.vy=0;f.arms=null;f.oct=null;f.ai=null;}if(c.t>=1.35)f.camouflage=null;}

function resolveConflict(a,b,kind){a.conflict=b.conflict=null;a.cooldown=rand(...socialRules.cooldown);b.cooldown=rand(...socialRules.cooldown);if(kind==='territory'){Math.random()<.5?flee(a,b,'territory'):flee(b,a,'territory');return;}if(!hostile(b)){if(Math.random()<socialRules.escapeChance)flee(b,a);else defeat(b);return;}const r=Math.random(),p=socialRules.duel;if(r<p[0]){flee(a,b);flee(b,a);}else if(r<p[0]+p[1]){Math.random()<.5?flee(a,b):flee(b,a);}else if(r<p[0]+p[1]+p[2]){Math.random()<.5?defeat(a):defeat(b);}else{defeat(a);defeat(b);}}
function socialTick(dt){
 tickEscapeInk(dt);
 for(const f of fish){if(!own(f))continue;f.cooldown=Math.max(0,(f.cooldown||0)-dt);f.immunity=Math.max(0,(f.immunity||0)-dt);
 if(f.dead){if(f.respawnIn==null)continue;f.respawnIn-=dt;if(f.respawnIn<=0){f.dead=false;f.respawnIn=null;f.x=rand(W*.2,W*.8);f.y=-f.h;f.reentry=true;f.vx=f.vy=0;f.born=performance.now();f.immunity=socialRules.immunity;f.escape=null;f.oct=null;f.ai=null;f.needs=null;}continue;}
 if(f.reentry){f.y+=Math.max(90,H*.22)*dt;f.t+=dt;f.phase+=dt*2;if(f.y>=H*.23){f.reentry=false;f.y=H*.23;}continue;}
 if(f.camouflage){tickCamouflage(f,dt);continue;}
 const n=needs(f);n.hunger=clamp(n.hunger+dt*.002,0,1);n.energy=clamp(n.energy+dt*(f.mode==='rest'?.025:-.003),0,1);n.fear=Math.max(0,n.fear-dt*.15);
 if(f.escape){const e=f.escape;e.t-=dt;if(e.hideAfter!=null&&(e.hideAfter-=dt)<=0){f.camouflage={t:0,moved:false};f.escape=null;f.vx=f.vy=0;continue;}if(e.t<=0)f.escape=null;}
 if(f.conflict){const c=f.conflict,g=c.other;if(!fish.includes(g)||g.dead||g.held||f.held||!own(g)){f.conflict=null;f.cooldown=20;continue;}if(c.leader){c.t-=dt;if(c.t<=0)resolveConflict(f,g,c.kind);}}
 }
 socialClock-=dt;if(socialClock>0)return;socialClock=.5;
 const candidates=fish.filter(available),seen=new Set();
 for(const a of candidates){if(!available(a)||(!hostile(a)&&!territorial(a)))continue;for(const b of candidates){if(a===b||!available(b)||Math.abs(a.z-b.z)>.35)continue;const kind=hostile(a)?'attack':territorial(a)&&territorial(b)&&a.type===b.type?'territory':null;if(!kind)continue;const distance=Math.hypot(a.x-b.x,a.y-b.y);if(distance>Math.max(35,(a.w+b.w)*.32))continue;if(kind==='attack'&&!hostile(b)&&a.ai?.target!==b)continue;const key=[a.ownSerial,b.ownSerial].sort((x,y)=>x-y).join(':');seen.add(key);if(encounters.has(key))continue;encounters.set(key,true);if(Math.random()<(kind==='attack'?socialRules.attackChance:socialRules.territoryChance)){a.conflict={other:b,kind,t:rand(1.5,3),leader:true};b.conflict={other:a,kind,t:0,leader:false};break;}}}
 for(const key of encounters.keys())if(!seen.has(key))encounters.delete(key);
}
function socialMotion(f,dt){if(!own(f)||f.held)return false;if(f.dead||f.reentry||f.camouflage)return true;const c=f.conflict,e=f.escape;if(!c&&!e)return false;let dx,dy;if(c){const g=c.other;dx=g.x-f.x;dy=g.y-f.y;const d=Math.hypot(dx,dy)||1;const push=d<(f.w+g.w)*.19?-1:1;dx=dx/d*push;dy=dy/d*push;}else{dx=e.x;dy=e.y;}const speed=c?65:e.jet?310:125;f.vx+=(dx*speed-f.vx)*Math.min(1,dt*5);f.vy+=(dy*speed-f.vy)*Math.min(1,dt*5);f.x=clamp(f.x+f.vx*dt,0,W);f.y=clamp(f.y+f.vy*dt,H*.1,floorY(f.z)-f.h*.12);f.t+=dt;f.phase+=dt*6;f.mode='dart';if(e?.jet){const o=f.oct||(f.oct={rot:0,squeeze:0,hue:0});o.state='jet';o.squeeze=.3+.12*Math.sin(f.t*12);const want=Math.atan2(f.vy,f.vx)+Math.PI/2;o.rot+=Math.atan2(Math.sin(want-o.rot),Math.cos(want-o.rot))*Math.min(1,dt*8);f.face=f.faceCur=1;return true;}if(f.anim==='eel'&&f.rig){updateEelBody(f,dt,f.w*(1-f.z*.5)/f.rig.w,1.4);}if(Math.abs(f.vx)>5)f.face=Math.sign(f.vx);turnTick(f,dt);return true;}
