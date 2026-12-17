'use strict';
(() => {
const requested=new URL(location.href).searchParams.get('danceView');
const isTrial=()=>requested!=='classic';
const isDanceRoute=()=>current.module==='health'&&current.sub==='dance';
const escLink=value=>{try{const u=new URL(value);return /^(https?):$/.test(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}};
const statuses={none:'没练过',working:'练习中',ready:'能独立完成'};
const skillInfo=(g,id)=>labData().coaching?.[g]?.[id]||{};
const stageOf=(g,id)=>{const level=skillInfo(g,id).level;return Object.hasOwn(statuses,level)?level:labTotal(g,id)>0?'working':'none';};
const cardBefore=domainCard12;
const danceRecord=id=>recordsFor('health','dance').find(r=>r.kind==='choreo'&&r.id===id);
const coverSrc=x=>typeof x==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)?x:'';
function choreoCard(r){
 const id=esc(r.id), progress=Math.round(Math.min(100,Math.max(0,Number(r.progress)||0)));
 const source=r.source||'跟学视频', style=r.style||'', review=heDate(r.reviewDate), link=escLink(r.url), cover=coverSrc(r.danceCover);
 const icon='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l12-7z" fill="currentColor"/></svg>';
 const graphic=cover?`<img src="${cover}" alt="" loading="lazy" decoding="async">`:'<span class="dtx-cover-mark" aria-hidden="true">♪</span>';
 const label=`<span class="dtx-cover-chip">${icon}<small>${link?'视频':'加视频'}</small></span>`;
 return `<article class="dtx-choreo" data-dtx-record="${id}">
 ${link?`<a class="dtx-cover" href="${esc(link)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(r.title)}：看跟学视频">${graphic}${label}</a>`:`<button type="button" class="dtx-cover" data-action="edit-record" data-id="${id}" aria-label="${esc(r.title)}：添加视频">${graphic}${label}</button>`}
 <div class="dtx-card-copy"><div class="dtx-card-head"><h3>${esc(r.title)}</h3><span class="dtx-badge" data-tone="${progress===100?'ready':progress?'working':'none'}">${progress===100?'已学会':progress?'跟学中':'想学'}</span></div>
 <div class="dtx-small-meta">${esc(source+ (style?' · '+style:''))}${review?`<span class="dtx-review-date"> · ${review<=heDay()?'待复习':'复习'} ${esc(review.slice(5).replace('-','/'))}</span>`:''}</div>
 <label class="dtx-progress"><progress max="100" value="${progress}" aria-label="学习进度"></progress><b>${progress}%</b></label>
 <div class="dtx-card-actions"><button type="button" class="btn btn-soft btn-small" data-action="edit-record" data-id="${id}">更新进度</button>
 <details class="dtx-manage"><summary>记录详情</summary>${r.notes?`<p>${esc(r.notes)}</p>`:''}
 <label class="dtx-upload"><span>${cover?'换视频封面':'上传自己的视频封面'}</span><input type="file" data-dtx-cover="${id}" accept="image/jpeg,image/png,image/webp"></label>
 <div class="dtx-management">${cover?`<button type="button" class="action-mini" data-action="dtx-remove-cover" data-id="${id}">移除封面</button>`:''}<button type="button" class="action-mini" data-action="archive-record" data-id="${id}">归档</button><button type="button" class="action-mini" data-action="delete-record" data-id="${id}">删除</button></div>
 </details></div></div></article>`;
}
domainCard12=function(r){return isTrial()&&isDanceRoute()&&danceSection==='choreo'&&r.kind==='choreo'?choreoCard(r):cardBefore(r);};
const movesBefore=labMoveRows;
labMoveRows=function(rows){
 if(!isTrial())return movesBefore(rows);
 return rows.map(row=>{
  const [id,cn]=row,info=skillInfo(labGenre,id),lv=stageOf(labGenre,id),date=heDate(info.review);
  const mastery=`<div class="dtx-mastery"><strong>掌握程度</strong><div class="dtx-segments" role="group" aria-label="${esc(cn)}的掌握程度">${Object.entries(statuses).map(([k,n])=>`<button type="button" data-action="dtx-mastery" data-id="${id}" data-value="${k}" aria-pressed="${k===lv}">${n}</button>`).join('')}</div><label>下次复习 <input class="field" data-dtx-review="${id}" type="date" value="${esc(date||'')}"></label></div>`;
  let h=movesBefore([row]).replace('</summary>',`<span class="dtx-badge dtx-skill-state" data-tone="${lv}">${statuses[lv]}</span></summary>`).replace('<div class="lab-full">',mastery+'<div class="lab-full">');
  return h;
 }).join('');
};
const repBefore=repSectionLab;
repSectionLab=function(){
 const h=repBefore();if(!isTrial())return h;
 const due=Object.keys(danceCurriculum).flatMap(g=>labMoves(g).filter(([id])=>{const d=heDate(skillInfo(g,id).review);return d&&d<=heDay();}).map(([id,cn])=>({g,id,cn,date:skillInfo(g,id).review}))).sort((a,b)=>a.date.localeCompare(b.date));
 const panel=due.length?`<details class="dtx-due"><summary>待复习 ${due.length} 个动作</summary><div>${due.map(x=>`<button type="button" class="btn btn-soft btn-small" data-action="dtx-open-skill" data-genre="${x.g}" data-id="${x.id}">${esc(x.cn)} · ${esc(x.date.slice(5))}</button>`).join('')}</div></details>`:'';
 return h.replace('<div class="lab-genres"',panel+'<div class="lab-genres"');
};
const beforeDanceSection=renderDanceSection;
renderDanceSection=function(){
 let h=beforeDanceSection();
 if(!['skills','choreo'].includes(danceSection))return h;
 if(isTrial()&&danceSection==='choreo')h=h.replace('收下抖音跟学视频，记进度和下次复习日期。','');
 const i=h.indexOf('<section');
 return isTrial()&&i>=0?h.slice(0,i)+'<div class="dtx-light">'+h.slice(i)+'</div>':h;
};
function putSkill(id,changes){
 if(!labMoves(labGenre).some(x=>x[0]===id))return false;
 const root=labData(), old=root.coaching, genre=old?.[labGenre]||{};
 root.coaching={...old,[labGenre]:{...genre,[id]:{...genre[id],...changes}}};
 if(!saveState()){root.coaching=old;showToast('保存失败，原记录没有修改');return false;}
 return true;
}
const actBefore=actionHandler;
actionHandler=function(a,el){
 if(a==='dtx-open-skill'){
  const g=el.dataset.genre,id=el.dataset.id;if(!Object.hasOwn(danceCurriculum,g))return;
  const row=labMoves(g).find(x=>x[0]===id);if(!row)return;
  labGenre=g;labFilter='全部';labLimit=12;labTerm=row[2];labOpen=id;
  renderApp();document.querySelector('.lab-move[open]')?.scrollIntoView({block:'nearest'});return;
 }
 if(a==='dtx-mastery'){
  const id=el.dataset.id, level=el.dataset.value;if(!Object.hasOwn(statuses,level))return;
  if(!putSkill(id,{level}))return;labOpen=id;
  const card=el.closest('.lab-move');
  card?.querySelectorAll('[data-action="dtx-mastery"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===level)));
  const badge=card?.querySelector('.dtx-skill-state');if(badge){badge.textContent=statuses[level];badge.dataset.tone=level;}
  showToast('掌握程度已保存');return;
 }
 if(a==='dtx-remove-cover'){
  const r=danceRecord(el.dataset.id);if(!r)return;
  const next={...r};delete next.danceCover;
  if(heCommit(next,r)){renderApp();showToast('封面已移除');}else showToast('保存失败');
  return;
 }
 return actBefore(a,el);
};
async function makeCover(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>4*1024*1024)throw new Error('请选 4 MB 内的 JPG、PNG 或 WebP 封面');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
  const ratio=Math.max(640/img.naturalWidth,360/img.naturalHeight),sw=640/ratio,sh=360/ratio;
  const c=canvas.getContext('2d');c.fillStyle='#f7eef1';c.fillRect(0,0,640,360);c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,640,360);
  return canvas.toDataURL('image/jpeg',.77);
 }finally{URL.revokeObjectURL(url);}
}
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.dataset.dtxReview){
  const id=t.dataset.dtxReview, date=heDate(t.value)||'';
  if(putSkill(id,{review:date})){labOpen=id;renderApp();showToast(date?'复习日期已保存':'已清除复习日期');}
  else t.value=skillInfo(labGenre,id).review||'';
  return;
 }
 if(t.dataset.dtxCover&&t.files?.[0]){
  const id=t.dataset.dtxCover;t.disabled=true;
  try{
   const cover=await makeCover(t.files[0]),r=danceRecord(id);if(!r)return;
   if(!heCommit({...r,danceCover:cover},r))throw new Error('封面保存失败，练习记录未修改');
   if(isDanceRoute())renderApp();
   showToast('封面已保存到当前浏览器');
  }catch(err){showToast(String(err.message).includes('请选')||String(err.message).includes('封面保存')?err.message:'识别不了这张图片，试试另一张');}
  finally{t.value='';t.disabled=false;}
 }
});
if(isDanceRoute())renderApp();
})();
