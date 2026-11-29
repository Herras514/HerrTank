// All controls remain in the settings dialog.
for(const [id,key,target] of [['schools','schools',ecosystem],['predators','predators',ecosystem],['shadows','shadows',visuals],['lighting','light',visuals]]) {
  $(id).onchange=e=>target[key]=e.target.checked;
}
async function applyBackground(path){try{await setBackground(path);$('status').textContent='Fondo actualizado';}catch(e){$('status').textContent=e.message;}}
$('applyBg').onclick=()=>applyBackground($('bgPath').value.trim());
$('resetBg').onclick=()=>{$('bgPath').value='';$('bgFile').value='';applyBackground(null);};
$('bgFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>applyBackground(reader.result);reader.readAsDataURL(file);};
function togglePresentation(){
  const active=document.body.classList.toggle('presentation');
  if(active){$('settings').close();$('tip').hidden=true;}
  else {}
}
$('presentation').onclick=togglePresentation;
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();togglePresentation();}});
canvas.addEventListener('dblclick',()=>{if(!document.getElementById('glassTapEnabled').checked&&document.body.classList.contains('presentation'))togglePresentation();});
