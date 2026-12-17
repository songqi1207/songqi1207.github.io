'use strict';
(() => {
const sub=(m,s)=>current.module===m&&current.sub===s;
const act=(label,a,id='',primary=false)=>heBtn(label,a,id,primary?'btn btn-primary wf-button':'btn btn-soft btn-small wf-button');
const navigate=(label,m,s)=>`<button type="button" class="btn btn-soft btn-small wf-button" data-action="open-sub" data-module="${m}" data-sub="${s}">${label}</button>`;
const note=t=>`<p class="he-empty">${t}</p>`;
const format=value=>esc(value||'');
const field=(k,label,t='text',r={})=>heInput([k,label,t],r);
const error='<p class="he-error he-wide" role="alert"></p>';
const safeLink=u=>/^https?:\/\//i.test(u||'');
const href=(u,label)=>safeLink(u)?`<a class="text-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}</a>`:'';
const data=(f,k,n=1000)=>heText(f,k,n);
const ago=()=>new Date().toISOString();
const softRemove=(r,label='删除')=>`<button type="button" class="text-link fit-delete-link52" data-action="delete-record" data-id="${esc(r.id)}" aria-label="${label}：${esc(r.title)}">${label}</button>`;

const jobs=()=>recordsFor('career','jobs').filter(r=>r.kind==='job');
const ideas=()=>recordsFor('creator','ideas');
const inbox=()=>recordsFor('hub','inbox');
const resume=()=>recordsFor('career','resume');
const states=['收藏','已投递','待面试','已面试','待反馈','Offer','未通过','不再跟进'];
const stages={idea:'灵感',making:'制作中',ready:'待发布',published:'已发布'};
const unfinished=r=>!r.done&&!['Offer','未通过','不再跟进'].includes(r.status);
const dueJobs=()=>jobs().filter(r=>unfinished(r)&&r.nextFollowUp&&r.nextFollowUp<=heDay()).sort((a,b)=>a.nextFollowUp.localeCompare(b.nextFollowUp));
const phase=r=>Object.hasOwn(stages,r.workflowStage)?r.workflowStage:r.status==='已发布'?'published':'idea';
let jobEditor=null,jobMode='summary',interviewIndex=null,creativeEditor=null,inboxEditor=null,fitEditor=null,scheduleEditor=null;
function form(id,fields,label='保存',cancel='wf-cancel'){
 return `<form id="${id}" class="he-form wf-form">${fields}${error}<div class="he-actions he-wide"><button class="btn btn-primary" type="submit">${label}</button>${act('取消',cancel)}</div></form>`;
}
function jobForm(r){
 if(jobMode==='interview'){
  const old=interviewIndex===null?null:r.interviewRounds?.[interviewIndex];
  return form('wf-interview',`<p class="he-wide wf-context">${format(r.company)} · ${format(r.title)}</p>
 ${field('interviewDate','本轮面试日期','date',{interviewDate:old?.date||heDay()})}${field('round','面试轮次',['初试','二面','终面','其他'],old||{})}${field('questions','面试问题与复盘','textarea',{questions:old?.notes||''})}${field('nextFollowUp','下次跟进日期（选填）','date',{nextFollowUp:r.nextFollowUp||''})}`,'保存面试记录');
 }
 const rows=resume(), selected=r.resumeRecordId||'';
 const cv=`<label class="he-field"><span>关联简历（选填）</span><select class="field" name="resumeId"><option value="">不关联</option>${rows.map(x=>`<option value="${esc(x.id)}" ${x.id===selected?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label>`;
 return form('wf-job',field('title','岗位名称','text',r)+field('company','公司','text',r)+field('status','进展',states,{...r,status:states.includes(r.status)?r.status:'收藏'})+field('url','招聘链接（选填）','url',r)+
 (r.id?cv+field('resumeLabel','简历版本备注（选填）','text',r)+field('interviewDate','接下来面试的日期','date',r)+field('nextFollowUp','下次跟进日期','date',r)+field('notes','岗位要求与备注','textarea',r):''),r.id?'保存岗位进展':'收藏岗位');
}
function jobCard(r,follow=false){
 const chosen=resume().find(x=>x.id===r.resumeRecordId);
 return `<article class="wf-card"><div class="he-row"><div><h3>${format(r.title)}</h3><p>${format(r.company)} · ${format(r.status||'收藏')}</p></div>${act(follow?'打开岗位':'更新进展','wf-job-edit',r.id)}</div>
 ${r.nextFollowUp?`<p class="wf-context">跟进：${format(r.nextFollowUp)}${r.nextFollowUp<heDay()&&unfinished(r)?' · 已到期':''}</p>`:''}
 ${!follow?`${r.interviewDate?`<p>面试：${format(r.interviewDate)}</p>`:''}${chosen||r.resumeLabel?`<p>简历：${format(chosen?.title||r.resumeLabel)}${chosen&&r.resumeLabel?' · '+format(r.resumeLabel):''}</p>`:''}${href(r.url,'招聘原链接')}${r.notes?`<details><summary>查看岗位备注</summary><p class="wf-text">${format(r.notes)}</p></details>`:''}
 <div class="he-actions">${act('记录一轮面试','wf-job-interview',r.id)}${act('归档','archive-record','',false).replace('data-value=""','data-id="'+esc(r.id)+'"')}${softRemove(r)}</div>
 ${Array.isArray(r.interviewRounds)&&r.interviewRounds.length?`<details><summary>面试记录 · ${r.interviewRounds.filter(x=>!x.deleted).length} 轮</summary>${r.interviewRounds.map((x,i)=>({x,i})).reverse().map(({x,i})=>`<div class="wf-card"><b>${format(x.date)} · ${format(x.round)}</b>${x.deleted?`<p class="wf-context">已删除</p><button type="button" class="text-link" data-action="wf-round-restore" data-value="${esc(r.id)}" data-index="${i}">恢复</button>`:`<p class="wf-text">${format(x.notes)}</p><div class="wf-entry-actions"><button type="button" class="text-link" data-action="wf-round-edit" data-value="${esc(r.id)}" data-index="${i}">编辑面试</button><button type="button" class="text-link" data-action="wf-round-remove" data-value="${esc(r.id)}" data-index="${i}">删除面试</button></div>`}</div>`).join('')}</details>`:''}`:''}</article>`;
}
function jobsPage(overview){
 const j=jobEditor&&jobEditor!=='new'?jobs().find(r=>r.id===jobEditor):null;
 return pageHeader('求职','','▣',true,!overview?act('收藏岗位','wf-job-new','',true):'')+
 (jobEditor?`<section class="panel wf-panel" id="wf-editor"><h2>${jobEditor==='new'?'收藏岗位':jobMode==='interview'?(interviewIndex===null?'记一轮面试':'编辑面试记录'):'更新岗位进展'}</h2>${jobForm(j||{})}</section>`:'')+
 (overview?`<section class="panel wf-panel"><div class="he-row"><h2>今天该跟进谁</h2>${act('查看全部岗位','wf-job-list')}</div>${dueJobs().map(r=>jobCard(r,true)).join('')||note('今天没有到期的跟进。')}`+
 `</section><section class="panel wf-panel"><h2>接下来的面试</h2>${jobs().filter(r=>unfinished(r)&&r.interviewDate>=heDay()).sort((a,b)=>a.interviewDate.localeCompare(b.interviewDate)).map(r=>jobCard(r,true)+`<p class="wf-context">面试日期：${format(r.interviewDate)}</p>`).join('')||note('没有计划中的面试。')}`+
 `</section>`:`<section class="panel wf-panel"><h2>我的岗位 · ${jobs().length}</h2>${jobs().map(r=>jobCard(r)).join('')||note('先收藏一条岗位，后面都在这一条上更新。')}</section>`);
}
function ideasPage(s,base){
 const rs=ideas(),selected=creativeEditor?rs.find(r=>r.id===creativeEditor):null;
 const list=s==='ideas'?rs:s==='production'?rs.filter(r=>phase(r)==='making'):rs.filter(r=>['ready','published'].includes(phase(r)));
 const actions=s==='ideas'?act('记一个选题','wf-idea-new','',true):'';
 const legacy=s==='ideas'?'':base.replace(/^.*?<section(?=[\s>])/s,'<section').replace(/<form class="quick-inline"[\s\S]*?<\/form>/,'').replace(/<p class="field-error" id="inlineQuickError"[^>]*><\/p>/,'');
 return pageHeader('内容创作','','✧',true,actions)+
 (creativeEditor?`<section class="panel wf-panel" id="wf-editor"><h2>${selected?'编辑这个选题':'记一个选题'}</h2>${form('wf-idea',field('title','选题名称','text',selected||{})+(selected?`<label class="he-field"><span>进度</span><select class="field" name="stage">${Object.entries(stages).map(([v,l])=>`<option value="${v}" ${phase(selected)===v?'selected':''}>${l}</option>`).join('')}</select></label>`+
 field('platform','账号 / 平台（选填）','text',selected)+field('publishDate','计划或实际发布日期（选填）','date',selected)+field('assets','素材链接（选填，一行一个）','textarea',selected)+field('script','脚本 / 正文（选填）','textarea',selected)+field('notes','备注','textarea',selected):''),'保存选题')}</section>`:'')+
 `<section class="panel wf-panel"><div class="he-row"><h2>${s==='ideas'?'选题总表':s==='production'?'正在制作':'待发布与已发布'}</h2>${s!=='ideas'?navigate('回选题总表','creator','ideas'):''}</div>
 ${list.map(r=>`<article class="wf-card"><div class="he-row"><div><h3>${format(r.title)}</h3><p>${stages[phase(r)]}${r.platform?' · '+format(r.platform):''}${r.publishDate?' · '+format(r.publishDate):''}</p></div><div class="wf-entry-actions">${act('编辑','wf-idea-edit',r.id)}${softRemove(r)}</div></div>
 ${r.script||r.assets||r.notes?`<details><summary>查看脚本、素材或备注</summary>${r.script?`<p class="wf-text">${format(r.script)}</p>`:''}${r.assets?String(r.assets).split(/\r?\n/).filter(safeLink).map((u,i)=>href(u,'素材 '+(i+1))).join(' '):''}${r.notes?`<p class="wf-text">${format(r.notes)}</p>`:''}</details>`:''}</article>`).join('')||note('这里显示同一条选题的进度，不用另外新建。')}</section>`+
 (legacy.includes('<section')?`<details class="panel wf-panel"><summary>查看原有${s==='production'?'制作':'发布'}记录</summary>${legacy}</details>`:'');
}
const destinations={tasks:['hub','tasks','task','转为待办'],ideas:['creator','ideas','idea','转为选题'],library:['knowledge','library','knowledge','存入资料库']};
function inboxPage(){
 return pageHeader('收集箱','','⌂',true)+`<section class="panel wf-panel"><h2>先收下，再整理</h2>${quickCapture()}
 ${inbox().map(r=>`<div class="wf-card"><div class="he-row"><div><h3>${format(r.title)}</h3>${href(r.url,'打开原链接')}</div><div class="wf-entry-actions">${act('整理去向','wf-inbox-edit',r.id)}<button type="button" class="text-link" data-action="edit-record" data-id="${esc(r.id)}">编辑</button>${softRemove(r)}</div></div>
 ${inboxEditor===r.id?`<div class="he-actions">${Object.entries(destinations).map(([k,d])=>act(d[3],'wf-inbox-move',k)).join('')}${act('取消','wf-cancel')}</div>`:''}</div>`).join('')||note('暂时没有待整理内容。')}</section>`;
}
function quickCapture(){
 return `<form id="wf-collect" class="quick-inline wf-collect"><input type="text" required maxlength="1000" class="field" name="content" aria-label="收集一句话或链接" placeholder="先记一句话或贴一个链接"><button class="btn btn-primary" type="submit">快速收集</button><p class="he-error" role="alert"></p></form>`;
}
const calendarRows=()=>recordsFor('hub','schedule').sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999'))||String(a.appointmentTime||'').localeCompare(String(b.appointmentTime||'')));
const calFilters={day:'选中日期',month:'本月全部',all:'全部日程'};
let calendarDate=null,calendarFilter='day';
const getCalendarDate=()=>calendarDate||heDay();
const calLocal=(value)=>new Date(value+'T12:00:00');
const calFormat=(date)=>new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'short'}).format(calLocal(date));
function shiftCalendar(months){
 const d=calLocal(getCalendarDate()), day=d.getDate();
 d.setDate(1);d.setMonth(d.getMonth()+months);
 const max=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 d.setDate(Math.min(day,max));calendarDate=isoDate(d);
}
function calendarSheet(rs){
 const selected=getCalendarDate(),dt=calLocal(selected),year=dt.getFullYear(),month=dt.getMonth();
 const blanks=(new Date(year,month,1).getDay()+6)%7,count=new Date(year,month+1,0).getDate();
 const tallies=new Map();for(const r of rs)if(r.date)tallies.set(r.date,(tallies.get(r.date)||0)+1);
 return `<section class="panel wf-panel lg-calendar" aria-label="月历">
 <div class="lg-calendar-head"><div><span class="lg-eyebrow">个人中枢 · 日程</span><h2 aria-live="polite">${year} 年 ${month+1} 月</h2></div>
 <div class="lg-switch" role="group" aria-label="切换月份"><button class="lg-ctl" type="button" aria-label="上个月" data-action="wf-cal-prev">‹</button><button type="button" class="lg-ctl" data-action="wf-cal-today">今天</button><button class="lg-ctl" type="button" aria-label="下个月" data-action="wf-cal-next">›</button></div></div>
 <div class="lg-calendar-grid" role="group" aria-label="${year} 年 ${month+1} 月日期">
 ${[...'一二三四五六日'].map(x=>`<span class="lg-weekday" aria-hidden="true">${x}</span>`).join('')}
 ${'<span aria-hidden="true"></span>'.repeat(blanks)}
 ${Array.from({length:count},(_,i)=>{
  const day=i+1, date=isoDate(new Date(year,month,day,12)),n=tallies.get(date)||0,now=date===heDay(),isSelected=date===selected;
  return `<button type="button" class="lg-day" data-action="wf-cal-day" data-value="${date}" ${now?'aria-current="date"':''} aria-pressed="${isSelected}" tabindex="${isSelected?0:-1}" aria-label="${calFormat(date)}${n?'，'+n+' 条日程':''}"><span>${day}</span>${n?`<i aria-hidden="true"></i>`:''}</button>`;
 }).join('')}</div></section>`;
}
function agenda(){
 const old=calendarRows().find(r=>r.id===scheduleEditor),day=getCalendarDate(),rs=calendarRows();
 const visible=calendarFilter==='day'?rs.filter(r=>r.date===day):calendarFilter==='month'?rs.filter(r=>r.date?.startsWith(day.slice(0,7))):rs;
 const editor=scheduleEditor?`<section class="panel wf-panel lg-editor" id="wf-editor"><h2>${old?'编辑日程':'添加日程'}</h2>${form('wf-agenda',field('title','日程名称','text',old||{})+field('date','日期','date',{date:old?.date||day})+
 field('appointmentTime','开始时间（留空为全天）','time',old||{})+field('notes','地点或备注（选填）','textarea',old||{}),'保存日程')}</section>`:'';
 return pageHeader('日程','','⌂',true)+calendarSheet(rs)+
 `<section class="panel wf-panel lg-agenda"><div class="lg-agenda-head"><div><span class="lg-eyebrow">日程清单 · ${visible.length} 条</span><h2>${calendarFilter==='day'?calFormat(day):calFilters[calendarFilter]}</h2></div>
 <div class="lg-action-group"><button type="button" class="lg-range" data-action="wf-cal-open" aria-haspopup="dialog" aria-controls="lg-range-sheet"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4" stroke-linecap="round"/></svg><span>${calFilters[calendarFilter]}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m7 10 5 5 5-5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <dialog class="lg-sheet" id="lg-range-sheet" aria-labelledby="lg-range-title"><div class="lg-sheet-inner"><header class="lg-sheet-head"><div><span class="lg-eyebrow">日程筛选</span><h2 id="lg-range-title">查看范围</h2></div><button type="button" class="lg-sheet-close" data-action="wf-cal-close" aria-label="关闭查看范围">×</button></header><div class="lg-options" role="group" aria-label="选择日程查看范围">${Object.entries(calFilters).map(([k,v],i)=>`<button class="lg-option" type="button" data-action="wf-cal-filter" data-value="${k}" aria-pressed="${calendarFilter===k}"><span class="lg-option-index" aria-hidden="true">${['日','月','全'][i]}</span><span><b>${v}</b><small>${['只看月历上选的这一天','看当前月历里的所有安排','跨月查找所有日程'][i]}</small></span><span class="lg-option-check" aria-hidden="true">${calendarFilter===k?'✓':''}</span></button>`).join('')}</div></div></dialog>
 ${!scheduleEditor?`<button type="button" class="lg-add" data-action="wf-schedule"><span aria-hidden="true">＋</span> 添加日程</button>`:''}</div></div>
 ${editor}
 ${visible.map(r=>`<article class="wf-card lg-event"><span class="lg-event-time">${format(r.appointmentTime)||(r.date?'全天':'无日期')}</span><div><h3>${format(r.title)}</h3>${calendarFilter!=='day'?'<p>'+format(r.date)+'</p>':''}${r.notes?`<p class="wf-text">${format(r.notes)}</p>`:''}</div><div class="wf-entry-actions">${act('编辑','wf-schedule',r.id)}${softRemove(r)}</div></article>`).join('')||note(calendarFilter==='day'?'这一天还没有日程。':'这个范围内没有日程。')}</section>`;
}
const fitnessTemplates=[
 {name:'肩部',hint:'哑铃 · 推举、侧平举、后束',moves:[
  ['shoulder-press','坐姿哑铃推举',2,8,'BV1Z841187pJ','轻重量起步，推起时不靠挺腰借力。'],
  ['lateral-raise','哑铃侧平举',2,12,'BV1n8411j7uE','肩膀保持放松，抬到能控制的高度，再慢慢放下。'],
  ['reverse-fly','俯身哑铃反向飞鸟',2,12,'BV17y411z7nS','手肘微弯，向两侧打开，不甩动上身。']
 ]},
 {name:'背部',hint:'哑铃或器械 · 划船、下拉',moves:[
  ['row','单臂哑铃划船',2,10,'BV1ij411H773','每侧 10 次，用肘带动，不拧腰。'],
  ['pulldown','高位下拉',2,10,'BV1EG411m7YZ','把手拉向上胸，回程慢一点，不甩身体。']
 ]},
 {name:'臀腿',hint:'自重或哑铃 · 深蹲、臀桥',moves:[
  ['squat','高脚杯深蹲',2,10,'BV1TT4y1p7YR','先用自重熟悉动作，膝盖和脚尖朝同向。'],
  ['bridge','自重臀桥',2,12,'BV1vuxfzrEiY','脚掌踩稳，抬起时不刻意反弓腰。']
 ]},
 {name:'核心',hint:'徒手 · 死虫、鸟狗',moves:[
  ['dead-bug','死虫式',2,6,'BV1wp421S7rm','每侧 6 次，手脚伸到腰部还能保持稳定的位置。'],
  ['bird-dog','鸟狗式',2,6,'BV1Mm421M7WC','每侧 6 次，伸对侧手脚，骨盆尽量别转。']
 ]}
];
let activeFitnessTemplate='肩部',manageFitMoves=false;
const fitHidden=id=>state.fitHiddenActions?.[id]===true;
function fitnessTemplatesPanel(){
 const active=fitnessTemplates.find(x=>x.name===activeFitnessTemplate)||fitnessTemplates[0];
 const shown=manageFitMoves?active.moves:active.moves.filter(x=>!fitHidden(x[0]));
 const hidden=fitnessTemplates.flatMap(g=>g.moves).filter(x=>fitHidden(x[0])).length;
 return `<div class="fit-library48">
 <div class="fit-section-label48"><strong>训练部位</strong><button type="button" class="text-link" data-action="wf-fit-manage" aria-pressed="${manageFitMoves}">${manageFitMoves?'完成整理':'管理动作'+(hidden?' · 已隐藏 '+hidden:'')}</button></div>
 <div class="fit-groups48" role="group" aria-label="训练部位">${fitnessTemplates.map(x=>`<button type="button" data-action="wf-fit-group" data-value="${x.name}" aria-pressed="${active===x}"><strong>${x.name}</strong><small>${x.moves.filter(m=>!fitHidden(m[0])).length} 个动作</small></button>`).join('')}</div>
 <div class="fit-section-label48 fit-library-title48"><h2>${active.name}动作</h2><small>${active.hint.split(' · ')[0]}</small></div>
 <div class="fit-moves48">${shown.map(([id,title,sets,reps,bv,tip])=>`<details class="fit-move48" ${manageFitMoves?'open':''}><summary><strong>${title}</strong><small>${fitHidden(id)?'已隐藏 · ':''}${sets} 组 × ${reps} 次${tip.startsWith('每侧')?' / 侧':''}</small><span aria-hidden="true"></span></summary>
  <div class="fit-move-body48"><p>${tip}</p><div class="fit-move-links48"><a class="btn btn-soft btn-small" href="https://www.bilibili.com/video/${bv}/" target="_blank" rel="noopener noreferrer" aria-label="${title} B 站示范">看示范</a>
  <button type="button" class="btn btn-primary btn-small" data-action="wf-fit-template" data-value="${id}" aria-label="安排${title}">加到清单</button>${manageFitMoves?heBtn(fitHidden(id)?'恢复':'隐藏','wf-fit-hide',id,undefined,'aria-label="'+(fitHidden(id)?'恢复':'隐藏')+title+'"'):''}</div></div></details>`).join('')||note('这一组没有可见动作。可以在「管理动作」恢复。')}</div></div>`;
}
delete views09['health:fitness'];
let fitTab='list',fitDate='';
const selectedFitDate=()=>fitDate||heDay();
function fitCalendar(rows,day){
 const selected=calLocal(day),y=selected.getFullYear(),m=selected.getMonth();
 const offset=(new Date(y,m,1,12).getDay()+6)%7, length=new Date(y,m+1,0,12).getDate(), now=heDay();
 const workoutDays=new Set(rows.map(r=>r.date));
 return `<section class="panel fit-calendar49" aria-label="训练日历">
 <header class="fit-section-label48"><h2>${y} 年 ${m+1} 月</h2><div class="fit-calendar-nav49">
 <button type="button" data-action="wf-fit-month-nav" data-value="-1" aria-label="训练日历上个月">‹</button>
 <button type="button" data-action="wf-fit-date" data-value="today">今天</button>
 <button type="button" data-action="wf-fit-month-nav" data-value="1" aria-label="训练日历下个月">›</button></div></header>
 <div class="fit-calendar-grid49" role="group" aria-label="选择训练日期">
 ${[...'一二三四五六日'].map(x=>`<small aria-hidden="true">${x}</small>`).join('')}${'<span aria-hidden="true"></span>'.repeat(offset)}
 ${Array.from({length},(_,i)=>{const date=isoDate(new Date(y,m,i+1,12)),marked=workoutDays.has(date)||state.dailyIncline?.[date]===true;return `<button type="button" data-action="wf-fit-date" data-value="${date}" aria-label="${date}${marked?'，有训练记录或计划':''}" aria-pressed="${day===date}" ${date===now?'aria-current="date"':''}>${i+1}${marked?'<i aria-hidden="true"></i>':''}</button>`}).join('')}</div></section>`;
}

function inclinePanel(){
 const day=selectedFitDate(),done=state.dailyIncline?.[day]===true,today=day===heDay();
 if(!today&&!done)return '';
 return `<div class="fit-row47" id="wf-daily-incline" data-day="${day}"><div><strong>爬坡</strong><small>每日运动 · ${done?'已打卡':'待打卡'}</small></div>
 ${today?`<button type="button" class="btn btn-soft btn-small" data-action="wf-incline" data-day="${day}" aria-label="爬坡打卡" aria-pressed="${done}">${done?'撤销':'打卡'}</button>`: ''}</div>`;
}
const fitWorkouts=()=>recordsFor('health','fitness').filter(r=>r.kind==='workout');
function fitRow(r,mode){
 const metrics=[r.done?'已完成':r.category||'训练',r.sets?`${r.sets} 组`:'',r.reps?`${r.reps} 次/组`:'',r.load!=null&&r.load!==''?`${r.load} kg`:'',r.minutes?`${r.minutes} 分钟`:''].filter(Boolean).join(' · ');
 return `<div class="fit-row47 fit-record52"><div class="fit-record-content52"><strong>${esc(r.title)}</strong><small>${esc(metrics)}</small></div><div class="fit-record-actions52" role="group" aria-label="${esc(r.title)}的操作">
  ${mode==='today'?act('记录','wf-fit-start',r.id):''}<button class="text-link" type="button" data-action="wf-fit-edit" data-value="${esc(r.id)}" aria-label="编辑：${esc(r.title)}">编辑</button>
  <button class="text-link fit-delete-link52" type="button" data-action="wf-fit-remove" data-value="${esc(r.id)}" aria-label="删除：${esc(r.title)}">删除</button>
 </div></div>`;
}
function confirmFitRemoval(r){
 const previous=document.getElementById('fit-delete52');
 previous?.remove();
 const dialog=document.createElement('dialog');
 dialog.id='fit-delete52';dialog.className='fit-picker47 fit-delete-dialog52';dialog.setAttribute('aria-labelledby','fit-delete-title52');
 dialog.innerHTML=`<div class="fit-picker-head47"><strong id="fit-delete-title52">删除这条训练？</strong></div>
 <p><b>${esc(r.title)}</b>会移入回收站，可恢复。</p>
 <div class="fit-delete-actions52"><button type="button" data-action="wf-fit-remove-cancel" autofocus>取消</button>
 <button type="button" class="fit-confirm52" data-action="wf-fit-remove-confirm" data-value="${esc(r.id)}">删除</button></div>`;
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();
}
function quickCore51(dated){
 const choices=fitnessTemplates.find(g=>g.name==='核心')?.moves.filter(m=>!fitHidden(m[0]))||[];
 if(!choices.length)return '';
 return `<details class="panel fit-fold47 fit-core51"><summary>练核心 <small>按需加入所选日期</small></summary>${choices.map(([id,title,sets,reps,bv])=>{
  const exists=dated.some(r=>r.category==='核心'&&r.title===title);
  return `<div class="fit-row47"><div><strong>${esc(title)}</strong><small>${sets} 组 × 每侧 ${reps} 次 · <a href="https://www.bilibili.com/video/${bv}/" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)} B 站示范">看示范</a></small></div>${exists?'<small class="fit-core-added51">已在清单</small>':heBtn('安排','wf-fit-template',id,undefined,'aria-label="安排'+esc(title)+'"')}</div>`;
 }).join('')}</details>`;
}
function fitnessPanel(){
 const now=heDay(),day=selectedFitDate(),all=recordsFor('health','fitness'),rows=all.filter(r=>r.kind==='workout'),r=rows.find(x=>x.id===fitEditor),dated=rows.filter(x=>x.date===day);
 const incline=inclinePanel(),plannedDay=day>now;
 const imported=all.filter(x=>x.privateImport&&x.kind==='plan');
 const editor=r?`<section class="panel wf-panel" id="wf-editor"><h2>记录 · ${esc(r.title)}</h2>${form('wf-fit',field('date','实际训练日期','date',{date:plannedDay?now:day})+field('sets','组数','number',r)+field('reps','每组次数','number',r)+field('load','负重 kg（选填）','text',r)+field('minutes','训练分钟','number',r)+field('notes','训练感受（选填）','textarea',r),'完成并保存')}</section>`:'';
 return fitCalendar(rows,day)+`<section class="panel wf-panel fit-list47"><header class="fit-section-label48"><div><h2>${day===now?'今天的清单':calFormat(day)+'的清单'}</h2><small>${dated.length+(incline?1:0)} 项</small></div>${act('添加训练','wf-fit-plan')}</header>${incline}${dated.map(x=>fitRow(x,x.done?'past':plannedDay?'future':'today')).join('')||(!incline?note('这天没有训练安排或记录。'):'')}</section>`
  +editor+quickCore51(dated)+(imported.length?`<details class="panel fit-fold47"><summary>原有训练规划 <small>${imported.length}</small></summary>${imported.map(recordCard).join('')}</details>`:'')
  +`<div class="fit-quiet47">${plannedDay?'':act('补记训练','wf-fit-log')}${navigate('身体变化','health','body')}</div>`;
}
function fitnessPage(){
 const nav=`<nav class="fit-nav48" aria-label="健身模块">${[['list','训练清单'],['moves','动作库']].map(([id,name])=>`<button type="button" data-action="wf-fit-tab" data-value="${id}" aria-pressed="${fitTab===id}">${name}</button>`).join('')}</nav>`;
 return pageHeader('健身','','✿',true)+nav+(fitTab==='list'?fitnessPanel():fitnessTemplatesPanel());
}
let fitPickerMonth=null;
const fitPickerName=input=>({category:'训练部位',status:'记录类型',intensity:'训练强度',date:input.form?.id==='wf-fit'?'实际训练日期':'日期'}[input.name]||'选择');
function installFitPickers(page){
 for(const form of page.querySelectorAll('#specialForm12,#wf-fit')){
  for(const input of form.querySelectorAll('select[name=category],select[name=status],select[name=intensity],input[type=date]')){
   if(input.dataset.fitPicker)continue;
   const name=fitPickerName(input);
   input.dataset.fitPicker=input.name;input.hidden=true;input.tabIndex=-1;
   const trigger=document.createElement('button');
   trigger.type='button';trigger.className='field fit-trigger47';trigger.dataset.action='wf-fit-picker';trigger.dataset.value=input.name;
   trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-label',name+'：'+fitPickerLabel(input));trigger.textContent=fitPickerLabel(input);
   input.after(trigger);
  }
 }
}
function fitPickerLabel(input){
 return input.type==='date'?(input.value?fmtDate(input.value):'选日期'):(input.selectedOptions[0]?.textContent||'请选择');
}
function fitPickerContents(d){
 const input=d.fitInput;
 const title=fitPickerName(input);
 let body='';
 const opt=(label,value,action='wf-fit-pick',active=false,cls='')=>`<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}" aria-pressed="${active}">${esc(label)}</button>`;
 if(input.type==='date'){
  const first=fitPickerMonth, y=first.getFullYear(),m=first.getMonth(),offset=(first.getDay()+6)%7,count=new Date(y,m+1,0).getDate(),today=heDay();
  body=`<div class="fit-calendar-head47">${opt('‹','-1','wf-fit-month')}<strong>${y} 年 ${m+1} 月</strong>${opt('›','1','wf-fit-month')}</div>
  <div class="fit-cal47">${[...'一二三四五六日'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:count},(_,i)=>{const date=isoDate(new Date(y,m,i+1,12));return opt(String(i+1),date,'wf-fit-pick',date===input.value,date===today?'is-today47':'')}).join('')}</div><div class="fit-picker-foot47">${opt('今天',today)}</div>`;
 }else body=`<div class="fit-choice47">${[...input.options].map(o=>opt(o.textContent,o.value,'wf-fit-pick',o.selected)).join('')}</div>`;
 d.innerHTML=`<div class="fit-picker-head47"><strong id="fit-picker-title47">${esc(title)}</strong><button type="button" data-action="wf-fit-close" aria-label="关闭选择器">×</button></div>${body}`;
}
function openFitPicker(el){
 const input=el.previousElementSibling;
 if(!input?.dataset.fitPicker)return;
 const date=heDate(input.value)||heDay();fitPickerMonth=new Date(Number(date.slice(0,4)),Number(date.slice(5,7))-1,1,12);
 const d=document.createElement('dialog');d.className='fit-picker47';d.id='fit-picker47';d.setAttribute('aria-labelledby','fit-picker-title47');d.fitInput=input;
 fitPickerContents(d);document.body.append(d);
 d.addEventListener('close',()=>{d.remove();if(el.isConnected)el.focus({preventScroll:true})},{once:true});
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 d.showModal();
 (d.querySelector('[data-action="wf-fit-pick"][aria-pressed=true]')||d.querySelector('button'))?.focus({preventScroll:true});
}
const priorPage=renderPage;
renderPage=function(){
 if(sub('health','fitness'))return fitnessPage();
 if(sub('career','jobs')&&routeToken10()!=='jobs@questions')return jobsPage(routeToken10()!=='jobs@positions');
 if(sub('hub','inbox'))return inboxPage();
 const html=priorPage();
 if(current.module==='creator'&&['ideas','production','publishing'].includes(current.sub))return ideasPage(current.sub,html);
 if(sub('hub','schedule'))return agenda();
 if(current.module==='archive'||sub('finance','review'))return html.replace(/<form class="quick-inline" id="inlineQuickForm"[\s\S]*?<\/form>/,'').replace(/<p class="field-error" id="inlineQuickError"[^>]*><\/p>/,'').replace(/<button[^>]*data-action="quick-add"[^>]*>[^<]*<\/button>/g,'');
 return html;
};
const priorComposer=composerDef;
composerDef=function(){
 if(sub('creator','ideas')||sub('career','jobs')||sub('health','fitness')||sub('finance','ledger'))return null;
 return priorComposer();
};
function insertNear(page,html){const anchor=page.querySelector('.route-nav10,.compact-tabs09,.page-head');if(anchor)anchor.insertAdjacentHTML('afterend',html);else page.insertAdjacentHTML('afterbegin',html);}
const priorApp=renderApp;
renderApp=function(){
 priorApp();const page=document.getElementById('page');if(!page)return;
 const main=page.querySelector('.page-head');
 if(current.module==='home'){
  const base=page.querySelector('.home-greeting09');base?.insertAdjacentHTML('afterend',`<section class="panel wf-panel wf-home"><div class="he-row"><h2>随手收下</h2>${navigate('打开收集箱','hub','inbox')}</div>${quickCapture()}</section>`+
  (dueJobs().length?`<section class="panel wf-panel"><h2>今天该跟进谁</h2>${dueJobs().slice(0,3).map(r=>jobCard(r,true)).join('')}</section>`:''));
 }
 if(sub('health','fitness'))installFitPickers(page);
 if(sub('health','supplements')){if(suppTab12!=='plans')main?.querySelector('[data-action="supp-add12"]')?.remove();else{const h=main?.querySelector('[data-action="supp-add12"]');if(h)h.remove();const b=page.querySelector('section .section-head [data-action="supp-add12"]');if(b)b.textContent='建立服用计划';}}
 if(sub('health','nutrition')){for(const e of page.querySelectorAll('[data-value=meal],[data-value=water]'))e.textContent=e.dataset.value==='meal'?'记一餐':'喝水';}
 if(sub('finance','budget')){
  const adjust=main?.querySelector('[data-action="edit-budget"]');if(adjust)adjust.textContent='调整预算';
  for(const [i,row] of [...page.querySelectorAll('.budget-row')].entries()){
   const b=state.budgets?.[i];if(b)row.insertAdjacentHTML('beforeend',`<div class="wf-action">${act('在这个分类记一笔','wf-expense',String(i))}</div>`);
  }
 }
 if(sub('finance','ledger')&&!main?.querySelector('[data-value=expense]')&&!main?.querySelector('[data-action=quick-expense]'))main?.insertAdjacentHTML('beforeend',act('记一笔','wf-expense','',true));
 if(sub('finance','ledger')||sub('finance','budget')){const amt=document.querySelector('#specialForm12 [name=amount]');if(amt){const holder=amt.closest('label');holder?.parentElement.prepend(holder);}}
 if(current.module==='archive'||sub('finance','review'))main?.querySelector('[data-action="quick-add"]')?.remove();
 const suppress=current.module==='home'||current.module==='archive'||current.module==='creator'&&['ideas','production','publishing'].includes(current.sub)||sub('hub','inbox')||sub('hub','schedule')||sub('career','jobs')||current.module==='health'&&['fitness','nutrition','supplements'].includes(current.sub)||current.module==='finance'&&['budget','review','ledger'].includes(current.sub);
 if(suppress)document.querySelector('.top-quick-add')?.classList.add('capture-hide-generic');
};
function refreshInclineDate(){
 const p=document.querySelector('#wf-daily-incline');
 if(p&&!fitDate&&p.dataset.day!==heDay()&&!specialEditor12&&!fitEditor)renderApp();
}
window.addEventListener('focus',refreshInclineDate);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshInclineDate();});
const priorOpen=openPage;
openPage=function(m,s){jobEditor=null;creativeEditor=null;inboxEditor=null;fitEditor=null;scheduleEditor=null;return priorOpen(m,s);};
const focusEditor=()=>{document.getElementById('wf-editor')?.scrollIntoView({block:'nearest'});document.querySelector('#wf-editor input')?.focus({preventScroll:true});};
const priorAct=actionHandler;
actionHandler=function(a,el){
 if(!a.startsWith('wf-'))return priorAct(a,el);
 const v=el.dataset.value;
 if(a==='wf-cancel'){jobEditor=creativeEditor=inboxEditor=fitEditor=scheduleEditor=null;return renderApp();}
 if(a==='wf-job-list'){viewState09['career:jobs']='positions';return openPage('career','jobs');}
 if(['wf-round-remove','wf-round-restore'].includes(a)){
  const job=jobs().find(r=>r.id===v),i=Number(el.dataset.index);
  const old=job?.interviewRounds?.[i],removing=a==='wf-round-remove';
  if(!old||!Number.isInteger(i)||Boolean(old.deleted)===removing)return;
  const rounds=job.interviewRounds.map((x,k)=>k===i?{...x,deleted:removing}:x);
  if(!heCommit({...job,interviewRounds:rounds,updatedAt:ago()},job))return showToast('未保存，面试记录未改变');
  renderApp();showToast(removing?'已删除，可在面试记录里恢复':'面试记录已恢复');return;
 }
 if(['wf-job-edit','wf-job-interview','wf-round-edit'].includes(a)){
  const job=jobs().find(r=>r.id===v),i=Number(el.dataset.index);
  if(!job||a==='wf-round-edit'&&(!Number.isInteger(i)||!job.interviewRounds?.[i]||job.interviewRounds[i].deleted))return;
  if(!sub('career','jobs')||routeToken10()!=='jobs@positions'){viewState09['career:jobs']='positions';openPage('career','jobs');}
  jobEditor=v;jobMode=a==='wf-job-edit'?'summary':'interview';interviewIndex=a==='wf-round-edit'?i:null;renderApp();return focusEditor();
 }
 if(a==='wf-job-new'){jobEditor='new';jobMode='summary';renderApp();return focusEditor();}
 if(a==='wf-idea-new'||a==='wf-idea-edit'){creativeEditor=a==='wf-idea-new'?'new':v;renderApp();return focusEditor();}
 if(a==='wf-inbox-edit'){inboxEditor=v;return renderApp();}
 if(a==='wf-inbox-move'){
  const r=inbox().find(x=>x.id===inboxEditor),dest=destinations[v];if(!r||!dest)return;
  const [module,sub,kind,label]=dest;
  if(!heCommit({...r,module,sub,kind,category:getSub(module,sub)?.[1]||'记录',status:sub==='ideas'?'待创作':'待处理',updatedAt:ago()},r))return showToast('未保存，原记录仍在收集箱');
  inboxEditor=null;renderApp();showToast('已'+label);return;
 }
 if(a==='wf-fit-date'||a==='wf-fit-month-nav'){
  if(!sub('health','fitness'))return;
  if(a==='wf-fit-date'){if(v!=='today'&&!heDate(v))return;fitDate=v==='today'?'':v;}
  else{if(!['-1','1'].includes(v))return;const d=calLocal(selectedFitDate());d.setDate(1);d.setMonth(d.getMonth()+Number(v));fitDate=isoDate(d);}
  fitEditor=null;specialEditor12=null;renderApp();
  document.querySelector('[data-action="wf-fit-date"][aria-pressed=true]')?.focus({preventScroll:true});
  return;
 }
 if(a==='wf-fit-manage'){manageFitMoves=!manageFitMoves;renderApp();document.querySelector('[data-action="wf-fit-manage"]')?.focus({preventScroll:true});return;}
 if(a==='wf-fit-hide'){
  if(!manageFitMoves||!fitnessTemplates.some(g=>g.moves.some(m=>m[0]===v)))return;
  const prev=state.fitHiddenActions;const next={...prev};if(next[v])delete next[v];else next[v]=true;state.fitHiddenActions=next;
  if(!saveState()){state.fitHiddenActions=prev;return showToast('未保存，请重试');}
  renderApp();document.querySelector('[data-action="wf-fit-hide"][data-value="'+v+'"]')?.focus({preventScroll:true});return;
 }
 if(a==='wf-fit-tab'){
  if(!sub('health','fitness')||!['list','moves'].includes(v))return;
  fitTab=v;fitEditor=null;specialEditor12=null;renderApp();
  document.querySelector('[data-action="wf-fit-tab"][aria-pressed=true]')?.focus({preventScroll:true});
  return;
 }
 if(a==='wf-fit-picker'){if(sub('health','fitness'))openFitPicker(el);return;}
 if(['wf-fit-close','wf-fit-month','wf-fit-pick'].includes(a)){
  const d=el.closest('#fit-picker47');if(!d?.open)return;
  if(a==='wf-fit-close'){d.close();return;}
  if(a==='wf-fit-month'){if(!['-1','1'].includes(v))return;fitPickerMonth.setMonth(fitPickerMonth.getMonth()+Number(v));fitPickerContents(d);d.querySelector('[data-action="wf-fit-month"][data-value="'+v+'"]')?.focus();return;}
  const input=d.fitInput,trigger=input.nextElementSibling;
  input.value=v;trigger.textContent=fitPickerLabel(input);
  const label=fitPickerName(input);
  trigger.setAttribute('aria-label',label+'：'+fitPickerLabel(input));d.close();return;
 }
 if(a==='wf-incline'){
  if(!sub('health','fitness'))return;
  const day=heDay(),before=state.dailyIncline;
  if(el.dataset.day!==day){renderApp();return;}
  const next={...before};
  const done=next[day]!==true;
  if(done)next[day]=true;else delete next[day];
  state.dailyIncline=next;
  if(!saveState()){state.dailyIncline=before;return showToast('爬坡打卡没保存，请重试');}
  renderApp();
  document.querySelector('[data-action="wf-incline"]')?.focus({preventScroll:true});
  return;
 }
 if(a==='wf-fit-group'){
  if(!sub('health','fitness')||!fitnessTemplates.some(g=>g.name===v))return;
  activeFitnessTemplate=v;renderApp();
  document.querySelector('[data-action="wf-fit-group"][aria-pressed=true]')?.focus({preventScroll:true});
  return;
 }
 if(a==='wf-fit-template'){
  if(!sub('health','fitness'))return;
  const group=fitnessTemplates.find(g=>g.moves.some(x=>x[0]===v)), move=group?.moves.find(x=>x[0]===v);
  if(!move)return;
  const [,title,sets,reps,,tip]=move;
  startSpecial12('fitness',{title,category:group.name,sets,reps,notes:tip.startsWith('每侧')?'次数按每侧记录。':'',status:'计划中',date:selectedFitDate()});
  return;
 }
 if(a==='wf-fit-remove-cancel'){document.getElementById('fit-delete52')?.close();return;}
 if(['wf-fit-start','wf-fit-edit','wf-fit-remove','wf-fit-remove-confirm'].includes(a)){
  if(!sub('health','fitness'))return;
  const r=fitWorkouts().find(x=>x.id===v);
  if(!r)return;
  if(a==='wf-fit-start'){fitEditor=v;renderApp();return focusEditor();}
  if(a==='wf-fit-edit'){fitEditor=null;return startSpecial12('fitness',r);}
  if(a==='wf-fit-remove'){confirmFitRemoval(r);return;}
  const dialog=document.getElementById('fit-delete52');
  if(!dialog?.open||!dialog.contains(el))return;
  if(!heCommit({...r,deleted:true,archived:true,updatedAt:ago()},r)){dialog.close();return showToast('没能删除，原训练已保留');}
  if(fitEditor===r.id)fitEditor=null;
  if(specialEditor12?.record?.id===r.id)specialEditor12=null;
  dialog.close();renderApp();
  document.querySelector('[data-action="wf-fit-plan"]')?.focus({preventScroll:true});
  showToast('训练已移到回收站');return;
 }
 if(a==='wf-fit-plan'||a==='wf-fit-log'){const plan=a==='wf-fit-plan';startSpecial12('fitness',{status:plan?'计划中':'已完成',date:selectedFitDate()});return;}
 if(a==='wf-expense'){
  const cat=v===''?'':state.budgets?.[Number(v)]?.name||'';
  startSpecial12('expense',{date:heDay(),category:cat});document.querySelector('#specialForm12 [name=amount]')?.focus({preventScroll:true});return;
 }
 if(a==='wf-schedule'){scheduleEditor=v||'new';renderApp();return focusEditor();}
 if(a==='wf-cal-open'){const d=document.getElementById('lg-range-sheet');if(d&&!d.open){d.showModal();d.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});}return;}
 if(a==='wf-cal-close'){document.getElementById('lg-range-sheet')?.close();return;}
 if(['wf-cal-prev','wf-cal-next','wf-cal-today','wf-cal-day','wf-cal-filter'].includes(a)){
  if(!sub('hub','schedule'))return;
  if(a==='wf-cal-filter'&&Object.hasOwn(calFilters,v))calendarFilter=v;
  if(a==='wf-cal-day'&&heDate(v)){calendarDate=v;calendarFilter='day';}
  if(a==='wf-cal-today'){calendarDate=heDay();calendarFilter='day';}
  if(a==='wf-cal-prev'||a==='wf-cal-next'){shiftCalendar(a==='wf-cal-prev'?-1:1);if(calendarFilter==='all')calendarFilter='month';}
  renderApp();
  document.querySelector(a==='wf-cal-day'?'.lg-day[aria-pressed=true]':a==='wf-cal-filter'?'.lg-range':'[data-action="'+a+'"]')?.focus({preventScroll:true});
  return;
 }
};
const priorSpecialSave=saveSpecial12;
saveSpecial12=function(form){
 const id=specialEditor12?.type==='fitness'&&specialEditor12.record?.id;
 if(!id)return priorSpecialSave(form);
 const previous=fitWorkouts().find(r=>r.id===id)?.date;
 priorSpecialSave(form);
 if(!specialEditor12&&sub('health','fitness')){
  const edited=fitWorkouts().find(r=>r.id===id);
  if(edited?.date&&edited.date!==previous){fitDate=edited.date;renderApp();}
 }
};
document.addEventListener('submit',e=>{
 const f=e.target;
 if(!['wf-job','wf-interview','wf-idea','wf-fit','wf-collect','wf-agenda'].includes(f.id))return;
 e.preventDefault();const d=new FormData(f), title=data(d,'title',120),now=ago();
 let old=null,r,feedback='已保存';
 if(f.id==='wf-collect'){
  const content=data(d,'content',1000);if(!content)return heError(f,'先写一句话或贴一个链接。');
  r={id:uid(),module:'hub',sub:'inbox',kind:'record',category:'收集箱',title:content.slice(0,120),notes:content.length>120?content:'',url:safeLink(content)&&! /\s/.test(content)?content:'',date:heDay(),done:false,status:'待整理',createdAt:now,updatedAt:now};feedback='已收进收集箱';
 }else if(f.id==='wf-agenda'){
  old=calendarRows().find(x=>x.id===scheduleEditor);
  const date=heDate(d.get('date')),appointmentTime=data(d,'appointmentTime',5);
  if(!title||!date||appointmentTime&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(appointmentTime))return heError(f,'请填写日程名称和日期，时间可留空。');
  r={...old,id:old?.id||uid(),module:'hub',sub:'schedule',kind:old?.kind||'record',category:'日程',date,appointmentTime,title,notes:data(d,'notes',5000),status:old?.status||'计划中',done:old?.done||false,updatedAt:now};
 }else if(f.id==='wf-job'||f.id==='wf-interview'){
  old=jobs().find(x=>x.id===jobEditor);
  if(f.id==='wf-interview'){
   if(!old)return;
   const date=heDate(d.get('interviewDate')),round=data(d,'round',12);
   if(!date||date>heDay()||!round)return heError(f,'请选择今天或更早的面试日期和轮次。');
   const rounds=Array.isArray(old.interviewRounds)?old.interviewRounds:[];
   if(interviewIndex!==null&&(!rounds[interviewIndex]||rounds[interviewIndex].deleted))return heError(f,'该面试记录已不存在。');
   const entry={date,round,notes:data(d,'questions',5000)};
   r={...old,interviewRounds:interviewIndex===null?[...rounds,entry]:rounds.map((x,i)=>i===interviewIndex?{...x,...entry}:x),status:interviewIndex===null?'已面试':old.status,interviewDate:interviewIndex===null&&old.interviewDate===date?'':old.interviewDate,nextFollowUp:heDate(d.get('nextFollowUp')),updatedAt:now};
  }else{
   const company=data(d,'company',120),url=data(d,'url',1000),status=data(d,'status',12);
   if(!title||!company)return heError(f,'请填写公司和岗位名称。');
   if(url&&!safeLink(url))return heError(f,'招聘链接应以 https:// 或 http:// 开头。');
   r={...old,id:old?.id||uid(),module:'career',sub:'jobs',kind:'job',category:'投递岗位',title,company,url,status:states.includes(status)?status:'收藏',date:old?.date||heDay(),done:['Offer','未通过','不再跟进'].includes(status),updatedAt:now};
   if(old)Object.assign(r,{interviewDate:heDate(d.get('interviewDate')),nextFollowUp:heDate(d.get('nextFollowUp')),resumeRecordId:resume().find(x=>x.id===d.get('resumeId'))?.id||'',resumeLabel:data(d,'resumeLabel',200),notes:data(d,'notes',5000)});
  }
 }else if(f.id==='wf-idea'){
  old=ideas().find(x=>x.id===creativeEditor);
  if(!title)return heError(f,'先填一个选题名称。');
  const st=data(d,'stage',12);
  r={...old,id:old?.id||uid(),module:'creator',sub:'ideas',kind:'idea',category:'选题',title,date:old?.date||heDay(),workflowStage:Object.hasOwn(stages,st)?st:old?phase(old):'idea',updatedAt:now};
  r.status=stages[r.workflowStage];r.done=r.workflowStage==='published';
  if(old)Object.assign(r,{platform:data(d,'platform',120),publishDate:heDate(d.get('publishDate')),assets:data(d,'assets',5000),script:data(d,'script',5000),notes:data(d,'notes',5000)});
 }else{
  old=recordsFor('health','fitness').find(x=>x.id===fitEditor);
  if(!old)return;
  const num=k=>data(d,k,12)===''?null:Number(d.get(k));
  const date=heDate(d.get('date')),sets=num('sets'),reps=num('reps'),minutes=num('minutes'),load=num('load');
  if(!date||date>heDay()||[sets,reps,minutes].some(x=>x!==null&&(!Number.isInteger(x)||x<1))||(!sets&&!reps&&!minutes)||load!==null&&(!Number.isFinite(load)||load<0))
   return heError(f,'填有效日期和实际组数、次数或分钟；负重可留空。');
  r={...old,date,plannedDate:old.plannedDate||old.date,sets,reps,minutes,load,notes:data(d,'notes',5000),done:true,status:'已完成',updatedAt:now};
 }
 if(!heCommit(r,old))return heError(f,'没能保存，原记录未修改。');
 if(f.id==='wf-agenda'){calendarDate=r.date;calendarFilter='day';}
 if(f.id==='wf-fit')fitDate=r.date;
 jobEditor=creativeEditor=fitEditor=scheduleEditor=null;renderApp();showToast(feedback);
});
document.addEventListener('click',e=>{const popup=document.getElementById('lg-range-sheet');if(!popup?.open||e.target!==popup)return;const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close();});
document.addEventListener('keydown',e=>{
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
 if(step==null||!e.target.matches('.lg-day'))return;
 const d=calLocal(e.target.dataset.value);d.setDate(d.getDate()+step);
 e.preventDefault();calendarDate=isoDate(d);calendarFilter='day';renderApp();document.querySelector('.lg-day[aria-pressed=true]')?.focus({preventScroll:true});
});
const aliases={schedule:['hub','schedule'],jobs:['career','jobs'],creator:['creator','ideas'],inbox:['hub','inbox'],fitness:['health','fitness'],budget:['finance','budget'],supplements:['health','supplements'],nutrition:['health','nutrition']};
function fromHash(){const key=location.hash.slice(1);if(!Object.hasOwn(aliases,key))return;if(key==='jobs')viewState09['career:jobs']='positions';openPage(...aliases[key]);}
window.addEventListener('hashchange',fromHash);if(Object.hasOwn(aliases,location.hash.slice(1)))fromHash();else renderApp();
})();
