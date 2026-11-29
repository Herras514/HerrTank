// JSON profiles; classic script fallback keeps file:// startup portable.
let profile = structuredClone(window.DEFAULT_SETTINGS);
let maps = structuredClone(window.DEFAULT_MAPS);
let catalogs = {default: structuredClone(window.CREATURES)};
let activeCatalog = 'default';
const storageKey = 'aquarium-v41-profile';
const optionIds = Object.keys(profile.options);
function report(message){ $('status').textContent=message; }
function downloadJSON(name,data){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function rememberCatalog(){ catalogs[activeCatalog]=structuredClone(catalog); }
function snapshot(){
  rememberCatalog();
  for(const id of optionIds) profile.options[id]=id==='speed'?Number($(id).value):$(id).checked;
  return {profile,maps,catalogs};
}
function validCatalog(data){return Array.isArray(data)&&data.every(x=>x&&typeof x.name==='string'&&Object.hasOwn(types,x.type)&&typeof x.image==='string');}
function validate(bundle){
  if(!bundle.profile||!Array.isArray(bundle.profile.catalogs)||!Array.isArray(bundle.maps)||!bundle.maps.length||!bundle.maps.every(m=>typeof m.id==='string'&&typeof m.name==='string'&&(m.image===null||typeof m.image==='string')))throw Error('Configuración o mapas inválidos');
  if(!bundle.maps.some(m=>m.id===bundle.profile.map)||!bundle.profile.catalogs.some(c=>c.id===bundle.profile.catalog)||!bundle.profile.catalogs.every(c=>validCatalog(bundle.catalogs[c.id])))throw Error('Mapa o catálogo no encontrado');
  return bundle;
}
async function applyProfile(bundle){
  validate(bundle); profile=bundle.profile; maps=bundle.maps; catalogs=bundle.catalogs; activeCatalog=profile.catalog;
  $('mapSelect').replaceChildren(...maps.map(m=>new Option(m.name,m.id)));
  $('catalogSelect').replaceChildren(...profile.catalogs.map(c=>new Option(c.name,c.id)));
  $('mapSelect').value=profile.map; $('catalogSelect').value=activeCatalog;
  for(const id of optionIds){const el=$(id), value=profile.options?.[id]??window.DEFAULT_SETTINGS.options[id];if(id==='speed'){el.value=value;el.dispatchEvent(new Event('input'));}else{el.checked=Boolean(value);el.dispatchEvent(new Event('change'));}}
  catalog=structuredClone(catalogs[activeCatalog]); await reload(); await selectMap();
}
async function selectMap(){
  const map=maps.find(m=>m.id===$('mapSelect').value);if(!map)return;
  try{await setBackground(map.image);profile.map=map.id;$('bgPath').value=map.image||'';}catch(e){report(e.message);}
}
$('mapSelect').onchange=selectMap;
async function setCustomMap(path){try{await setBackground(path);let m=maps.find(m=>m.id==='custom');if(!m){m={id:'custom',name:'Fondo personalizado',image:null};maps.push(m);$('mapSelect').add(new Option(m.name,m.id));}m.image=path;profile.map=m.id;$('mapSelect').value=m.id;report('Fondo actualizado');}catch(e){report(e.message);}}
$('applyBg').onclick=()=>setCustomMap($('bgPath').value.trim()||null);
$('resetBg').onclick=()=>{$('mapSelect').value=maps[0].id;selectMap();};
$('bgFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>setCustomMap(r.result);r.readAsDataURL(f);};
$('catalogSelect').onchange=async()=>{rememberCatalog();activeCatalog=$('catalogSelect').value;profile.catalog=activeCatalog;catalog=structuredClone(catalogs[activeCatalog]);$('editor').hidden=true;editingCreature=null;await reload();};
$('saveProfile').onclick=()=>{try{localStorage.setItem(storageKey,JSON.stringify(snapshot()));report('Configuración de inicio guardada.');}catch(e){report('No se pudo guardar: '+e.message);}};
$('forgetProfile').onclick=()=>{try{localStorage.removeItem(storageKey);}catch(e){} location.reload();};
$('exportProfile').onclick=()=>{const b=snapshot();downloadJSON('aquarium-profile.json',b);};
async function readFolder(files){
  const lookup=new Map([...files].map(f=>[f.webkitRelativePath.split('/').slice(1).join('/'),f]));
  async function read(path){const f=lookup.get(path)||lookup.get(path.replace(/^config\//,''));if(!f)throw Error('Falta '+path);return JSON.parse(await f.text());}
  if(lookup.has('aquarium-profile.json'))return read('aquarium-profile.json');
  const p=await read('settings.json'), m=await read(p.mapsFile), cs={};for(const c of p.catalogs)cs[c.id]=await read(c.file);return {profile:p,maps:m,catalogs:cs};
}
$('profileSingle').onchange=async e=>{try{await applyProfile(JSON.parse(await e.target.files[0].text()));report('Perfil importado. Guarda el inicio para conservarlo.');}catch(err){report(err.message);}e.target.value='';};
$('profileFiles').onchange=async e=>{try{await applyProfile(await readFolder(e.target.files));report('Configuración importada. Pulsa Guardar inicio para conservarla.');}catch(err){report(err.message);}e.target.value='';};
for(const tab of document.querySelectorAll('[data-panel]'))tab.onclick=()=>{for(const t of document.querySelectorAll('[data-panel]'))t.classList.toggle('active',t===tab);for(const s of document.querySelectorAll('[data-section]'))s.hidden=s.dataset.section!==tab.dataset.panel;};
async function initializeProfile(){
  try{const saved=localStorage.getItem(storageKey);if(saved){await applyProfile(JSON.parse(saved));return;}}catch(e){report(e.message);}
  try{if(location.protocol!=='file:'){
    const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json();};
    const p=await read('config/settings.json'), m=await read(p.mapsFile), cs={};for(const c of p.catalogs)cs[c.id]=await read(c.file);await applyProfile({profile:p,maps:m,catalogs:cs});return;
  }}catch(e){report('No se pudieron cargar los JSON: '+e.message);}
  await applyProfile({profile,maps,catalogs});
}
initializeProfile();
