// Only catalog-created creatures participate. Time is simulation seconds.
const socialRules={attackChance:.03,territoryChance:.05,escapeChance:.9,duel:[.45,.35,.15,.05],cooldown:[60,180],respawn:[5,10],immunity:30};
const own=f=>f.ownCreature===true&&!f.resident;
const hostile=f=>own(f)&&(f.hostile===true||(f.hostile==null&&['shark','crocodile'].includes(f.type)));
const territorial=f=>own(f)&&f.territorial===true;
const available=f=>own(f)&&!f.dead&&!f.held&&!f.reentry&&!f.immunity&&!f.conflict&&!f.cooldown;
let socialClock=0; const encounters=new Map();
function needs(f){return f.needs||(f.needs={hunger:rand(.2,.65),energy:rand(.65,1),curiosity:Math.random(),bravery:Math.random(),sociability:Math.random(),fear:0});}
function defeat(f){f.dead=true;f.respawnIn=rand(...socialRules.respawn);f.conflict=null;f.ai=null;}
function flee(f,g){const dx=f.x-g.x||1,dy=f.y-g.y,d=Math.hypot(dx,dy)||1;f.escape={x:dx/d,y:dy/d,t:3};}
function resolveConflict(a,b,kind){a.conflict=b.conflict=null;a.cooldown=rand(...socialRules.cooldown);b.cooldown=rand(...socialRules.cooldown);if(kind==='territory'){Math.random()<.5?flee(a,b):flee(b,a);return;}if(!hostile(b)){if(Math.random()<socialRules.escapeChance)flee(b,a);else defeat(b);return;}const r=Math.random(),p=socialRules.duel;if(r<p[0]){flee(a,b);flee(b,a);}else if(r<p[0]+p[1]){Math.random()<.5?flee(a,b):flee(b,a);}else if(r<p[0]+p[1]+p[2]){Math.random()<.5?defeat(a):defeat(b);}else{defeat(a);defeat(b);}}
function socialTick(dt){
 for(const f of fish){if(!own(f))continue;f.cooldown=Math.max(0,(f.cooldown||0)-dt);f.immunity=Math.max(0,(f.immunity||0)-dt);
 if(f.dead){if(f.respawnIn==null)continue;f.respawnIn-=dt;if(f.respawnIn<=0){f.dead=false;f.respawnIn=null;f.x=rand(W*.2,W*.8);f.y=-f.h;f.reentry=true;f.vx=f.vy=0;f.born=performance.now();f.immunity=socialRules.immunity;f.escape=null;f.oct=null;f.ai=null;f.needs=null;}continue;}
 if(f.reentry){f.y+=Math.max(90,H*.22)*dt;f.t+=dt;f.phase+=dt*2;if(f.y>=H*.23){f.reentry=false;f.y=H*.23;}continue;}
 const n=needs(f);n.hunger=clamp(n.hunger+dt*.002,0,1);n.energy=clamp(n.energy+dt*(f.mode==='rest'?.025:-.003),0,1);n.fear=Math.max(0,n.fear-dt*.15);
 if(f.escape){f.escape.t-=dt;if(f.escape.t<=0)f.escape=null;}
 if(f.conflict){const c=f.conflict,g=c.other;if(!fish.includes(g)||g.dead||g.held||f.held||!own(g)){f.conflict=null;f.cooldown=20;continue;}if(c.leader){c.t-=dt;if(c.t<=0)resolveConflict(f,g,c.kind);}}
 }
 socialClock-=dt;if(socialClock>0)return;socialClock=.5;
 const candidates=fish.filter(available),seen=new Set();
 for(const a of candidates){if(!available(a)||(!hostile(a)&&!territorial(a)))continue;for(const b of candidates){if(a===b||!available(b)||Math.abs(a.z-b.z)>.35)continue;const kind=hostile(a)?'attack':territorial(a)&&territorial(b)&&a.type===b.type?'territory':null;if(!kind)continue;const distance=Math.hypot(a.x-b.x,a.y-b.y);if(distance>Math.max(35,(a.w+b.w)*.32))continue;if(kind==='attack'&&!hostile(b)&&a.ai?.target!==b)continue;const key=[a.ownSerial,b.ownSerial].sort((x,y)=>x-y).join(':');seen.add(key);if(encounters.has(key))continue;encounters.set(key,true);if(Math.random()<(kind==='attack'?socialRules.attackChance:socialRules.territoryChance)){a.conflict={other:b,kind,t:rand(1.5,3),leader:true};b.conflict={other:a,kind,t:0,leader:false};break;}}}
 for(const key of encounters.keys())if(!seen.has(key))encounters.delete(key);
}
function socialMotion(f,dt){if(!own(f)||f.held)return false;if(f.dead||f.reentry)return true;const c=f.conflict,e=f.escape;if(!c&&!e)return false;let dx,dy;if(c){const g=c.other;dx=g.x-f.x;dy=g.y-f.y;const d=Math.hypot(dx,dy)||1;const push=d<(f.w+g.w)*.19?-1:1;dx=dx/d*push;dy=dy/d*push;}else{dx=e.x;dy=e.y;}const speed=c?65:125;f.vx+=(dx*speed-f.vx)*Math.min(1,dt*5);f.vy+=(dy*speed-f.vy)*Math.min(1,dt*5);f.x=clamp(f.x+f.vx*dt,0,W);f.y=clamp(f.y+f.vy*dt,H*.1,floorY(f.z)-f.h*.12);f.t+=dt;f.phase+=dt*6;f.mode='dart';if(Math.abs(f.vx)>5)f.face=Math.sign(f.vx);turnTick(f,dt);return true;}
