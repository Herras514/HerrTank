// Decision layer: low-frequency goals, continuous steering. No destructive predation.
const speciesAI={enabled:true,prey:[],predators:[],clock:0};
function prepareSpeciesAI(dt){
 if(!speciesAI.enabled)return;
 speciesAI.clock-=dt;
 if(speciesAI.clock<=0){speciesAI.clock=.25;speciesAI.prey=fish.filter(f=>own(f)&&!f.dead&&!f.held&&!f.reentry);speciesAI.predators=fish.filter(f=>hostile(f)&&!f.dead&&!f.held&&!f.reentry);}
}
function speciesGoal(f,dt){
 if(!speciesAI.enabled)return null;
 const a=f.ai||(f.ai={timer:0,state:'explore',personality:Math.random(),x:f.x,y:f.y});
 a.timer-=dt;
 if(a.timer<=0){
  a.timer=rand(2,5);a.target=null;a.state='explore';a.x=rand(W*.15,W*.85);a.y=rand(H*.2,H*.65);
  switch(f.type){
   case 'shark':case 'crocodile':{
    const croc=f.type==='crocodile';a.state=croc?'ambush':'patrol';a.y=H*(croc?.15:.42);a.x=croc?f.x:a.x;
    if(hostile(f)&&ecosystem.predators&&Math.random()<(croc?.35:.65)){let best=(W*.45)**2;for(const p of speciesAI.prey){if(p===f||p.held||p.dead||p.reentry||Math.abs(p.z-f.z)>.45)continue;const d=(p.x-f.x)**2+(p.y-f.y)**2;if(d<best){best=d;a.target=p;}}if(a.target){a.state='chase';a.timer=rand(2,4);}}
    break;}
   case 'turtle':a.state=Math.random()<.35?'surface':'graze';a.y=a.state==='surface'?H*.12:floorY(f.z)-f.h*.65;a.timer=rand(5,10);break;
   case 'penguin':a.state=Math.random()<.45?'surface':'dive';a.y=H*(a.state==='surface'?.12:.66);a.timer=rand(3,6);break;
   case 'ray':a.state='glide';a.y=floorY(f.z)-f.h*.65-H*.06;break;
   case 'fish':case 'free':a.state=a.personality<.33?'shy':a.personality<.66?'curious':'social';if(a.state==='social'&&speciesAI.prey.length>1){const p=speciesAI.prey[Math.floor(Math.random()*speciesAI.prey.length)];if(p!==f)a.target=p;}break;
   default:return null;
  }
 }
 if(a.target&&(a.target.dead||a.target.held||!fish.includes(a.target)))a.target=null;
 if(!ecosystem.predators&&a.state==='chase'){a.target=null;a.timer=0;return null;}
 let x=a.target?a.target.x:a.x,y=a.target?a.target.y:a.y;
 if(a.state==='chase'&&a.target&&Math.hypot(x-f.x,y-f.y)<Math.max(35,f.w*.35)&&a.timer<.5){a.target=null;a.timer=rand(3,6);a.state='patrol';a.x=clamp(f.x+f.face*W*.25,W*.1,W*.9);a.y=H*.4;x=a.x;y=a.y;}
 if(own(f)){const n=needs(f);if(n.energy<.2&&a.state!=='chase')return {ax:0,ay:0,boost:.2,mode:'rest'};}
 const env=environmentGoal(f,dt); if(env && a.state!=='chase') return env;
 const dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy)||1;
 const strength=a.state==='chase'?145:a.state==='ambush'?55:65;
 return {ax:dx/d*strength,ay:dy/d*strength,boost:a.state==='chase'?1.65:a.state==='dive'?1.35:a.state==='ambush'?.18:a.state==='shy'?.8:1,mode:a.state==='chase'?'dart':a.state==='ambush'?'rest':a.state==='glide'?'glide':'cruise'};
}
