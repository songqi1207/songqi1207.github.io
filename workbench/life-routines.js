'use strict';
(() => {
const today=heDay, valid=heDate;
const shop=()=>current.module==='finance'&&current.sub==='shopping';
const nut=()=>current.module==='health'&&current.sub==='nutrition';
const sup=()=>current.module==='health'&&current.sub==='supplements';
const now=()=>new Date().toISOString();
const delta=(s,e)=>Math.round((Date.parse(e+'T00:00:00Z')-Date.parse(s+'T00:00:00Z'))/864e5);
const fmt=d=>d?d.slice(5).replace('-','月')+'日':'';
const number=(s,max)=>Number.isInteger(Number(s))&&Number(s)>0&&Number(s)<=max?Number(s):0;
const act=(label,key,id='',cls='btn-soft')=>`<button type="button" class="btn ${cls}" data-action="${key}" data-id="${esc(id)}">${label}</button>`;
const section=(name,body)=>`<section class="panel life25-panel">${sectionHead(name,'')}${body}</section>`;
const cycles=r=>Array.isArray(r.usageCycles)?r.usageCycles.filter(x=>x&&valid(x.start)&&(!x.end||valid(x.end)&&x.end>=x.start)):[];
const unitDays=c=>Math.max(1,delta(c.start,c.end||today())+1);
window.mochiUseRow25=r=>{
 const list=cycles(r), last=list.at(-1), used=list.filter(c=>c.end), average=used.length?Math.round(used.reduce((sum,c)=>sum+unitDays(c),0)/used.length):0;
 const expected=number(r.usageExpected,3650);
 const status=last?(last.end?'上次用了 '+unitDays(last)+' 天':'已用 '+unitDays(last)+' 天'):'尚未记录使用';
 const stats=[r.purchaseDate?'购于 '+fmt(r.purchaseDate):'购买日期未记',last&&!last.end?'开用于 '+fmt(last.start):'',average?'实测平均 '+average+' 天 / 件':expected?'预计 '+expected+' 天 / 件':''].filter(Boolean);
 return `<div class="life25-use"><div><strong>${status}</strong><small>${stats.map(esc).join(' · ')}</small></div>${act(last&&!last.end?'记用完':last?'记下一件':'记开用','life-use-next',r.id)}${act('使用详情','life-use-edit',r.id,'life25-quiet')}</div>`;
};
const dialog=document.createElement('dialog');
dialog.className='dpc-dialog life25-dialog';
dialog.setAttribute('aria-labelledby','life25-title'); document.body.append(dialog);
let handler=null, origin=null;
function form(title,fields,submit,callback){
 if(!dialog.open)origin=document.activeElement;
 dialog.innerHTML=`<div class="dpc-head"><h2 id="life25-title">${esc(title)}</h2><button type="button" class="dpc-quiet" data-life25-close>关闭</button></div><form class="life25-form">${fields}<p class="he-error" role="alert"></p><button class="btn btn-primary" type="submit">${submit}</button></form>`;
 handler=callback;
 if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
 document.dispatchEvent(new CustomEvent('mochi-life25-picker',{detail:dialog}));
}
function close(){if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
dialog.addEventListener('close',()=>{handler=null;if(origin?.isConnected)origin.focus({preventScroll:true});});
dialog.addEventListener('click',e=>{if(e.target.closest('[data-life25-close]'))close();});
dialog.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 const result=handler?.(new FormData(f)); if(result)heError(f,result);
});
const field=(label,name,type,value='',attrs='')=>`<label class="special-field12"><span>${label}</span><input class="field" type="${type}" name="${name}" value="${esc(value)}" ${attrs}></label>`;
const date=(label,name,value='',min='')=>field(label,name,'date',value,`max="${today()}" ${min?'min="'+esc(min)+'"':''} data-life25-date data-dpc-label="${label}"`);
const qty=(l,n,v,max)=>field(l,n,'number',v,`min="1" max="${max}" step="1" inputmode="numeric"`);
function saveUse(old,patch,label){
 const stamp=now(), data=old||{id:uid(),kind:'shopping',module:'finance',sub:'shopping',category:'购物清单',date:today(),status:'已购买',done:true,createdAt:stamp};
 if(!heCommit({...data,...patch,updatedAt:stamp},old))return '保存失败，原记录未修改。';
 close(); window.mochiKeepPurchased25();renderApp();showToast(label);
}
function useEdit(r){
 const entries=r?cycles(r):[];
 form(r?r.title+' · 使用详情':'补记已购',
  (r?'':field('物品名称','title','text','','required maxlength="120" placeholder="例如：肥皂"'))+
  date('购买日期（可留空）','purchaseDate',r?.purchaseDate||'')+
  qty('预计一件用几天（选填）','expected',r?.usageExpected||'',3650)+
  (entries.length?`<details class="life25-past"><summary>使用记录 · ${entries.length} 次</summary>${entries.map((c,i)=>`<div class="life25-manage-row"><span>${esc(c.start)} 至 ${esc(c.end||'使用中')} · ${unitDays(c)} 天</span><button type="button" class="text-link" data-action="life-use-cycle-edit" data-id="${esc(r.id)}" data-value="${i}">编辑</button><button type="button" class="text-link" data-action="life-use-cycle-delete" data-id="${esc(r.id)}" data-value="${i}">删除</button></div>`).reverse().join('')}</details>`:''),
  '保存',fd=>{
    const title=r?.title||heText(fd,'title',120);if(!title)return '请填写物品名称。';
    return saveUse(r,{title,purchaseDate:valid(fd.get('purchaseDate')),usageExpected:number(fd.get('expected'),3650)||null},'已保存');
  });
}
function useNext(r){
 const list=cycles(r),last=list.at(-1),finishing=last&&!last.end;
 const name=finishing?'finishedOn':'startedOn';
 const min=finishing?last.start:last?.end||'';
 form(r.title+(finishing?' · 记用完':' · 记开用'),date(finishing?'用完日期':'开用日期',name,today(),min),
  '保存',fd=>{
   const d=valid(fd.get(name));
   if(!d||d>today()||(min&&d<min))return '请选择有效日期。';
   const currentList=finishing?[...list.slice(0,-1),{start:last.start,end:d}]:[...list,{start:d,end:''}];
   return saveUse(r,{usageCycles:currentList},finishing?'已记用完':'已记开用');
  });
}
function useCycle(r,index,removing){
 const list=cycles(r), item=list[index];if(!item)return;
 const previous=list[index-1],next=list[index+1],min=previous?.end||'';
 if(removing)return form('删除使用记录？','<p>将从使用历史和平均天数中移除这条记录；不会删除购物条目。</p>','删除',()=>saveUse(r,{usageCycles:list.filter((_,i)=>i!==index)},'使用记录已删除'));
 form(r.title+' · 编辑使用记录',date('开用日期','start',item.start,min)+date('用完日期（使用中可留空）','end',item.end||'',item.start),'保存',fd=>{
  const start=valid(fd.get('start')), raw=fd.get('end'), end=valid(raw);
  if(!start||start>today()||(min&&start<min)||raw&&!end||end&&(end<start||end>today())||next&&(!end||end>next.start))return '请选择有效且不与其他记录重叠的日期。';
  return saveUse(r,{usageCycles:list.map((a,i)=>i===index?{start,end}:a)},'使用记录已更新');
 });
}
const goal=()=>number(state.waterGoal25,10000);
function waterLog(value){
 if(!number(value,5000))return '请填入有效的饮水量。';
 const t=now();
 if(!heCommit({id:uid(),module:'health',sub:'nutrition',kind:'water',category:'饮食管理',date:today(),volume:Number(value),title:'饮水 '+value+' mL',done:true,status:'已记录',createdAt:t,updatedAt:t}))return '饮水记录未保存。';
 close();renderApp();showToast('已记录 '+value+' mL');
}
const drop='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M12 3c-3 4.3-6.5 8-6.5 11.7a6.5 6.5 0 0 0 13 0C18.5 11 15 7.3 12 3Z" stroke="currentColor" fill="none" stroke-width="1.6"/><path d="M8.5 15a3.5 3.5 0 0 0 3.5 3.5" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round"/></svg>';
function nutrition(){
 const rs=recordsFor('health','nutrition'),day=rs.filter(r=>r.date===today()), water=day.filter(r=>r.kind==='water'),
  total=water.reduce((sum,r)=>sum+(Number(r.volume)||0),0),target=goal(),mealCount=day.filter(r=>r.kind==='meal').length;
 const volumes=[150,250,350,500].map(n=>act('+'+n+' mL','life-water-add',n)).join('');
 const times=water.map(r=>{const dt=new Date(r.createdAt||'');return Number.isFinite(dt.getTime())?dt.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}):'';}).filter(Boolean).sort();
 const record=rs.length?rs.map(domainCard12).join(''):'<p class="he-empty">还没有记录。</p>';
 return pageHeader('饮食管理','','◒',true)
  +`<section class="panel life25-water"><div class="life25-top"><span class="life25-drop">${drop}</span><h2>今日饮水</h2>${act(target?'调整目标':'设个目标','life-water-goal','','life25-quiet')}</div><div class="life25-amount"><strong>${total}</strong><span>${target?' / '+target:''} mL</span></div>
  ${target?`<progress max="${target}" value="${Math.min(total,target)}" aria-label="今日饮水目标进度"></progress><small>${total>=target?'今日目标已达成':'距自定目标还差 '+(target-total)+' mL'}</small>`:''}
  <div class="life25-water-controls">${volumes}${act('其他容量','life-water-custom','','life25-quiet')}</div>
  ${times.length?`<small>最近记录 ${esc(times.at(-1))} · 今天 ${water.length} 笔</small>`:''}</section>`
  +section('今日三餐',`<div class="life25-top"><span>已记 ${mealCount} 餐</span><button class="btn btn-soft" data-action="special-add12" data-value="meal">记一餐</button><button class="text-link" data-action="open-sub" data-module="health" data-sub="supplements">补剂打卡</button></div>`)
  +section('饮食与饮水记录','<div class="record-list">'+record+'</div>');
}
const defaults=['维生素','鱼油'];
function seeded(){
 const plans=suppState12().plans;
 // Only surface suggested names on an empty setup, or while starting the two quick entries.
 if(plans.length&&!plans.some(p=>p.quickLabel25))return [];
 return defaults.filter(label=>![...plans,...removedSupp()].some(p=>String(p.name||'').includes(label)||p.quickLabel25===label));
}
function suppQuick(){
 return seeded().map(n=>`<div class="supp-row12 life25-quick-supp"><span class="supp-icon12" aria-hidden="true">＋</span><div class="supp-name12"><strong>${n}</strong><small>未开始记录</small></div>${act('已服用','life-supp-first',n,'btn-sage')}</div>`).join('');
}
function suppFacts(id){
 const x=suppState12(), days=Object.values(x.logs).filter(l=>l?.planId===id&&l.status==='taken'&&valid(l.date)).map(l=>l.date).sort();
 if(!days.length)return '还没有实际打卡';
 const first=days[0],last=days.at(-1),elapsed=delta(last,today());
 return `首次 ${fmt(first)} · 已打卡 ${new Set(days).size} 天 · ${elapsed>0?'上次 '+fmt(last)+'（距今 '+elapsed+' 天）':'今天已打卡'}`;
}
const beforeSuppRow=suppRowHTML12;
suppRowHTML12=function(row,history){
 const s=beforeSuppRow(row,history);
 return history?s:s.replace('</strong>','</strong><small class="life25-supp-facts">'+esc(suppFacts(row.p.id))+'</small>');
};
const removedSupp=()=>Array.isArray(state.supplementRemoved25)?state.supplementRemoved25:[];
function mutationSupp(action,id,label){
 const collection=suppState12().plans,removed=removedSupp();
 const restore=action==='restore',plan=(restore?removed:collection).find(p=>p.id===id);
 if(!plan)return '计划不存在。';
 const prev=state.supplementRemoved25;
 state.supplementPlans=restore?[...collection,plan]:collection.filter(p=>p.id!==id);
 state.supplementRemoved25=restore?removed.filter(p=>p.id!==id):[...removed,plan];
 if(!saveState()){state.supplementPlans=collection;state.supplementRemoved25=prev;return '未能保存，计划没有修改。';}
 if(suppEditor12?.id===id)suppEditor12=null;
 close();renderApp();syncSupp12(false);showToast(label);
}
const logActions=(id,d)=>`<span class="life25-manage-actions"><button type="button" class="text-link" data-action="life-supp-log-edit" data-id="${esc(id)}" data-date="${esc(d)}">编辑</button><button type="button" class="text-link" data-action="life-supp-log-delete" data-id="${esc(id)}" data-date="${esc(d)}">删除</button></span>`;
function suppLogHistory(){
 const x=suppState12(),d=suppHistoryDate12;
 const entries=Object.values(x.logs).filter(l=>valid(l?.date)&&l.planId&&['taken','skipped'].includes(l.status)).sort((a,b)=>(b.date+String(b.recordedAt||'')).localeCompare(a.date+String(a.recordedAt||'')));
 const logs=[...new Map([...entries.filter(l=>l.date===d),...entries.slice(0,10)].map(l=>[keySupp12(l.planId,l.date),l])).values()];
 return section('实际打卡记录',logs.map(l=>`<div class="supp-row12"><div class="supp-name12"><strong>${esc(l.name)}</strong><small>${esc(l.date)} · ${l.status==='taken'?'已服用':'已跳过'}${l.feedback?' · '+esc(l.feedback):''}</small></div>${logActions(l.planId,l.date)}</div>`).join('')||'<p class="compact-info09">还没有打卡。</p>');
}
function changeSuppLog(id,day,status,feedback){
 const x=suppState12(),k=keySupp12(id,day),old=x.logs[k];
 if(!old||!valid(day)||day>today())return '记录不存在。';
 const p=x.plans.find(p=>p.id===id)||removedSupp().find(p=>p.id===id);
 const was=old.status==='taken',is=status==='taken',previousStock=p?.stock,previousXp=state.petXp;
 let used=was?Math.max(0,Number(old.stockUsed)||0):0;
 if(was!==is&&p?.stock!=null){
  const stock=Math.max(0,Number(p.stock)||0);
  if(was){p.stock=stock+used;used=0;}
  else{used=Math.min(stock,Math.max(0,Number(p.stockPerDose)||0));p.stock=stock-used;}
 }
 if(!is)used=0;
 if(day===today()&&was!==is)state.petXp=Math.max(0,(Number(previousXp)||0)+(is?2:-2));
 if(status==='pending')delete x.logs[k];
 else x.logs[k]={...old,status,stockUsed:used,feedback};
 if(!saveState()){if(p)p.stock=previousStock;x.logs[k]=old;state.petXp=previousXp;return '未能保存，打卡未修改。';}
 close();renderApp();syncSupp12(false);showToast(status==='pending'?'打卡记录已删除':'打卡已更新');
}
const prevSupp=renderSupp12;
renderSupp12=function(){
 let html=prevSupp();
 if(suppTab12==='today'&&seeded().length)html+=section('常用补剂 · 快速打卡',suppQuick()+'<small class="life25-hint">按实际服用打卡；这里不设剂量。</small>');
 if(suppTab12==='plans')html=html.replace(/<small>(\d{4}-\d{2}-\d{2}) 至 ([^<]*)<\/small><\/div><button class="text-link" data-action="supp-edit12" data-id="([^"]+)"/g,
  (s,_start,_end,id)=>s.replace('</div><button','<small class="life25-supp-facts">'+esc(suppFacts(id))+'</small></div><button'));
 if(suppTab12==='plans'){
  html=html.replace(/(<button class="text-link" data-action="supp-edit12" data-id="([^"]+)">编辑<\/button>)/g,(_m,b,id)=>b+`<button type="button" class="text-link" data-action="life-supp-remove" data-id="${id}">删除</button>`);
  const trash=removedSupp();
  if(trash.length)html+=section('计划回收站',`<details class="life25-past"><summary>已删除 ${trash.length} 项</summary>${trash.map(p=>`<div class="life25-manage-row"><span>${esc(p.name)}</span><button type="button" class="text-link" data-action="life-supp-restore" data-id="${esc(p.id)}">恢复</button></div>`).join('')}</details>`);
 }else if(suppTab12==='history'){
  html=html.replace(/<section class="panel" style="margin-top:12px">(?:(?!<section)[\s\S])*?实际打卡记录[\s\S]*?<\/section>/,()=>suppLogHistory());
 }
 return html;
};
const prevRender=renderNutrition12;
renderNutrition12=function(){return nut()?nutrition():prevRender()};
const oldHandler=actionHandler;
actionHandler=function(a,el){
 const id=el.dataset.id;
 if(shop()&&a==='life-use-backfill')return useEdit(null);
 if(shop()&&['life-use-cycle-edit','life-use-cycle-delete'].includes(a)){
  const r=recordsFor('finance','shopping').find(x=>x.id===id&&x.done),i=Number(el.dataset.value);
  if(r&&Number.isInteger(i)&&i>=0)return useCycle(r,i,a==='life-use-cycle-delete');
  return;
 }
 if(shop()&&(a==='life-use-edit'||a==='life-use-next')){
  const r=recordsFor('finance','shopping').find(r=>r.id===id&&r.done);if(r)return a==='life-use-edit'?useEdit(r):useNext(r);
  return;
 }
 if(nut()&&a==='life-water-add'){const error=waterLog(id);if(error)showToast(error);return;}
 if(nut()&&a==='life-water-custom')return form('记录饮水',qty('这次喝了多少（mL）','volume','',5000),'保存',f=>waterLog(f.get('volume')));
 if(nut()&&a==='life-water-goal')return form('我的饮水目标',qty('每天目标（mL，清空可取消）','goal',goal()||'',10000),'保存',f=>{
  const val=f.get('goal'), n=number(val,10000), previous=state.waterGoal25;
  if(val&&!n)return '请填写有效的饮水量。';
  state.waterGoal25=n;if(!saveState()){state.waterGoal25=previous;return '目标未保存。';}
  close();renderApp();showToast(n?'饮水目标已保存':'已取消目标');
 });
 if(sup()&&a==='life-supp-remove'){
  const p=suppState12().plans.find(x=>x.id===id);
  if(p)return form('删除 '+p.name+'？','<p>计划将移到回收站，不再生成待打卡和提醒；已有服用记录会保留。</p>','删除计划',()=>mutationSupp('remove',id,'计划已删除，可恢复'));
  return;
 }
 if(sup()&&a==='life-supp-restore'){
  const error=mutationSupp('restore',id,'计划已恢复');if(error)showToast(error);return;
 }
 if(sup()&&['life-supp-log-edit','life-supp-log-delete'].includes(a)){
  const day=el.dataset.date, l=suppState12().logs[keySupp12(id,day)];if(!l)return;
  if(a==='life-supp-log-delete')return form('删除这条打卡？','<p>这条记录将从历史移除。若当时扣过库存，会加回这次扣减量。</p>','删除打卡',()=>changeSuppLog(id,day,'pending',''));
  return form('编辑 '+l.name+' · '+day,select12('服用状态','status',[['taken','已服用'],['skipped','已跳过']],l.status)+area12('感受或备注','feedback',l.feedback),'保存',fd=>{
   const status=fd.get('status');if(!['taken','skipped'].includes(status))return '请选服用状态。';
   return changeSuppLog(id,day,status,heText(fd,'feedback',1000));
  });
 }
 if(sup()&&a==='life-supp-first'&&seeded().includes(id)){
  const plans=suppState12().plans, p={id:uid(),name:id,quickLabel25:id,frequency:'daily',start:today(),dose:'',remind:false,stock:null};
  state.supplementPlans=[...plans,p];
  if(!setSupp12(p.id,today(),'taken')){state.supplementPlans=plans;return showToast('打卡未保存。');}
  renderApp();showToast('已记录今天实际服用');return;
 }
 return oldHandler(a,el);
};
renderApp();
})();
