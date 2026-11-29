const glassTap={t:0,x:0,y:0,last:-Infinity};
function tapGlass(x=W*.5,y=H*.45){
 if(paused||performance.now()-glassTap.last<1200)return;
 if(life.residents.snail)ReefSnail.scare();
 glassTap.last=performance.now();glassTap.t=1.1;glassTap.x=x;glassTap.y=y;
 for(const f of fish){if(!own(f)||f.dead||f.reentry||f.held||f.camouflage)continue;
  if(f.conflict){const other=f.conflict.other;if(other?.conflict?.other===f)other.conflict=null;f.conflict=null;}
  f.cooldown=Math.max(f.cooldown||0,5);needs(f).fear=1;f.ai=null;f.thrown=0;
  flee(f,{x,y});if(f.escape){f.escape.t=rand(2.2,3.5);if(f.type==='crab'){f.escape.y=0;f.escape.x=Math.sign(f.x-x)||1;}}
 }
 for(const f of residents){if(f.leaving)continue;const dir=Math.sign(f.x-x)||1;f.dir=dir;f.face=dir;f.vx=dir*85;f.vy=0;f.tapPanic=1.5;}
 for(const b of [...leaders,...school]){const dx=b.x-x/Math.max(1,W),dy=b.y-y/Math.max(1,H),d=Math.hypot(dx,dy)||1;b.vx=dx/d*.35;b.vy=dy/d*.35;b.panic=1;}
}
function tickGlassTap(dt){glassTap.t=Math.max(0,glassTap.t-dt);}
function drawGlassTap(){if(!glassTap.t)return;const p=1-glassTap.t/1.1;ctx.save();ctx.strokeStyle=`rgba(230,250,255,${.42*(1-p)})`;ctx.lineWidth=2;for(let i=0;i<3;i++){const r=12+p*Math.max(W,H)*.45-i*24;if(r>0){ctx.beginPath();ctx.arc(glassTap.x,glassTap.y,r,0,Math.PI*2);ctx.stroke();}}ctx.restore();}
canvas.addEventListener('dblclick',e=>{if(document.getElementById('glassTapEnabled').checked){e.preventDefault();tapGlass(e.clientX,e.clientY);}});
document.getElementById('testGlassTap').onclick=()=>{document.getElementById('settings').close();tapGlass();};
