// Local ecosystem interactions. No network or server dependencies.
const flakes = [];
let autoFeedElapsed = 0;
let grabbed = null;

function feed() {
  for (let i = 0; i < 18 && flakes.length < 100; i++) {
    flakes.push({x: rand(W*.15,W*.85), y: rand(10,H*.15), speed: rand(12,30), phase: rand(0,6.28), age: 0});
  }
}
function nearestFlake(f, radius) {
  let nearest = null, best = radius * radius;
  for (const flake of flakes) {
    const d = (flake.x-f.x)**2 + (flake.y-f.y)**2;
    if (d < best) { best = d; nearest = flake; }
  }
  return nearest;
}
function tryEat(f, flake) {
  const mouthX = f.x + f.face * f.w * (1-f.z*.5)*.35;
  if (Math.hypot(flake.x-mouthX,flake.y-f.y) > Math.max(15,f.w*.2)) return false;
  const index = flakes.indexOf(flake);
  if (index < 0) return false;
  flakes.splice(index,1); f.fed=3; if(own(f))needs(f).hunger=Math.max(0,needs(f).hunger-.35); return true;
}
function updateFood(dt) {
  if (document.getElementById('autoFeed').checked) {
    autoFeedElapsed += dt;
    if (autoFeedElapsed >= 45) { feed(); autoFeedElapsed=0; }
  } else autoFeedElapsed=0;
  for (let i=flakes.length-1;i>=0;i--) {
    const f=flakes[i]; f.age+=dt; f.y+=f.speed*dt; f.x+=Math.sin(f.age*2+f.phase)*8*dt;
    if (f.y>H*.91 || f.age>40) flakes.splice(i,1);
  }
}
function drawFood() {
  ctx.save();ctx.fillStyle='#e5b77a';
  for(const f of flakes){ctx.beginPath();ctx.arc(f.x,f.y,3,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}
function hitCreature(x,y) {
  let best=null;for(const f of fish){if(f.dead||f.reentry||f.camouflage)continue;const s=1-f.z*.5;if(((x-f.x)/(f.w*s*.5))**2+((y-f.y)/(f.h*s*.5))**2<=1&&(!best||f.z<best.z))best=f;}return best;
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0 || !document.getElementById('dragEnabled').checked || paused)return;
  const f=hitCreature(e.clientX,e.clientY);if(!f)return;
  grabbed={f,id:e.pointerId,dx:f.x-e.clientX,dy:f.y-e.clientY};f.held=true;f.thrown=0;f.vx=f.vy=0;
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
});
canvas.addEventListener('pointermove',e=>{
  if(!grabbed || grabbed.id!==e.pointerId)return;
  const f=grabbed.f;f.x=clamp(e.clientX+grabbed.dx,0,W);f.y=clamp(e.clientY+grabbed.dy,0,H*.9);
});
function releaseCreature(e){
  if(!grabbed || grabbed.id!==e.pointerId)return;
  const f=grabbed.f;f.held=false;if(f.oct && f.oct.state==='held'){f.oct.state='jet';f.oct.T=0;}f.thrown=.3;f.vx=f.vy=0;grabbed=null;canvas.style.cursor='';
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,releaseCreature);
document.getElementById('feed').onclick=()=>{feed();document.getElementById('settings').close();};
document.getElementById('clearFood').onclick=()=>{flakes.length=0;};
