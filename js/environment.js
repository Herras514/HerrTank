let last=performance.now(),time=0;
const bubbles=Array.from({length:32},()=>({x:Math.random(),y:Math.random(),r:rand(2,7),v:rand(.02,.07)}));
function frame(now){const dt=Math.min(.04,(now-last)/1000);
last=now;
if(!paused) time+=dt;
drawCachedBackground();
drawBaseScenery(time);
drawAlgae('back',time);
drawProps('back',time);
if(!paused)updateSchool(dt,time);
drawSchool();
if(!paused) updateLife(dt);
drawLifeBack(time);
for(const b of (showBubbles?bubbles:[])){if(!paused) b.y-=b.v*dt;
if(b.y<0)b.y=1;
ctx.strokeStyle='rgba(210,250,255,.35)';
ctx.lineWidth=1;
ctx.beginPath();
ctx.arc(b.x*W+Math.sin(time+b.y*8)*8,b.y*H,b.r,0,7);
ctx.stroke();
}if(!paused && dt>0){
  updateFood(dt);
  prepareSpeciesAI(dt);
  socialTick(dt);
  tickGlassTap(dt);
  prepareHabitat(dt);
  const sharks=ecosystem.predators?fish.filter(f=>hostile(f)&&!f.dead&&!f.reentry):[];
  for(const f of fish){
    if(f.dead||f.reentry)continue;
    if(own(f))avoidPredators(f,dt,sharks);
    // Small physics steps preserve stability at higher configured speeds.
    const elapsed=dt*f.speed*globalSpeed;
    const steps=Math.max(1,Math.ceil(elapsed/.025));
    for(let i=0;i<steps;i++) updateFish(f,elapsed/steps);
  }
}
drawShadows();
drawFood();
for(const f of [...fish].sort((a,b)=>b.z-a.z))if(!f.dead)drawFish(f);
drawEscapeInk();
drawResidents();
drawLifeEvents(time);
drawLight(time);
drawLifeFront();
drawProps('front',time);
drawAlgae('front',time);
drawRays(time);
drawGlassTap();
if(life.residents.snail) ReefSnail.draw();
if(bubbles.length>64)bubbles.splice(32,bubbles.length-64);
updateHover();
requestAnimationFrame(frame);
}requestAnimationFrame(frame);
