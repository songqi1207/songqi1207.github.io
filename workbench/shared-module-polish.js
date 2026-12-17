'use strict';
(() => {
const q=(root,s)=>root.querySelector(s);
const qa=(root,s)=>[...root.querySelectorAll(s)];
const tag=(name,cls='',label='')=>{const e=document.createElement(name);if(cls)e.className=cls;if(label)e.textContent=label;return e};
const currentIn=(mod,sub)=>current.module===mod&&(sub===undefined||current.sub===sub);
const iso=value=>/^\d{4}-\d{2}-\d{2}$/.test(String(value||''))&&Number.isFinite(Date.parse(value));
const shortDate=value=>iso(value)?value.slice(5).replace('-','月')+'日':'';
const localKey=()=>current.module+':'+(current.sub||'')+(currentIn('archive','all')?':'+(viewState09['archive:all']||''):'');
const controls=new Map();
const getLocal=()=>{const key=localKey();if(!controls.has(key))controls.set(key,{value:'全部',query:'',pick:'全部'});return controls.get(key)};
const mainAction=button=>{if(!button)return;button.classList.remove('btn-soft');button.classList.add('btn-primary','smp-main-action')};
const rowText=(row,record)=>[record?.title,record?.category,record?.notes,record?.company,record?.familyDetail,record?.platform,row.textContent].filter(Boolean).join(' ').toLocaleLowerCase();
function detailsOf(label,...children){
 const d=tag('details','smp-details');d.append(tag('summary','',label),...children.filter(Boolean));return d;
}
function stateFilters(place,items,map,name){
 if(!items.length)return;
 const pivot=getLocal(),counts=new Map();
 for(const item of items){const v=map(item);counts.set(v,(counts.get(v)||0)+1)}
 const choices=[['全部',items.length],...[...counts].filter(([v])=>v!=='全部')];
 if(items.length<6||choices.length<3){pivot.value='全部';return;}
 if(!choices.some(([v])=>v===pivot.value))pivot.value='全部';
 const wrapper=tag('div','smp-segment smp-state-filter');wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label',name);
 const live=tag('p','smp-filter-count');live.setAttribute('role','status');
 const buttons=choices.map(([v,total])=>{
  const button=tag('button','',v);button.type='button';button.append(tag('span','smp-count',''+total));
  button.addEventListener('click',()=>{pivot.value=v;apply()});return button;
 });
 function apply(){let n=0;items.forEach(row=>{row.hidden=pivot.value!=='全部'&&map(row)!==pivot.value;if(!row.hidden)n++});
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(choices[i][0]===pivot.value)));
  live.textContent=n===items.length?'':'显示 '+n+' 项';
 }
 wrapper.append(...buttons);const fold=detailsOf('筛选',wrapper,live);fold.classList.add('smp-filter-fold');fold.open=pivot.value!=='全部';place.after(fold);apply();
}
function recordMap(){return new Map(allRecords().map(r=>[r.id,r]))}
function cardStatus(p,status){
 const span=tag('span','smp-status',status);
 if(/Offer|已发布|已完成|已服用/.test(status))span.dataset.tone='done';
 else if(/待面试|待发布|待反馈|制作中/.test(status))span.dataset.tone='active';
 p.append(span);
}
function jobCards(page){
 if(routeToken10()==='jobs@questions')return;
 const byId=recordMap(),today=heDay(),list=[];
 for(const card of qa(page,'.wf-card')){
  const primary=q(card,':scope > .he-row > [data-action="wf-job-edit"]');
  if(!primary)continue;
  const r=byId.get(primary.dataset.value);if(!r)continue;
  const head=primary.parentElement,main=q(head,':scope > div'),p=q(main,'p');
  const status=r.status||'收藏';const settled=['Offer','未通过','不再跟进','结束'].includes(status)||r.done;
  if(p){p.textContent='';if(r.company)p.append(tag('span','smp-secondary',r.company));cardStatus(p,status);p.classList.add('smp-card-meta')}
  const isOverview=primary.textContent==='打开岗位';
  const interview=q(card,'[data-action="wf-job-interview"]');
  const oldContext=qa(card,':scope > p').filter(x=>/^(跟进|面试)：/.test(x.textContent));
  const line=tag('p','smp-milestone');
  if(!settled){
   const events=[['面试',r.interviewDate],['跟进',r.nextFollowUp]].filter(([,d])=>iso(d)).sort((a,b)=>a[1].localeCompare(b[1]));
   const item=isOverview?(oldContext.length&&iso(r.nextFollowUp)?['跟进',r.nextFollowUp]:iso(r.interviewDate)?['面试',r.interviewDate]:null):events.find(([l,d])=>l==='跟进'&&d<=today)||events.find(([,d])=>d>=today);
   if(item){const [type,date]=item;line.textContent=type+' · '+shortDate(date)+(type==='跟进'&&date<today?' · 已到期':type==='面试'&&date===today?' · 今天':'');line.dataset.tone=type==='跟进'&&date<today?'late':'active';}
   else if(!isOverview)line.textContent=(status==='收藏'?'下一步 · 确认投递':status==='已面试'?'下一步 · 记反馈或约跟进':'下一步 · 安排跟进');
  }
  if(isOverview){
   const after=card.nextElementSibling;
   if(after?.matches('p.wf-context')&&/^面试日期：/.test(after.textContent)){if(iso(r.interviewDate)){line.textContent='面试 · '+shortDate(r.interviewDate)+(r.interviewDate===today?' · 今天':'');line.dataset.tone='active'}after.remove()}
  }
  if(line.textContent)head.after(line);
  let detailsButton=primary;
  if(!isOverview&&interview&&!settled&&(status==='待面试'&&iso(r.interviewDate)&&r.interviewDate<=today||status==='已面试'&&!(r.interviewRounds||[]).length)){
   const replacement=interview.cloneNode(true);replacement.textContent='记面试';primary.replaceWith(replacement);detailsButton=replacement;
   const actions=interview.closest('.he-actions');interview.remove();actions?.prepend(primary);primary.textContent='编辑岗位';
  }else if(isOverview){
   primary.textContent='打开记录';
  }else {
   primary.textContent=settled?'查看记录':status==='收藏'?'更新进展':status==='待面试'?'查看面试安排':'更新跟进';
  }
  card.classList.add('smp-flow-card');card.dataset.smpStatus=status;mainAction(detailsButton);
  const extra=qa(card,':scope > p:not(.smp-milestone), :scope > a, :scope > details, :scope > .he-actions');
  if(extra.length)card.append(detailsOf('岗位详情',...extra));
  if(!isOverview)list.push(card);
 }
 if(list.length){const h=q(list[0].parentElement,'h2');if(h)stateFilters(h,list,row=>row.dataset.smpStatus,'筛选岗位进展')}
}
function creativeCards(page){
 const byId=recordMap();
 const labels={idea:'灵感',making:'制作中',ready:'待发布',published:'已发布'};
 const next={idea:'整理选题',making:'继续制作',ready:'编辑发布安排',published:'回看选题'};
 const cards=[];
 for(const item of qa(page,'.wf-card')){
  const button=q(item,':scope > .he-row > [data-action="wf-idea-edit"]');
  if(!button)continue;
  const r=byId.get(button.dataset.value);if(!r)continue;
  const stage=Object.hasOwn(labels,r.workflowStage)?r.workflowStage:r.status==='已发布'?'published':'idea';
  const p=q(button.parentElement,'p');
  if(p){p.textContent='';p.classList.add('smp-card-meta');cardStatus(p,labels[stage]);if(r.platform)p.append(tag('span','smp-secondary',r.platform));if(iso(r.publishDate))p.append(tag('span','smp-secondary',shortDate(r.publishDate)))}
  item.classList.add('smp-flow-card');item.dataset.smpStatus=labels[stage];
  button.textContent=next[stage];mainAction(button);
  const summary=q(item,':scope > details > summary');if(summary)summary.textContent='脚本与素材';cards.push(item);
 }
 if(currentIn('creator','ideas')&&cards.length){const h=q(cards[0].parentElement,':scope > .he-row');if(h)stateFilters(h,cards,row=>row.dataset.smpStatus,'筛选选题阶段')}
}
function localFind(page,byId,selector,filterLabel,searchLabel,classifier){
 const root=q(page,selector);if(!root)return;
 const rows=qa(root,':scope > .record-card,:scope > .knowledge-card,:scope > .timeline-item');
 const records=rows.map(row=>{const marker=q(row,'[data-id]');return {row,r:byId.get(marker?.dataset.id),limited:row.classList.contains('compact-hide09')}});
 const pivot=getLocal();
 if(!rows.length||(currentIn('finance','ledger')&&rows.length<7)){pivot.query='';pivot.pick='全部';return;}
 const options=['全部',...new Set(records.map(({r})=>classifier(r)).filter(v=>v&&v!=='全部'))];
 if(!options.includes(pivot.pick))pivot.pick='全部';
 const toolbar=tag('div','smp-find');
 const searchWrap=tag('label','smp-find-search');
 const magnify=tag('span','smp-magnifier');magnify.setAttribute('aria-hidden','true');
 const input=tag('input','field');input.type='search';input.autocomplete='off';input.placeholder=searchLabel;input.setAttribute('aria-label',searchLabel);input.value=pivot.query;
 searchWrap.append(magnify,input);
 const choose=tag('select','field');choose.setAttribute('aria-label',filterLabel);
 options.forEach(v=>{const option=tag('option','',v==='全部'?'全部'+filterLabel:v);option.value=v;option.selected=v===pivot.pick;choose.append(option)});
 const live=tag('p','smp-empty');live.setAttribute('role','status');
 toolbar.append(searchWrap);if(options.length>2)toolbar.append(choose);else {pivot.pick='全部';toolbar.classList.add('smp-find-one');}
 const fold=detailsOf(currentIn('archive')||currentIn('knowledge')?'搜索记录':'搜索与筛选',toolbar,live);fold.classList.add('smp-filter-fold');fold.open=Boolean(pivot.query||pivot.pick!=='全部');root.before(fold);
 const more=root.nextElementSibling?.matches('.compact-more09')?root.nextElementSibling:null;
 function apply(){
  const term=pivot.query.trim().toLocaleLowerCase(),filtered=!!term||pivot.pick!=='全部';let found=0;
  for(const {row,r,limited} of records){
   const show=(!term||rowText(row,r).includes(term))&&(pivot.pick==='全部'||pivot.pick===classifier(r));
   row.hidden=!show;row.classList.toggle('compact-hide09',!filtered&&limited);if(show)found++;
  }
  if(more)more.hidden=filtered;
  live.textContent=filtered?(found?'找到 '+found+' 条':'没有匹配记录'):'';
  qa(root,':scope > .empty-state,:scope > .compact-info09').forEach(el=>{el.hidden=filtered});
 }
 input.addEventListener('input',()=>{pivot.query=input.value;apply()});
 choose.addEventListener('change',()=>{pivot.pick=choose.value;apply()});
 apply();
}
function polishKnowledge(page){
 if(currentIn('archive','backup'))return;
 const byId=recordMap();
 if(currentIn('archive')){
  localFind(page,byId,'.record-list,.timeline','来源','搜索归档标题、备注',r=>r?getModule(r.module)?.name:'');
 }else{
  localFind(page,byId,'.record-list,.knowledge-wall','分类','查标题、关键词或备注',r=>r?.category||r?.status||'');
  const field=q(page,'#subStatusSelect');if(field)field.closest('.search-line')?.classList.add('smp-secondary-filter');
  qa(page,'.record-list > .record-card .record-content > p:nth-of-type(2)').forEach(p=>p.classList.add('smp-snippet'));
 }
}
function polishAgenda(page){
 const dialog=q(page,'#lg-range-sheet'),launch=q(page,'.lg-range');if(!dialog||!launch)return;
 const choices=qa(dialog,'[data-action="wf-cal-filter"]');
 if(choices.length!==3)return;
 const wrapper=tag('div','smp-segment smp-range-desktop');wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label','日程查看范围');
 const labels={day:'当天',month:'本月',all:'全部'};
 for(const old of choices){const b=tag('button','',labels[old.dataset.value]);b.type='button';b.dataset.action=old.dataset.action;b.dataset.value=old.dataset.value;b.setAttribute('aria-pressed',old.getAttribute('aria-pressed'));wrapper.append(b)}
 launch.before(wrapper);launch.classList.add('smp-range-mobile');
 const calendar=q(page,'.lg-calendar-head .lg-eyebrow');if(calendar)calendar.textContent='月历';
 const agenda=q(page,'.lg-agenda-head .lg-eyebrow');if(agenda)agenda.textContent=agenda.textContent.replace('日程清单 · ','');
 qa(page,'.lg-agenda .lg-event').forEach(row=>{const notes=q(row,'.wf-text');if(notes)row.querySelector('div')?.append(detailsOf('备注',notes));const b=q(row,'button');if(b)b.textContent='编辑'});
}
function polishFamily(page){
 const rows=recordsFor('life','house'),banner=q(page,'.he-family-banner');if(banner){
  const h=q(banner,'h2'),desc=q(banner,'p'),label=q(banner,'.he-label');if(h)h.textContent='家庭事务';desc?.remove();label?.remove()
 }
 for(const b of qa(page,'[data-action="he-family-filter"]')){
  const n=rows.filter(r=>!r.done&&(b.dataset.value==='全部'||heFamilyCat(r)===b.dataset.value)).length;
  if(n){b.append(tag('span','smp-count',''+n));b.setAttribute('aria-label',b.textContent.replace(/\d+$/,'').trim()+'，'+n+' 件待处理')}
 }
 const status=q(page,'[data-action="he-family-scope"][aria-pressed="true"]');
 if(status?.dataset.value==='已完成')q(page,'.capture-family-action')?.remove();
 const primary=q(page,'.capture-family-action > button');if(primary)primary.classList.add('smp-main-action');
 for(const card of qa(page,'.he-record')){
  const note=q(card,':scope > .he-note');if(note)card.append(detailsOf('备注',note));
 }
}
function polishFinance(page){
 if(currentIn('finance','shopping')){
  const form=q(page,'#capture-shopping-add');if(form){const b=q(form,'button');if(b)b.textContent='加入清单'};
  for(const row of qa(page,'.capture-shop-row')){
   const note=q(row,':scope > p');if(note)row.append(detailsOf('备注',note));
  }
 }else if(currentIn('finance','budget')){
  const desc=q(page,'.soft-apricot .section-sub');desc?.remove();
  for(const [i,row] of qa(page,'.budget-row').entries()){
   const b=state.budgets?.[i],label=q(row,'.budget-meta span'),track=q(row,'.progress-track'),act=q(row,'[data-action="wf-expense"]');if(!b||!label||!track)continue;
   const lim=Number(b.limit),spent=Number(b.spent);if(!Number.isFinite(lim)||lim<=0||!Number.isFinite(spent))continue;
   const diff=lim-spent;
   label.textContent=(diff>=0?'剩余 ¥':'超出 ¥')+new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(Math.abs(diff));
   label.classList.add('smp-budget-remaining');
   if(diff<0)label.dataset.tone='late';
   track.setAttribute('role','progressbar');track.setAttribute('aria-label',b.name+'预算使用率');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(Math.max(0,Math.min(100,Math.round(spent/lim*100)))));track.setAttribute('aria-valuetext','已用 '+spent+' 元，预算 '+lim+' 元');
   if(act){act.textContent='记一笔';act.setAttribute('aria-label','在'+b.name+'记一笔')}
  }
 }else if(currentIn('finance','ledger')){
  localFind(page,recordMap(),'.record-list','消费分类','搜支出、用途或备注',r=>r?.category||'');
  const heading=q(page,'.route-finance10 .section-sub');if(heading)heading.textContent='本月支出';
 }
}
function polishFitness(page){
 const byId=recordMap();
 qa(page,'[data-action="wf-fit-start"]').forEach(button=>{
  const card=button.closest('.wf-card'),r=byId.get(button.dataset.value);if(!card||!r)return;
  const parent=q(card,':scope > div');
  if(parent){const metrics=tag('div','smp-metrics');[['组',r.sets],['次 / 组',r.reps],['kg',r.load],['分钟',r.minutes]].forEach(([unit,value])=>{if(value&&Number(value)>0)metrics.append(tag('span','smp-metric',value+' '+unit))});
   if(metrics.childElementCount)parent.append(metrics)
  }
  card.classList.add('smp-flow-card');mainAction(button);
 });
 const form=q(page,'#wf-fit');
 if(form){const spacer=tag('div','smp-metrics smp-fit-tip');spacer.append(tag('span','smp-metric','实际训练'));form.prepend(spacer)}
}
function polishCollect(page){
 const header=q(page,'#wf-collect')?.previousElementSibling;if(header?.tagName==='H2')header.textContent='快速收集';
 qa(page,'.wf-card').forEach(row=>{if(!q(row,'[data-action="wf-inbox-edit"]'))return;const edit=q(row,'[data-action="edit-record"]');if(edit)row.append(detailsOf('更多',edit));});
}
function polishGenericFilter(page){
 if(currentIn('health'))return;
 const select=q(page,'#subStatusSelect');
 if(!select)return;
 const row=select.closest('.search-line');
 if(!row)return;
 const records=q(row.parentElement,'.record-list');
 const size=records?.children.length||0;
 if(row.classList.contains('smp-secondary-filter')||select.options.length<3||(size<7&&select.value==='全部')){
  row.remove();return;
 }
 const fold=tag('details','smp-details smp-filter-fold');
 fold.append(tag('summary','','筛选状态'));
 fold.open=select.value!=='全部';row.before(fold);fold.append(row);
}
function compactGenericAdd(page){
 if(currentIn('health'))return;
 const form=q(page,'#inlineQuickForm');
 if(!form)return;
 form.classList.add('smp-compact-add');
 const panel=form.closest('.panel');
 const empty=q(panel,'.empty-state');
 if(empty){const hint=tag('p','compact-info09','暂无记录');empty.replaceWith(hint);}
}
const oldRender=renderApp;
renderApp=function(){
 oldRender();const page=document.getElementById('page');if(!page)return;
 if(currentIn('career','jobs'))jobCards(page);
 else if(currentIn('creator')&&['ideas','production','publishing'].includes(current.sub))creativeCards(page);
 else if(currentIn('archive')||currentIn('knowledge'))polishKnowledge(page);
 else if(currentIn('hub','schedule'))polishAgenda(page);
 else if(currentIn('hub','inbox'))polishCollect(page);
 else if(currentIn('life','house'))polishFamily(page);
 else if(currentIn('finance'))polishFinance(page);
 else if(currentIn('health','fitness'))polishFitness(page);
 polishGenericFilter(page);compactGenericAdd(page);
};
const oldAction=actionHandler;
actionHandler=function(a,el){
 const desktopRange=el.closest('.smp-range-desktop'),value=el.dataset.value;
 const result=oldAction(a,el);
 if(a==='wf-cal-filter'&&desktopRange)qa(document,'.smp-range-desktop [data-action="wf-cal-filter"]').find(b=>b.dataset.value===value)?.focus({preventScroll:true});
 return result;
};
renderApp();
})();
