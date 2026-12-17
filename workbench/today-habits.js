'use strict';
(() => {
const clock=()=>isoDate(new Date());
const fmt=d=>new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'short'}).format(new Date(d+'T12:00:00'));
const weekday=['周日','周一','周二','周三','周四','周五','周六'];
const modes={once:'仅指定日',daily:'每天',weekly:'每周',monthly:'每月'};
const timeOK=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const currentTasks=()=>current.module==='hub'&&current.sub==='tasks';
const currentHabits=()=>['hub','life'].includes(current.module)&&current.sub==='habits';
const todayView=()=>current.module==='home'||currentTasks();
const isPlan=r=>r&&['hub','life'].includes(r.module)&&r.sub==='habits';
let selection=null,ed=null,lastDay=clock();
const shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return isoDate(x)};
const pickDate=()=>selection||clock();
const plans=()=>[...recordsFor('hub','habits'),...recordsFor('life','habits')];
function happens(r,day){
 const start=heDate(r.habitStart||r.date);
 if(!start||day<start||r.habitEnd&&heDate(r.habitEnd)&&day>r.habitEnd)return false;
 const frequency=r.habitRepeat||'once';
 if(frequency==='daily')return true;
 const d=new Date(day+'T12:00:00'),s=new Date(start+'T12:00:00');
 if(frequency==='weekly')return d.getDay()===(r.habitWeekday===undefined?s.getDay():Number(r.habitWeekday));
 if(frequency==='monthly')return d.getDate()===Math.min(Number(r.habitMonthDay)||s.getDate(),new Date(d.getFullYear(),d.getMonth()+1,0,12).getDate());
 return day===start;
}
const logged=(r,d)=>r.habitChecks?.[d]===true||(!Object.hasOwn(r.habitChecks||{},d)&&r.date===d&&r.done===true);
const frequencyText=r=>r.habitRepeat==='weekly'?'每周'+(weekday[Number(r.habitWeekday)]||'').slice(1):r.habitRepeat==='monthly'?'每月 '+(r.habitMonthDay||1)+' 日':modes[r.habitRepeat]||modes.once;
function rows(day,{overdue=false}={}){
 const regular=recordsFor('hub','tasks').filter(r=>{
  const d=heDate(r.date);return d===day||overdue&&(!d||d<day)&&!r.done;
 }).map(r=>({...r,taskTime:timeOK(r.taskTime??r.appointmentTime)?(r.taskTime??r.appointmentTime):'',isLate:!!heDate(r.date)&&r.date<day}));
 const habits=plans().filter(r=>happens(r,day)||logged(r,day)).map(r=>({...r,habitOccurrence:true,done:logged(r,day),on:day,taskTime:timeOK(r.habitTime)?r.habitTime:''}));
 return [...regular,...habits].sort((a,b)=>Number(a.done)-Number(b.done)||Number(b.isLate||false)-Number(a.isLate||false)||(a.taskTime||'24:00').localeCompare(b.taskTime||'24:00')||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
}
window.mochiTodayRows54=()=>rows(clock(),{overdue:true});
const btn=(label,a,extra='',cl='text-link')=>`<button type="button" class="${cl}" data-action="${a}" ${extra}>${label}</button>`;
const rid=r=>'data-id="'+esc(r.id)+'"';
const baseRow=taskRow;
taskRow=function(r){
 if(!r.habitOccurrence&&!(r.module==='hub'&&r.sub==='tasks'))return baseRow(r);
 const id=rid(r),check=r.habitOccurrence?`data-action="th-habit-check" data-date="${r.on}"`:'data-action="toggle-done"';
 return `<div class="task-row th-row"><input class="check" type="checkbox" ${check} ${id}  ${r.done?'checked':''} ${r.habitOccurrence&&r.on>clock()?'disabled':''} aria-label="完成：${esc(r.title)}"><div class="task-text ${r.done?'done':''}"><span>${esc(r.title)}</span><small>${[r.habitOccurrence?'习惯':'',r.taskTime,r.isLate?'逾期 · '+fmtDate(r.date):heDate(r.date)>clock()&&!r.habitOccurrence?fmtDate(r.date):''].filter(Boolean).map(esc).join(' · ')}</small></div><div class="th-row-actions">${btn('编辑',r.habitOccurrence?'th-habit-edit':'th-task-edit',id+' aria-label="编辑：'+esc(r.title)+'"')}${r.habitOccurrence?'':btn('删除','delete-record',id+' aria-label="删除：'+esc(r.title)+'"')}</div></div>`;
};
function list(title,items,desc=''){
 return `<section class="panel th-panel">${sectionHead(title,desc)}${items.length?items.map(taskRow).join(''):'<p class="he-empty">没有待办。</p>'}</section>`;
}
function taskPage(){
 const d=pickDate(), now=clock(), all=rows(d,{overdue:d===now});
 const done=all.filter(r=>r.done).length;
 return pageHeader('待办','','✓',true,btn('＋ 添加待办','th-task-new','','btn btn-primary'))+
 `<section class="panel th-panel th-date"><div class="th-date-top"><div><h2>${d===now?'今天':esc(fmt(d))}</h2><small>${done}/${all.length} 完成</small></div><div class="th-row-actions">${btn('‹','th-prev','aria-label="前一天"')}${btn('今天','th-today')}${btn('›','th-next','aria-label="后一天"')}</div></div><label>跳到日期 <input type="date" class="field" id="th-day-pick" value="${d}"></label></section>`+
 (ed?.type==='task'?editBox():'' )+list('当日待办',all,'习惯按计划日期显示；勾选只完成当天。')+
 (d===now?'<section class="panel th-panel"><details><summary>接下来的待办</summary>'+((x)=>x.length?x.map(taskRow).join(''):'<p class="he-empty">没有未来的单次待办。</p>')(recordsFor('hub','tasks').filter(r=>heDate(r.date)>now&&!r.done).sort((a,b)=>a.date.localeCompare(b.date)))+'</details></section>':'');
}
function habitsPage(){
 return pageHeader('习惯','','✿',true,btn('＋ 添加习惯','th-habit-new','','btn btn-primary'))+
 (ed?.type==='habit'?editBox():'')+
 `<section class="panel th-panel">${sectionHead('我的习惯','到期自动进入那天的待办，不会复制一份记录。')}
 ${plans().map(r=>`<div class="task-row th-row"><div class="task-text"><strong>${esc(r.title)}</strong><small>${esc(frequencyText(r))}${r.habitTime?' · '+esc(r.habitTime):''}${r.habitEnd&&r.habitEnd<clock()?' · 已结束':''}</small></div><div class="th-row-actions">${btn('编辑','th-habit-edit',rid(r)+' aria-label="编辑：'+esc(r.title)+'"')}${btn('删除','delete-record',rid(r)+' aria-label="删除：'+esc(r.title)+'"')}</div></div>`).join('')||'<p class="he-empty">还没设置习惯。可以从每天做的一件小事开始。</p>'}</section>`;
}
function editBox(){
 const r=ed.record||{}, habit=ed.type==='habit', date=heDate(r.habitStart||r.date)||(habit?clock():pickDate());
 const day=new Date(date+'T12:00:00'), freq=r.habitRepeat||(r.id?'once':'daily');
 const select=(name,values,v)=>`<select name="${name}" class="field">${values.map(([k,label])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
 const input=(name,label,type,value,attrs='')=>`<label><span>${label}</span><input class="field" name="${name}" type="${type}" value="${esc(value||'')}" ${attrs}></label>`;
 return `<section class="panel th-panel" id="th-edit"><h2>${r.id?'编辑':'添加'}${habit?'习惯':'待办'}</h2><form id="th-form" class="th-form">
 ${input('title','名称','text',r.title,'required maxlength="120"')}
 <div class="th-fields">${input('date',habit?'开始日期':'安排日期','date',date,'required')}${input('time','时间（选填）','time',habit?r.habitTime:(r.taskTime??r.appointmentTime))}</div>
 ${habit?`<label><span>重复频率</span>${select('frequency',Object.entries(modes),freq)}</label><div class="th-fields"><label id="th-week" ${freq==='weekly'?'':'hidden'}><span>星期几</span>${select('week',weekday.map((x,i)=>[i,x]),r.habitWeekday??day.getDay())}</label><label id="th-month" ${freq==='monthly'?'':'hidden'}><span>几号</span>${select('month',Array.from({length:31},(_,i)=>[i+1,(i+1)+' 日']),r.habitMonthDay??day.getDate())}<small>当月没有这一天时，放到月底。</small></label>${input('end','结束日期（选填）','date',r.habitEnd)}</div>`:''}
 <label><span>备注（选填）</span><textarea class="field" name="notes" rows="2" maxlength="2000">${esc(r.notes||'')}</textarea></label>
 <p role="alert" class="he-error"></p><div class="th-row-actions"><button type="submit" class="btn btn-primary">保存${habit?'习惯':'待办'}</button>${btn('取消','th-cancel')}</div>
 </form></section>`;
}
const pageBefore=renderPage;
renderPage=function(){return currentTasks()?taskPage():currentHabits()?habitsPage():pageBefore()};
const openBefore=openPage;
openPage=function(m,s){ed=null;if(m==='hub'&&s==='tasks')selection=null;return openBefore(m,s)};
const before=actionHandler;
actionHandler=function(a,el){
 if(a==='quick-add'&&currentTasks())a='th-task-new';
 if(a==='quick-add'&&currentHabits())a='th-habit-new';
 if(!a.startsWith('th-'))return before(a,el);
 if(a==='th-prev'||a==='th-next'||a==='th-today'){selection=a==='th-today'?null:shift(pickDate(),a==='th-prev'?-1:1);ed=null;return renderApp();}
 if(a==='th-cancel'){ed=null;return renderApp();}
 if(a==='th-habit-check'){
  const r=plans().find(x=>x.id===el.dataset.id),d=heDate(el.dataset.date);
  if(!r||!d||d>clock()||!happens(r,d)&&!logged(r,d))return renderApp();
  if(!heCommit({...r,habitChecks:{...r.habitChecks,[d]:!logged(r,d)}},r))showToast('没能保存，打卡未修改');
  return renderApp();
 }
 if(!['th-task-new','th-task-edit','th-habit-new','th-habit-edit'].includes(a))return;
 const habit=a.includes('habit'), edit=a.endsWith('edit'), r=(habit?plans():recordsFor('hub','tasks')).find(x=>x.id===el.dataset.id);
 if(edit&&!r)return;
 const target=habit?'habits':'tasks';
 if(habit?!currentHabits():!currentTasks())openPage('hub',target);
 ed={type:habit?'habit':'task',record:r};renderApp();
 document.getElementById('th-edit')?.scrollIntoView({block:'nearest'});
};
document.addEventListener('change',e=>{
 if(e.target.id==='th-day-pick'){const d=heDate(e.target.value);if(d){selection=d;ed=null;renderApp();}}
 if(e.target.name==='frequency'&&e.target.form?.id==='th-form'){
  document.getElementById('th-week').hidden=e.target.value!=='weekly';
  document.getElementById('th-month').hidden=e.target.value!=='monthly';
 }
});
document.addEventListener('submit',e=>{
 const f=e.target;if(f.id!=='th-form'||!ed)return;e.preventDefault();
 const data=new FormData(f), title=heText(data,'title',120), d=heDate(data.get('date')), time=String(data.get('time')||''), end=heDate(data.get('end'));
 if(!title||!d||time&&!timeOK(time)||end&&end<d)return heError(f,'请检查名称、日期和时间。结束日期不能早于开始日期。');
 const old=ed.record,habit=ed.type==='habit',now=new Date().toISOString();
 const r={...old,id:old?.id||uid(),module:old?.module||(habit&&currentHabits()?current.module:'hub'),sub:habit?'habits':'tasks',kind:old?.kind||(habit?'habit':'task'),title,date:d,category:old?.category||(habit?'习惯':'待办'),status:old?.status||'待处理',done:!!old?.done,notes:heText(data,'notes',2000),createdAt:old?.createdAt||now,updatedAt:now};
 if(habit){
  const repeat=String(data.get('frequency')),week=Number(data.get('week')),month=Number(data.get('month'));
  if(!Object.hasOwn(modes,repeat)||!Number.isInteger(week)||week<0||week>6||!Number.isInteger(month)||month<1||month>31)return heError(f,'请选一个有效的重复规则。');
  const checks={...old?.habitChecks};
  if(old?.done&&heDate(old.date)&&!Object.hasOwn(checks,old.date))checks[old.date]=true;
  Object.assign(r,{habitRepeat:repeat,habitStart:d,habitEnd:end||'',habitTime:time,habitWeekday:week,habitMonthDay:month,habitChecks:checks,done:false});
 }else r.taskTime=time;
 if(!heCommit(r,old))return heError(f,'没有保存成功，原记录没改。');
 if(!habit)selection=d;
 ed=null;renderApp();showToast(habit?'习惯已保存':'待办已保存');
});
const renderBefore=renderApp;
renderApp=function(){
 renderBefore();
 if(currentTasks()||currentHabits())document.querySelector('.top-quick-add')?.classList.add('capture-hide-generic');
 if(current.module==='home'){
  const box=document.querySelector('[data-home-widget=tasks] .section-head');
  if(box&&!box.querySelector('[data-action=th-task-new]'))box.insertAdjacentHTML('beforeend',btn('＋ 添加','th-task-new'));
 }
};
window.addEventListener('focus',()=>{const now=clock();if(now!==lastDay){lastDay=now;if(!ed&&todayView())renderApp();}});
renderApp();
})();
