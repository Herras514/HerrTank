// Three free-form schools, each following a wandering leader.
const ecosystem = { schools: true, predators: true };
const leaders = Array.from({length:3},(_,i)=>({x:.25+i*.25,y:.3+i*.12,vx:0,vy:0,phase:i*2.1}));
const school = leaders.flatMap((l,group)=>Array.from({length:14},(_,i)=>({group,x:l.x+rand(-.07,.07),y:l.y+rand(-.06,.06),vx:0,vy:0,phase:rand(0,6.28),radius:rand(.025,.095),panic:0,size:rand(.7,1.25)})));
const schoolGroups=leaders.map((_,i)=>school.filter(b=>b.group===i));
function updateSchool(dt,time){
  if(!ecosystem.schools)return;
  const predators=ecosystem.predators?fish.filter(f=>['shark','crocodile'].includes(f.type)):[];
  const aspect=W/Math.max(H,1);
  function flee(b){let ax=0,ay=0,alarm=false;for(const s of predators){const dx=(b.x-s.x/W)*aspect,dy=b.y-s.y/H,d=Math.hypot(dx,dy);if(d<.23&&d>.001){const force=(1-d/.23)*2.8;ax+=dx/d*force/aspect;ay+=dy/d*force;alarm=true;}}return {ax,ay,alarm};}
  function move(b,ax,ay,max){b.vx=(b.vx+ax*dt)*Math.exp(-dt*1.8);b.vy=(b.vy+ay*dt)*Math.exp(-dt*1.8);const speed=Math.hypot(b.vx*aspect,b.vy);if(speed>max){b.vx*=max/speed;b.vy*=max/speed;}b.x=clamp(b.x+b.vx*dt,.025,.975);b.y=clamp(b.y+b.vy*dt,.07,.82);}
  for(const l of leaders){const t=time*.13+l.phase, f=flee(l);move(l,(.5+.34*Math.sin(t)-l.x)*.65+f.ax,(.43+.25*Math.sin(t*.79+l.phase)-l.y)*.65+f.ay,f.alarm?.48:.15);}
  for(const b of school){const l=leaders[b.group],f=flee(b);b.panic=f.alarm?1:Math.max(0,b.panic-dt*.55);const angle=b.phase+time*(.3+.15*Math.sin(b.phase));const spread=b.radius*(1+b.panic*1.5);const tx=l.x+Math.cos(angle)*spread/aspect,ty=l.y+Math.sin(angle)*spread*.75;let ax=(tx-b.x)*2*(1-b.panic*.85)+l.vx*.8+f.ax,ay=(ty-b.y)*2*(1-b.panic*.85)+l.vy*.8+f.ay;
    for(const other of schoolGroups[b.group]){if(other===b)continue;const dx=(b.x-other.x)*aspect,dy=b.y-other.y,d=Math.hypot(dx,dy);if(d>0.0001&&d<.024){const force=(.024-d)*14;ax+=dx/d*force/aspect;ay+=dy/d*force;}}
    move(b,ax,ay,.19+b.panic*.5);
  }
}
function drawSchool(){
  if(!ecosystem.schools)return;
  ctx.save();ctx.fillStyle='rgba(165,220,225,.20)';
  for(const b of school){ctx.save();ctx.translate(b.x*W,b.y*H);ctx.rotate(Math.atan2(b.vy*H,b.vx*W));ctx.scale(b.size,b.size);if(artDraw(art.school,0,0,8,1,.55)){ctx.restore();continue;}if(art.school.mode!=='backup'){const s=.65,wag=Math.sin(b.phase+time*6)*3*s;ctx.fillStyle='rgba(12,48,72,0.42)';ctx.beginPath();ctx.ellipse(0,0,12*s,4.5*s,0,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(-10*s,0);ctx.lineTo(-18*s,-6*s+wag);ctx.lineTo(-18*s,6*s+wag);ctx.fill();ctx.restore();continue;}ctx.beginPath();ctx.ellipse(0,0,7,2.5,0,0,Math.PI*2);ctx.moveTo(-5,0);ctx.lineTo(-10,-3+Math.sin(b.phase+time*8)*1.5);ctx.lineTo(-10,3);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();
}
function avoidPredators(f,dt,sharks){
  if(!ecosystem.predators||f.type!=='fish'||f.held)return;
  for(const s of sharks){const dx=f.x-s.x,dy=f.y-s.y,d=Math.hypot(dx,dy),r=Math.max(100,s.w*.8);if(d<r&&d>1&&Math.abs(f.z-s.z)<.4){const force=(1-d/r)*180;f.vx+=dx/d*force*dt;f.vy+=dy/d*force*dt;}}
}
