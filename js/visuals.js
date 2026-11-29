// Optional visual layers; no external libraries or network requests.
const visuals={ shadows:true, light:true, background:null };
let backgroundToken=0;
async function setBackground(path){
  const token=++backgroundToken;
  if(!path){visuals.background=null;return;}
  const img=await loadImage(path);
  if(token===backgroundToken)visuals.background=img;
}
function drawBackgroundImage(){
  const img=visuals.background;if(!img)return false;
  const scale=Math.max(W/img.width,H/img.height),w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);return true;
}
function drawShadows(){
  if(!visuals.shadows)return;
  ctx.save();ctx.fillStyle='#001421';
  for(const f of fish){if(f.dead||f.camouflage)continue;const scale=1-f.z*.5, floor=floorY(f.z), altitude=Math.max(0,floor-f.y);ctx.globalAlpha=.19*Math.exp(-altitude/Math.max(1,H*.45));ctx.beginPath();ctx.ellipse(f.x,floor,Math.max(1,f.w*scale*.36+altitude*.025),Math.max(2,f.h*scale*.045),0,0,Math.PI*2);ctx.fill();}ctx.restore();
}
let cachedGlow=null, glowW=0,glowH=0;
function drawLight(time){
  if(!visuals.light)return;
  ctx.save();ctx.globalCompositeOperation='screen';
  if(!cachedGlow||glowW!==W||glowH!==H){cachedGlow=ctx.createRadialGradient(W*.5,0,0,W*.5,0,Math.max(W,H)*.75);cachedGlow.addColorStop(0,'rgba(90,200,220,.13)');cachedGlow.addColorStop(1,'rgba(90,200,220,0)');glowW=W;glowH=H;}ctx.fillStyle=cachedGlow;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(180,240,245,.13)';for(let i=0;i<36;i++){const x=((i*.618+time*.004)%1)*W,y=((i*.371+Math.sin(time*.15+i)*.015+1)%1)*H;ctx.beginPath();ctx.arc(x,y,1+i%2*.4,0,Math.PI*2);ctx.fill();}ctx.restore();
}

// Cache the opaque background at the actual canvas size; rebuild only on changes.
const bgCache=document.createElement('canvas');let bgKey=null;
function drawCachedBackground(){const img=visuals.background;if(!bgKey||bgKey.w!==canvas.width||bgKey.h!==canvas.height||bgKey.img!==img||bgKey.dpr!==DPR){bgCache.width=canvas.width;bgCache.height=canvas.height;const g=bgCache.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#177d99');grad.addColorStop(.55,'#12536f');grad.addColorStop(1,'#092d46');g.fillStyle=grad;g.fillRect(0,0,W,H);if(img){const scale=Math.max(W/img.width,H/img.height),w=img.width*scale,h=img.height*scale;g.drawImage(img,(W-w)/2,(H-h)/2,w,h);}bgKey={w:canvas.width,h:canvas.height,img,dpr:DPR};}ctx.drawImage(bgCache,0,0,W,H);}
