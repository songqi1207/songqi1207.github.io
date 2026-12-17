'use strict';
(() => {
const healthGroups=[
 ['supplements','补剂'],
 ['nutrition','饮食饮水'],
 ['body','身体档案'],
 ['sleep','睡眠'],
 ['wellness','健康记录']
];
const defaultHealth='supplements';
const healthGroupIds=new Set(healthGroups.map(([id])=>id));
const isHealth=()=>current.module==='health'&&current.sub!=='dance';
const libraryViews={
 body:{title:'身体档案',action:'记录体重',icon:'⌁',key:'quick-weight',empty:'暂无身体记录'},
 sleep:{title:'睡眠记录',action:'记睡眠',icon:'☾',key:'health-log31',kind:'sleep',empty:'暂无睡眠记录'},
 wellness:{title:'健康记录',action:'记健康',icon:'♡',key:'health-log31',kind:'health',empty:'暂无健康记录'}
};
const filterAt=10;
const healthRecords=()=>recordsFor('health',current.sub).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
const compactEmpty=label=>'<p class="health-empty31">'+esc(label)+'</p>';
function recordList(rows,view,filtered=false){
 return rows.length?rows.map(r=>recordCard(r)).join(''):compactEmpty(filtered?'没有符合条件的记录':view.empty);
}
function recordsPage(view){
 const rows=healthRecords();
 const statuses=[...new Set(rows.map(r=>r.status).filter(Boolean))];
 const filters=rows.length<filterAt?'':`<details class="health-filters31">
   <summary>筛选记录</summary><div class="health-filter-fields31">
    <label>关键词<input type="search" class="field" data-health-query31 placeholder="搜索标题或备注"></label>
    ${statuses.length>1?`<label>状态<select class="field" data-health-status31><option value="">全部</option>${statuses.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label>`:''}
   </div><p class="health-count31" data-health-count31 role="status">${rows.length} 条记录</p></details>`;
 return pageHeader(view.title,'',view.icon,true)
  +`<section class="panel health-records31" data-health-records31>
   <header class="health-records-head31"><h2>${view.title}</h2><button type="button" class="btn btn-soft health-action31" data-action="${view.key}"><span aria-hidden="true">＋</span> ${view.action}</button></header>
   ${filters}<div class="record-list" data-health-results31>${recordList(rows,view)}</div></section>`;
}
const previousPage=renderPage;
renderPage=function(){
 const view=isHealth()&&libraryViews[current.sub];
 return view?recordsPage(view):previousPage();
};
function updateHealthResults(e){
 if(!e.target.matches('[data-health-query31],[data-health-status31]'))return;
 const view=isHealth()&&libraryViews[current.sub], panel=e.target.closest('[data-health-records31]');
 if(!view||!panel)return;
 const query=panel.querySelector('[data-health-query31]').value.trim().toLowerCase();
 const status=panel.querySelector('[data-health-status31]')?.value;
 const rows=healthRecords().filter(r=>(!status||r.status===status)&&(!query||[r.title,r.category,r.notes].filter(Boolean).join(' ').toLowerCase().includes(query)));
 panel.querySelector('[data-health-results31]').innerHTML=recordList(rows,view,Boolean(query||status));
 panel.querySelector('[data-health-count31]').textContent=rows.length+' 条记录';
}
document.addEventListener('input',updateHealthResults);
document.addEventListener('change',updateHealthResults);
const tabs=()=>{
 const fit=current.sub==='fitness';
 const secondary=fit?'':'<div class="route-secondary10" role="group" aria-label="健康模块">'
  +healthGroups.map(([id,title])=>'<button type="button" data-action="health-group27" data-value="'+id+'" aria-pressed="'+(current.sub===id)+'">'+esc(title)+'</button>').join('')
  +'</div>';
 return '<nav class="route-nav10 health-tabs27" aria-label="健康运动导航"><div class="route-primary10" style="--route-count:2">'
  +'<button type="button" data-action="go-health" aria-pressed="'+fit+'">健身</button>'
  +'<button type="button" data-action="health-tab27" aria-pressed="'+!fit+'">健康</button></div>'+secondary+'</nav>';
};
const beforeOpen=openPage;
openPage=function(module,sub){
 if(module==='health'&&!sub){
  suppTab12='today';
  return beforeOpen('health',defaultHealth);
 }
 return beforeOpen(module,sub);
};
const beforeAction=actionHandler;
actionHandler=function(action,el){
 if(action==='back'&&isHealth()&&current.sub===defaultHealth)return openPage('home');
 if(action==='health-tab27'){
  const result=openPage('health');
  document.querySelector('#page .health-tabs27 [data-action="health-tab27"]')?.focus({preventScroll:true});
  return result;
 }
 if(action==='health-group27'){
  const id=el.dataset.value;
  if(!isHealth()||!healthGroupIds.has(id)||current.sub===id)return;
  if(id===defaultHealth)suppTab12='today';
  const result=openPage('health',id);
  document.querySelector('#page .health-tabs27 [data-action="health-group27"][aria-pressed=true]')?.focus({preventScroll:true});
  return result;
 }
 if(action==='health-log31'&&isHealth()){
  const view=libraryViews[current.sub];
  if(view?.kind){
   openDrawer(null,{module:'health',sub:current.sub,kind:view.kind,category:view.title,status:'已记录'});
   const drawer=document.getElementById('drawer');
   const title=drawer?.querySelector('.drawer-head h2');
   if(title)title.textContent=view.action;
   const name=drawer?.querySelector('#recordTitle');
   if(name)name.placeholder=current.sub==='sleep'?'例如：昨晚睡了 7 小时':'例如：早晨散步后感觉不错';
  }
  return;
 }
 return beforeAction(action,el);
};
function compactSupplements(page,head){
 head.querySelector('[data-action="supp-add12"]')?.remove();
 const nav=page.querySelector('.supp-tabs12'), panels=[...page.querySelectorAll(':scope > section.panel')];
 const panel=panels[0], bar=panel?.querySelector(':scope > .section-head');
 if(!nav||!panel||!bar)return;
 nav.classList.remove('compact-tabs09');
 panel.classList.add('supp-content32');
 panel.prepend(nav);
 if(suppTab12==='today'){
  const summary=page.querySelector('.supp-summary12'), total=statsSupp12(), meta=document.createElement('small');
  if(total.total){
   meta.className='supp-compact-progress32';meta.textContent='已服用 '+total.done+'/'+total.total;
   bar.append(meta);
  }
  summary?.remove();
  const quick=page.querySelector('.life25-quick-supp')?.closest('section.panel');
  if(quick){
   if(!total.total)panel.querySelector(':scope > .compact-info09')?.remove();
   const group=document.createElement('div');group.className='supp-quick32';
   const caption=document.createElement('p');caption.textContent='按实际服用打卡';group.append(caption,...quick.querySelectorAll('.life25-quick-supp'));
   panel.append(group);quick.remove();
  }
  const weekly=panels.find(n=>n.querySelector('.supp-week12'));
  if(weekly){
   const title=weekly.querySelector(':scope > .section-head');
   const fold=document.createElement('details'),toggle=document.createElement('summary');
   weekly.classList.add('supp-week-fold32');toggle.textContent='最近 7 天';title?.remove();
   fold.append(toggle,...weekly.children);weekly.append(fold);
  }
 }
 const add=panel.querySelector('[data-action="supp-add12"]');
 if(add){
  add.textContent='添加计划';add.className='text-link supp-plan-link32';add.removeAttribute('style');
  if(!bar.contains(add))bar.append(add);
 }
}
const beforeRender=renderApp;
renderApp=function(){
 beforeRender();
 const page=document.getElementById('page');
 page?.classList.toggle('health-scope31',isHealth());
 page?.classList.toggle('fitness-scope48',isHealth()&&current.sub==='fitness');
 if(!isHealth())return;
 const head=page?.querySelector('.page-head');
 if(!head)return;
 page.querySelectorAll(':scope > .route-nav10').forEach(el=>el.remove());
 const title=head.querySelector('.page-title');
 if(current.sub==='fitness'){
  if(title){title.textContent='健身';const area=document.createElement('small');area.className='fit-kicker48';area.textContent='健康运动';title.before(area);}
  head.insertAdjacentHTML('beforeend','<button type="button" class="fit-switch48" data-action="health-tab27">去健康 <span aria-hidden="true">›</span></button>');
 }else{
  if(title)title.textContent='健康运动';
  head.insertAdjacentHTML('afterend',tabs());
 }
 if(current.sub==='supplements')compactSupplements(page,head);
 if(current.sub==='nutrition')page.querySelector('.panel [data-action="open-sub"][data-sub="supplements"]')?.remove();
};
function fromHash(){
 const match=location.hash.match(/^#health(?:\/([a-z]+))?$/);
 if(!match||match[1]&&!healthGroupIds.has(match[1])&&match[1]!=='fitness')return false;
 if(match[1]===defaultHealth)suppTab12='today';
 openPage('health',match[1]);return true;
}
window.addEventListener('hashchange',fromHash);
if(!fromHash()){
 if(isHealth()&&!current.sub)openPage('health');
 else renderApp();
}
})();
