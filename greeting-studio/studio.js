(()=>{
'use strict';
const $=s=>document.querySelector(s),G=window.GreetingCards,form=$('#creator'),f=form.elements,q=new URLSearchParams(location.search),canvas=$('#ink'),ctx=canvas.getContext('2d');
let template=G.templates[q.get('template')]?q.get('template'):'secret-parcel';
let strokes=[],active=null,base=0,edit=null,ready=false,starMedia=false,shadowMedia=false,frostMedia=false,previous=null,urls=[];
// Private test access is carried only in the URL fragment; never hardcode the secret.
let testKey=location.hash.match(/^#test=([A-Za-z0-9_-]{24,128})$/)?.[1]||'';
if(testKey){history.replaceState(null,'',location.pathname+location.search);f.key.required=false;$('#key-field').hidden=true;$('#test-banner').hidden=false;}
const defaults={'frost-branch-letter':'圣诞快乐。\n\n愿你有灯可寻，有信可读，有人惦记。', 'secret-parcel':'这一年，你一定也有很多悄悄努力的时刻。\n\n希望这个圣诞夜，你可以把忙碌和烦恼暂时放在窗外。\n\n圣诞快乐！愿所有美好都如约而至。','winter-snowglobe':'又到了一个被灯光和雪花点亮的冬天。\n\n愿你有可以安心停靠的地方，也有奔赴远方的自由。\n\n圣诞快乐。愿你平安、自在，永远做自己。','magic-shadow':'我把一盏灯留在这个冬夜里。\n\n愿你路过的每一扇窗，都有温柔的光。圣诞快乐。','starry-christmas':'这一年，有些心事你没有说出口。\n\n愿这封穿过星河的小小来信，陪你度过一个温暖的圣诞夜。\n\n愿你始终被爱与星光环绕。'};
for(const [key,t] of Object.entries(G.templates)){const label=document.createElement('label');label.className='template';label.dataset.template=key;const thumb=document.createElement(t.image?'img':'span');thumb.className='thumb'+(t.image?'':' star');if(t.image){thumb.src=t.image;thumb.alt=''}else thumb.textContent='✦';const info=document.createElement('div');const title=document.createElement('strong');title.textContent=t.title;const desc=document.createElement('span');desc.className='desc';desc.textContent=t.desc;info.append(title,desc);const input=document.createElement('input');input.type='radio';input.name='template';input.value=key;input.checked=key===template;input.addEventListener('change',()=>{template=key;setTemplate(true)});label.append(thumb,info,input);$('#templates').append(label)}
function supported(){return template==='magic-shadow'?shadowMedia:template==='frost-branch-letter'?frostMedia:true}
function updateAvailability(){const btn=$('#submit');btn.disabled=!ready||!supported();if(ready&&!supported())message('该模板已加入工作室，但线上 Worker 尚未启用此模板。需要部署更新后的 greeting-api；其他已启用模板不受影响。');else if(ready)message('')}
function setTemplate(change){const isParcel=template==='secret-parcel',isWinter=template==='winter-snowglobe',isStar=template==='starry-christmas',isShadow=template==='magic-shadow'||template==='frost-branch-letter';$('#star-status').hidden=!isStar||starMedia;$('#signature').hidden=!(isParcel||isShadow||isStar&&starMedia);$('#winter').hidden=!isWinter;$('#media').hidden=isStar&&!starMedia;$('#depth').hidden=!isParcel;$('#letter-row').hidden=isStar&&!starMedia;$('#wish-row').hidden=isParcel;f.photo.multiple=isWinter||isShadow||isStar&&starMedia;$('#photo-limit').textContent=(isWinter||isShadow||isStar&&starMedia?'最多 6 张 · ':'')+'JPG / PNG / WebP · 单张 4MB';if(change){f.photo.value='';photos();if(!f.letter.value||Object.values(defaults).includes(f.letter.value))f.letter.value=defaults[template]} updateAvailability(); }
setTemplate(true);
function point(e){const r=canvas.getBoundingClientRect();return {x:Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*1000)/1000,y:Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*1000)/1000,t:Math.round(performance.now()-base),p:Math.round((e.pressure||.48)*100)/100}}
function draw(){ctx.clearRect(0,0,600,200);ctx.strokeStyle=ctx.fillStyle='#9e2d40';ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';for(const s of strokes){if(!s.length)continue;let a=s[0];ctx.beginPath();ctx.arc(a.x*600,a.y*200,1.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(a.x*600,a.y*200);for(const p of s)ctx.lineTo(p.x*600,p.y*200);ctx.stroke()}}
canvas.addEventListener('pointerdown',e=>{if(active!==null||strokes.length>=50)return;if(!strokes.length)base=performance.now();else if(!base)base=performance.now()-strokes.at(-1).at(-1).t;active=e.pointerId;canvas.setPointerCapture(active);strokes.push([point(e)]);draw()});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==active)return;const s=strokes.at(-1);if(s.length<120){const p=point(e),last=s.at(-1);if(Math.hypot(p.x-last.x,p.y-last.y)>.003||p.t-last.t>110){s.push(p);draw()}}});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>active=null);$('#clear').onclick=()=>{strokes=[];draw()};
function photos(){urls.forEach(URL.revokeObjectURL);urls=[];$('#photo-preview').replaceChildren();for(const file of f.photo.files){const img=document.createElement('img');img.src=URL.createObjectURL(file);urls.push(img.src);img.alt=file.name;$('#photo-preview').append(img)}}f.photo.addEventListener('change',photos);
function message(t){$('#message').textContent=t}
const keyHint=$('#key-hint'),keyToggle=$('#toggle-key');
function showKey(){f.key.type='text';keyToggle.textContent='隐藏';keyToggle.setAttribute('aria-pressed','false')}
$('#paste-key').onclick=async()=>{try{if(!navigator.clipboard?.readText)throw Error('unavailable');const value=(await navigator.clipboard.readText()).trim();if(!value){keyHint.textContent='剪贴板为空，请先复制制卡码。';return}showKey();f.key.value=value;keyHint.textContent='已粘贴制卡码。'}catch{showKey();f.key.focus();keyHint.textContent='浏览器未允许读取剪贴板，请长按输入框选择「粘贴」。';}};
keyToggle.onclick=()=>{const hide=f.key.type==='text';f.key.type=hide?'password':'text';keyToggle.textContent=hide?'显示':'隐藏';keyToggle.setAttribute('aria-pressed',String(hide))};
f.key.addEventListener('paste',()=>{keyHint.textContent='已收到粘贴内容。'});
function lines(v){return v.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)}
// Inspect actual content before sending multipart data. Match Worker-supported signatures.
const MIME_EXT={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',m4a:'audio/mp4',mp4:'audio/mp4',aac:'audio/aac',webm:'audio/webm'};
const FORMAT={'image/jpeg':'JPG','image/png':'PNG','image/webp':'WebP','audio/mpeg':'MP3','audio/wav':'WAV','audio/ogg':'OGG','audio/mp4':'M4A/MP4','audio/aac':'AAC','audio/webm':'WebM','image/heic':'HEIC/HEIF','image/avif':'AVIF','image/gif':'GIF','audio/flac':'FLAC','audio/amr':'AMR','audio/3gpp':'3GP','application/pdf':'PDF','application/zip':'ZIP'};
const SLOT={photo:'照片',voice:'语音祝福',music:'背景音乐'};
const SUPPORTED=new Set(Object.values(MIME_EXT));
function detectFormat(a){
  const sig=(i,s)=>Array.from(s).every((v,j)=>a[i+j]===v.charCodeAt(0));
  if(a[0]===255&&a[1]===216&&a[2]===255)return 'image/jpeg';
  if(a[0]===137&&sig(1,'PNG')&&a[4]===13&&a[5]===10)return 'image/png';
  if(sig(0,'RIFF')&&sig(8,'WEBP'))return 'image/webp';
  if(sig(0,'RIFF')&&sig(8,'WAVE'))return 'audio/wav';
  if(sig(0,'GIF87a')||sig(0,'GIF89a'))return 'image/gif';
  if(sig(4,'ftyp')){const brands=String.fromCharCode(...a.subarray(8,Math.min(a.length,64)));if(/avif|avis/.test(brands))return 'image/avif';if(/heic|heix|hevc|hevx|mif1|msf1|heim|heis/.test(brands))return 'image/heic';if(/3gp[0-9a-z]/i.test(brands))return 'audio/3gpp';return 'audio/mp4'}
  if(sig(0,'OggS'))return 'audio/ogg';
  if(sig(0,'fLaC'))return 'audio/flac';
  if(sig(0,'#!AMR'))return 'audio/amr';
  if(sig(0,'ID3'))return 'audio/mpeg';
  if(a[0]===255&&(a[1]&246)===240)return 'audio/aac';
  if(a[0]===255&&(a[1]&224)===224)return 'audio/mpeg';
  if(a[0]===26&&a[1]===69&&a[2]===223&&a[3]===163)return 'audio/webm';
  if(sig(0,'%PDF'))return 'application/pdf';
  if(a[0]===80&&a[1]===75)return 'application/zip';
  return '';
}
async function inspectUpload(file,slot){
  const label=SLOT[slot],declared=file.type||'未提供',ext=file.name.toLowerCase().split('.').pop(),expected=MIME_EXT[ext],limit=slot==='photo'?4:8;
  const size=(file.size/1024/1024).toFixed(2)+' MB';
  let detected='',error='',hex='';
  if(!file.size)error='文件为空，请重新选择。';
  else {try{const bytes=new Uint8Array(await file.slice(0,128).arrayBuffer());detected=detectFormat(bytes);hex=Array.from(bytes.slice(0,12),b=>b.toString(16).padStart(2,'0')).join(' ')}catch{error='无法读取文件，请重新选择。'}}
  if(!error&&file.size>limit*1024*1024)error='超过 '+limit+' MB 限制。';
  if(!error&&!detected)error='无法识别文件实际格式（文件头 '+(hex||'空')+'），请重新导出为'+(slot==='photo'?' JPG/PNG/WebP。':' MP3 或 WAV。');
  if(!error&&(!SUPPORTED.has(detected)||!detected.startsWith(slot==='photo'?'image/':'audio/')))error='实际格式为 '+(FORMAT[detected]||detected)+'，此处不支持；请转换为'+(slot==='photo'?' JPG/PNG/WebP。':' MP3/WAV/M4A/AAC/OGG/WebM。');
  const detail='实际：'+(FORMAT[detected]||'未知')+' · '+size+' · 手机标识：'+declared;
  return {file,slot,label,type:detected,error,detail,corrected:!!expected&&expected!==detected&&!error};
}
function renderChecks(slot,items){const box=$('#check-'+slot);box.replaceChildren();for(const item of items){const row=document.createElement('span');row.className='check-item '+(item.error?'bad':'good');const title=document.createElement('strong');title.textContent=(item.error?'不通过：':'通过：')+item.file.name;const detail=document.createElement('span');detail.textContent=item.detail+(item.error?'；'+item.error:item.corrected?'；扩展名与内容不同，已按实际格式上传。':'');row.append(title,detail);box.append(row)}}
const checkVersions={};
async function inspectSlot(slot){const version=(checkVersions[slot]||0)+1;checkVersions[slot]=version;const selected=Array.from(f[slot].files);const items=await Promise.all(selected.map(file=>inspectUpload(file,slot)));if(checkVersions[slot]===version)renderChecks(slot,items);return items}
for(const slot of Object.keys(SLOT))f[slot].addEventListener('change',()=>inspectSlot(slot));
async function validateUploads(){const all=(await Promise.all(Object.keys(SLOT).map(inspectSlot))).flat();const errors=all.filter(x=>x.error);if(errors.length)throw Error('以下素材未通过检测：\n'+errors.map(x=>x.label+'「'+x.file.name+'」：'+x.error).join('\n'));return all}
function appendUpload(data,item){data.append(item.slot,item.file.type===item.type?item.file:new Blob([item.file],{type:item.type}),item.file.name)}
async function formData(){const isParcel=template==='secret-parcel',isWinter=template==='winter-snowglobe',isStar=template==='starry-christmas',isShadow=template==='magic-shadow'||template==='frost-branch-letter';const photo=lines(f.photoUrl.value),config={to:f.to.value.trim(),from:f.from.value.trim(),letter:isStar&&!starMedia?'':f.letter.value.trim(),wish:isParcel?'':f.wish.value.trim()};if(!isStar||starMedia){Object.assign(config,{photo:isParcel?photo[0]||'':'',photos:isWinter||isStar||isShadow?photo:[],voice:f.voiceUrl.value.trim(),music:f.musicUrl.value.trim(),background:isParcel?f.background.value.trim():'',foreground:isParcel?f.foreground.value.trim():'',handwriting:(isParcel||isStar||isShadow)&&strokes.length?strokes:null});if(isWinter)Object.assign(config,{date:f.date.value.trim(),clues:lines(f.clues.value),captions:lines(f.captions.value),code:f.code.value.trim(),secret:f.secret.value.trim()})}const data=new FormData();data.append('data',JSON.stringify({template,config}));let total=0;if(!isStar||starMedia){for(const item of await validateUploads()){total+=item.file.size;appendUpload(data,item)}}if(total>24*1024*1024)throw Error('素材总量不能超过 24MB');return data}
function fill(card){previous=card;template=card.template;for(const radio of f.template)radio.checked=radio.value===template;setTemplate(false);$('#template-group').disabled=true;const c=card.config;for(const k of ['to','from','letter','wish','background','foreground','date','code','secret'])f[k].value=c[k]||'';f.photoUrl.value=(template==='winter-snowglobe'||template==='starry-christmas'||template==='magic-shadow'||template==='frost-branch-letter')?(c.photos||[]).join('\n'):c.photo||'';f.voiceUrl.value=c.voice||'';f.musicUrl.value=c.music||'';f.clues.value=(c.clues||[]).join('\n');f.captions.value=(c.captions||[]).join('\n');strokes=c.handwriting||[];draw();f.key.required=false;$('#key-field').hidden=true;$('#submit').textContent='保存修改'}
function show(card,editToken){const link=G.share(card.template,card.id);$('#link').value=link;$('#preview').href=link;let management=new URL(location.href);management.search='';management.hash='edit='+card.id+'.'+editToken;$('#editLink').value=management.href;$('#result').hidden=false;window.drawGreetingQR($('#qr'),link);$('#result').scrollIntoView({behavior:'smooth',block:'start'})}
async function copy(input,button){try{await navigator.clipboard.writeText(input.value);button.textContent='已复制'}catch{input.focus();input.select();button.textContent='请选择文字复制'}}
$('#copy').onclick=()=>copy($('#link'),$('#copy'));$('#copyEdit').onclick=()=>copy($('#editLink'),$('#copyEdit'));$('#saveQR').onclick=()=>{const a=document.createElement('a');a.href=$('#qr').toDataURL('image/png');a.download='圣诞贺卡二维码.png';a.click()};
form.onsubmit=async e=>{e.preventDefault();if(!ready)return;if(!supported()){updateAvailability();return}const btn=$('#submit');btn.disabled=true;message('正在保存贺卡与素材…');try{const body=await formData(),card=await G.request(edit?'/cards/'+edit.id:'/cards',{method:edit?'PUT':'POST',headers:{Authorization:'Bearer '+(edit?edit.token:(testKey||f.key.value.trim()))},body});const token=edit?.token||card.editToken;edit={id:card.id,token};testKey='';f.key.value='';fill(card);for(const name of ['photo','voice','music']){f[name].value='';renderChecks(name,[])}photos();show(card,token);message('保存成功，分享链接保持不变。')}catch(e){if(testKey&&e.message==='制卡码不正确'){testKey='';f.key.required=true;$('#key-field').hidden=false;$('#test-banner').hidden=true;message('测试入口已失效，请输入新的制卡码。')}else message(e.message)}finally{btn.disabled=!ready||!supported()}};
(async()=>{try{const h=await G.request('/health');if(!h.ok)throw Error('制卡服务尚未完成配置');starMedia=!!h.features?.starMedia;shadowMedia=!!h.features?.shadowMedia;frostMedia=!!h.features?.frostMedia;ready=true;$('#service').textContent='服务已连接';$('#service').classList.add('ready');setTemplate(false);const m=location.hash.match(/^#edit=([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{32})$/);if(m){edit={id:m[1],token:m[2]};let card=await G.request('/cards/'+edit.id);fill(card)}updateAvailability()}catch(e){ready=false;$('#service').textContent='服务未连接';message(e.message+'。请检查 Cloudflare Worker 的 API 地址、CARDS KV、MEDIA R2 和 CREATOR_KEY 配置。');$('#submit').disabled=true}})();
})();

