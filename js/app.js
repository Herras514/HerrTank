const $ = id => document.getElementById(id);
const types = {whale:'Ballena',fish:'Pez',shark:'Tiburón',crab:'Cangrejo',jelly:'Medusa',seahorse:'Caballito de mar',turtle:'Tortuga',penguin:'Pingüino',octopus:'Pulpo',squid:'Calamar',ray:'Raya',crocodile:'Cocodrilo',free:'Dibujo libre'};

let paused=false, globalSpeed=1, showBubbles=true, showNames=true;
let catalog=window.CREATURES.map(x=>({...x})), generation=0;
const imageCache=new Map();
function resize(){
  W=innerWidth; H=innerHeight; DPR=Math.min(devicePixelRatio||1,2);
  canvas.width=W*DPR; canvas.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0);
  for(const f of fish){f.x=clamp(f.x,0,W); f.y=clamp(f.y,0,H*.8);}
}
addEventListener('resize',resize); resize();
let ownSerial=0;
function addCreature(img, item){
  const type=item.type, motion=aliases[type]||type;
  const size=clamp(Number(item.size)||150,25,600), ratio=img.height/img.width;
  const w=Math.min(size,W*.65,H*.65/ratio), h=w*ratio;
  const vx=rand(35,70)*(Math.random()<.5?-1:1), dir=Math.sign(vx);
  const f={...item,ownCreature:true,ownSerial:++ownSerial,img,variants:[img,img,img,img],w,h,x:rand(W*.2,W*.8),y:rand(H*.2,H*.65),z:rand(.05,.55),vz:0,vx,vy:0,wander:0,t:rand(0,100),seed:rand(0,10),cruise:type==='whale'?rand(27,38):motion==='turtle'?rand(20,30):motion==='ray'?rand(26,38):rand(45,85),phase:rand(0,6),face:dir,faceCur:dir,headLeft:false,mode:'cruise',modeT:rand(2,6),kick:0,beat:1,tailAmp:1,born:performance.now(),life:Infinity,speed:clamp(Number(item.speed)||1,.1,3),anim:motion==='fish'?null:motion,noProc:true,thrown:0};
  if(f.anim) f.rig={w:img.width,h:img.height};
  if(motion==='crab'||type==='octopus') f.y=floorY(f.z)-h*(1-f.z*.5)*.12;
  fish.push(f); return f;
}
function loadImage(path){
  if(!imageCache.has(path)) imageCache.set(path,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('No se encontró '+path));img.src=path;}));
  return imageCache.get(path);
}
function normalize(img,left,white){
  const vector = /\.svg(?:[?#]|$)|^data:image\/svg/i.test(img.src || '');
  if(!left&&!white&&!vector)return img;
  const c=document.createElement('canvas'), s=vector?768/Math.max(img.width,img.height):Math.min(1,768/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));
  const g=c.getContext('2d');if(left){g.translate(c.width,0);g.scale(-1,1);}g.drawImage(img,0,0,c.width,c.height);
  if(white){const d=g.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const m=Math.min(d.data[i],d.data[i+1],d.data[i+2]);if(m>235)d.data[i+3]*=(255-m)/20;}g.putImageData(d,0,0);}return c;
}
async function reload(){
  const token=++generation; fish.length=0; const errors=[];
  for(const item of catalog.filter(x=>x.enabled!==false)){
    try{const img=await loadImage(item.image);if(token!==generation)return;addCreature(normalize(img,item.headLeft,false),item);}catch(e){errors.push(e.message);}
  }
  if(token===generation){renderCatalog();$('status').textContent=errors.join(' · ')||`${fish.length} criaturas activas`;}
}
function renderCatalog(){
  $('list').replaceChildren();
  for(const item of catalog){const row=document.createElement('div');row.className='d-flex align-items-center border-bottom py-2';const label=document.createElement('span');label.className='mr-auto';label.textContent=`${item.name} · ${types[item.type]||item.type} · ${item.size}px`;const toggle=document.createElement('button');toggle.className='btn btn-sm btn-outline-secondary mr-2';toggle.textContent=item.enabled===false?'Activar':'Ocultar';toggle.onclick=()=>{item.enabled=item.enabled===false;reload();};const remove=document.createElement('button');remove.className='btn btn-sm btn-outline-danger';remove.textContent='×';remove.onclick=()=>{catalog=catalog.filter(x=>x!==item);reload();};const edit=document.createElement('button');edit.className='btn btn-sm btn-outline-primary mr-2';edit.textContent='Editar';edit.onclick=()=>openCreatureEditor(item);row.append(label,edit,toggle,remove);$('list').append(row);}
}
let pointer=null, hovered=null, hoverSince=0;
canvas.addEventListener('pointermove',e=>pointer={x:e.clientX,y:e.clientY});canvas.addEventListener('pointerleave',()=>{pointer=null;});
function updateHover(){
  const hit=showNames&&pointer&&!$('settings').open?hitCreature(pointer.x,pointer.y):null;
  if(hit!==hovered){hovered=hit;hoverSince=performance.now();}
  const tip=$('tip');tip.hidden=!hit||performance.now()-hoverSince<700;
  if(!tip.hidden){const label=hit.name+(hit.description?' — '+hit.description:'');if(tip.textContent!==label)tip.textContent=label;tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,Math.max(8,hit.x-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,hit.y-hit.h*.5-32)+'px';}
}
for(const [key,label] of Object.entries(types)) $('type').add(new Option(label,key));
$('gear').onclick=()=>$('settings').showModal();$('close').onclick=()=>$('settings').close();
$('settings').addEventListener('click',e=>{if(e.target===$('settings')){const r=$('settings').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('settings').close();}});
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Reanudar':'Pausar';};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();$('settings').close();}catch(e){$('status').textContent=e.message;}};
$('speed').oninput=e=>globalSpeed=Number(e.target.value);$('names').onchange=e=>showNames=e.target.checked;$('bubbles').onchange=e=>showBubbles=e.target.checked;
$('reset').onclick=()=>{catalog=window.CREATURES.map(x=>({...x}));reload();};$('clear').onclick=()=>{catalog=[];reload();};
$('add').onsubmit=async e=>{e.preventDefault();try{const file=$('file').files[0];let path=$('path').value.trim();if(file){const reader=new FileReader();path=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}if(!path)throw new Error('Selecciona una imagen o escribe su ruta.');const img=await loadImage(path);if($('white').checked){path=normalize(img,false,true).toDataURL('image/png');}catalog.push({id:Date.now().toString(),name:$('name').value,type:$('type').value,image:path,size:Number($('size').value),speed:1,headLeft:$('left').checked,enabled:true,hostile:$('addHostile').checked,territorial:$('addTerritorial').checked});await reload();e.target.reset();}catch(err){$('status').textContent=err.message;}};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify(catalog,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(profile.catalogs.find(c=>c.id===activeCatalog)?.file.split('/').pop()||'creatures.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('import').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data)||!data.every(x=>x&&typeof x.name==='string'&&types[x.type]&&typeof x.image==='string'))throw new Error('Catálogo inválido');catalog=data;await reload();}catch(err){$('status').textContent=err.message;}e.target.value='';};

let editingCreature=null;
function openCreatureEditor(item){
  editingCreature=item;
  $('editName').value=item.name;
  $('editDescription').value=item.description||'';
  $('editSize').value=item.size;
  $('editSpeed').value=item.speed||1; $('editHostile').checked=item.hostile??['shark','crocodile'].includes(item.type); $('editTerritorial').checked=item.territorial===true;
  $('editor').hidden=false;
  $('editor').scrollIntoView({block:'nearest'});
}
$('editCancel').onclick=()=>{$('editor').hidden=true;editingCreature=null;};
$('editor').onsubmit=async e=>{
  e.preventDefault();if(!editingCreature)return;
  Object.assign(editingCreature,{name:$('editName').value,description:$('editDescription').value,size:Number($('editSize').value),speed:Number($('editSpeed').value),hostile:$('editHostile').checked,territorial:$('editTerritorial').checked});
  $('editor').hidden=true;editingCreature=null;await reload();
};
