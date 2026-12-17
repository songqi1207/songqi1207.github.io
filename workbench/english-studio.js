'use strict';
(() => {
const tabs=[['study','今日','sun'],['plan','计划','calendar'],['practice','练习','book'],['review','复习','refresh']];
const skills=[
 ['listening','听力','听辨和精听记录','sound'],['speaking','口语','跟读与表达记录','talk'],
 ['reading','阅读','长难句和阅读笔记','book'],['writing','写作','初稿与改写对照','pen'],
 ['vocab','词汇','个人词汇本','letters'],['grammar','语法','错句和修改记录','check']
];
const goalNames={daily:'日常英语',work:'职场口语',core:'基础巩固'};
const paths={daily:['coffee','station','weekend','library','invite','market','note'],work:['intro','bug','update','interview','email','invite','note'],core:['coffee','library','market','station','weekend','note','invite']};
const items={
 intro:['用英语介绍自己','听说','speaking','I worked on an automation project. My main task was to test the workflow and report problems.','对方主要负责什么？',['测试流程并报告问题','设计公司标志','安排团队面试'],0,'用两句话讲一个你真的做过的项目。可以从 I worked on… 和 My main task was… 开始。'],
 bug:['把问题说清楚','听说','speaking','The page goes blank after I click Save. I can reproduce the issue on my phone, but not on my laptop.','问题在哪个设备上复现了？',['笔记本电脑','手机','两个设备都能复现'],1,'挑一个你见过的问题，用 After I… 交代触发条件，再描述实际结果。'],
 update:['听懂项目进度','精听','listening','I finished the tests this morning, but two cases still need review. I’ll send the report after lunch.','报告什么时候发？',['今天午饭前','今天午饭后','明天早上'],1,'跟读两遍，再用自己的话复述：什么做完了？什么还没做完？'],
 interview:['用英语讲一次解决问题的经历','听说','speaking','First, I checked the logs. Then I compared the results with the expected output.','对方第一步做了什么？',['先检查日志','先改代码','先发邮件'],0,'用 First… Then… 讲两步你实际做过的排查。'],
 email:['写一封简短的跟进邮件','写作','writing','Hi Mia, I’m following up on the test report. Could you let me know when you’ve had a chance to review it?','这封邮件在礼貌地做什么？',['催对方立刻交付','询问测试报告的审阅情况','取消会议'],1,'给自己的场景写两句：第一句说跟进什么，第二句提一个明确的问题。'],
 coffee:['在咖啡店点单','听说','speaking','Could I get a small latte, please? I’ll have it to go.','这杯咖啡是怎么喝的？',['堂食','外带','还没决定'],1,'用 Could I get… 点一杯你会喝的饮料，再选堂食或外带。'],
 station:['听清路线和方向','精听','listening','Take the second left after the station. The bookstore is next to the bank.','书店在哪里？',['车站里面','银行旁边','第一个路口'],1,'不看原文复述路线。再试着用 next to 描述一个你熟悉的地点。'],
 weekend:['聊聊周末打算','听说','speaking','I’m going to practice dancing on Saturday. If it rains, I’ll stay home and read.','如果下雨，对方打算干什么？',['出去练舞','待在家看书','去图书馆'],1,'用 I’m going to… 说自己的周末计划。再加一句 If it rains…'],
 library:['读懂图书馆告示','阅读','reading','The library closes at six on Fridays. Books returned after closing can be placed in the box by the entrance.','周五闭馆后怎么还书？',['把书放进门口的还书箱','等到周一才能还','把书交给银行'],0,'用一句英文说明什么时候闭馆，再用一句话告诉朋友怎么还书。'],
 invite:['礼貌地提议改时间','语法','grammar','I can’t make it at three. Could we meet half an hour later instead?','对方提议改到几点？',['2:30','3:00','3:30'],2,'用 Could we… instead? 换成你想改约的新时间。'],
 market:['在超市问价格','词汇','speaking','How much are these apples? I only need half a kilo.','对方要买多少？',['半公斤','一公斤','两个苹果'],0,'用 how much 问价格，再用 only need 说想买的数量。'],
 note:['写一条英文留言','写作','writing','I’ve left the key on the kitchen table. Please lock the door when you leave.','钥匙在哪里？',['门边','厨房桌上','窗台上'],1,'写两句类似留言：说明一件东西的位置，再请对方做一件事。']
};
const starts=id=>Object.hasOwn(items,id);
const sh=(date,n)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return isoDate(d);};
const dow=date=>'日一二三四五六'[new Date(date+'T12:00:00').getDay()];
const shortDate=date=>date.slice(5).replace('-','/');
const rawPlan=()=>state.englishStudio?.plan;
const plan=()=>{const p=rawPlan();return p&&Array.isArray(p.tasks)?p:null};
let drafts={},active=null,editing=false;
const icons={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M19 5l-1 1M6 18l-1 1"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',book:'<path d="M12 6v14M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z"/>',refresh:'<path d="M20 11a8 8 0 1 0-2 6m2-12v6h-6"/>',sound:'<path d="M3 9v6h4l5 4V5L7 9zm13-1a5 5 0 0 1 0 8m2-10a8 8 0 0 1 0 12"/>',talk:'<path d="M6 17l-3 3v-7a8 8 0 1 1 8 5H6zM7 10h9m-9 4h6"/>',letters:'<path d="m3 18 5-12 5 12m-8-4h6m9-1h-2a2.5 2.5 0 0 0 0 5h2v-6a2 2 0 0 0-2-2h-2"/>',pen:'<path d="m5 16 11-11 3 3-11 11-4 1zM13 8l3 3"/>',check:'<path d="m5 12 4 4 10-10"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[k]}</svg>`;
const btn=(title,act,v='',main=false)=>heBtn(title,act,v,main?'btn btn-primary es-button':'btn btn-soft es-button');
const link=(title,s,main=false)=>`<button class="btn es-button ${main?'btn-primary':'btn-soft'}" type="button" data-action="open-sub" data-module="english" data-sub="${s}">${title}</button>`;
const records=()=>heEnglish().filter(r=>r.esLesson&&r.done);
const byTask=id=>records().find(r=>r.esTask===id);
const tasks=()=>plan()?.tasks.filter(t=>starts(t.lesson))||[];
const titleOf=t=>items[t.lesson][0];
const due=()=>heDue().length+heWordQueue().length;
const header=(label,title,desc)=>`<header class="es-section-head"><span>${label}</span><h2>${title}</h2><p>${desc}</p></header>`;
const taskStart=(t,label='开始练习')=>btn(label,'es-start',t.id,true);
function week(p){
 const next=(p?.tasks||[]).filter(t=>!byTask(t.id)&&t.date<heDay()).length;
 return `<div class="es-week" aria-label="七天计划">${Array.from({length:7},(_,i)=>{
 const d=sh(p?.start||heDay(),i),tt=tasks().filter(t=>t.date===d),done=tt.length&&tt.every(t=>byTask(t.id)),today=d===heDay();
 return `<div class="es-day ${today?'es-today':''}" ${today?'aria-current="date"':''}><span>${dow(d)}</span><b>${d.slice(8)}</b><small>${done?'完成':tt.length?'有课':next&&d<heDay()?'空档':'休息'}</small></div>`;
 }).join('')}</div>`;
}
function today(){
 const p=plan(),all=tasks(),pending=all.filter(t=>!byTask(t.id)),todays=pending.filter(t=>t.date===heDay()),late=pending.filter(t=>t.date<heDay()),future=pending.find(t=>t.date>heDay());
 const next=todays[0],count=all.filter(t=>byTask(t.id)).length;
 const focus=next||late[0];
 return `<section class="es-hero"><div class="es-hero-copy"><span class="es-kicker">${shortDate(heDay())} 周${dow(heDay())} · ${next?'今日任务':focus?'上次未完成':!p?'学习计划':'今日安排'}</span><h2>${focus?titleOf(focus):!p?'先排一周，再开始练':count===all.length?'这周计划完成了':'今天没有待练课程'}</h2><p>${focus?items[focus.lesson][1]+' · '+p.minutes+' 分钟建议预算':!p?'选一个目标，再选出这一周有空的日子。':future?shortDate(future.date)+' 下次练习 · '+titleOf(future):'想继续的话，去练习库选一节。'}</p>${focus?taskStart(focus,drafts[focus.id]?'继续练习':focus===next?'开始练习':'补做这节'):!p?link('制定学习计划','plan',true):link('打开练习库','practice',true)}</div><div class="es-hero-art" aria-hidden="true">${petArt08()}</div></section>
 ${p?`<section class="es-paper"><div class="es-row"><div><h2>这一周</h2></div>${link('查看计划','plan')}</div>${week(p)}<p class="es-muted">计划完成 ${count} / ${all.length} 节${late.length?' · '+late.length+' 节可补做':''}</p>${todays.slice(1).map(t=>`<div class="es-line"><b>${titleOf(t)}</b>${taskStart(t)}</div>`).join('')}</section>`:''}
 <section class="es-review-link"><span class="es-symbol">${ico('refresh')}</span><div><h2>今天要复习</h2><p>${due()} 项待复习</p></div>${link('打开复习','review')}</section>`;
}
function planner(){
 const p=plan(),all=tasks(),isCurrent=p&&p.end>=heDay(),modifying=p&&editing==='modify',base=modifying?p.start:heDay();
 const selected=Array.isArray(p?.offsets)?p.offsets:[0,2,4],deleted=state.englishStudio?.deletedPlan;
 const form=`<form id="es-plan-form" class="es-paper"><h2>${modifying?'编辑学习计划':p?'新建一轮计划':'设置第一周'}</h2><div class="es-form-row"><label>学习目标<select name="goal" class="es-field">${Object.entries(goalNames).map(([k,v])=>`<option value="${k}" ${p?.goal===k?'selected':''}>${v}</option>`).join('')}</select></label><label>每次预留<select name="minutes" class="es-field">${[5,8,15,20].map(n=>`<option ${n===(p?.minutes||8)?'selected':''}>${n}</option>`).join('')}</select><small>单位：分钟。可用多出来的时间复述。</small></label></div>
 <fieldset><legend>${modifying?'调整这一轮的学习日期':'从今天起，哪几天有空？'}</legend><div class="es-week es-picks">${Array.from({length:7},(_,i)=>{const d=sh(base,i);return `<label class="es-day"><input type="checkbox" name="day" value="${i}" ${selected.includes(i)?'checked':''}><span>周${dow(d)}</span><b>${d.slice(8)}</b></label>`;}).join('')}</div></fieldset>
 ${modifying?'<p class="es-muted">已完成的课程与记录会保留，只重排尚未完成的课程。</p>':isCurrent?'<p class="es-muted">新计划会替换当前排程，已完成的学习记录和复习项保留。</p>':''}<p role="alert" class="es-error"></p><div class="es-actions"><button class="btn btn-primary es-button" type="submit">${modifying?'保存计划':'生成七天计划'}</button>${p?btn('取消','es-plan-cancel'):''}</div></form>`;
 return header('七天安排','英语学习计划','先选目标和时间，再按安排练习。')+((!p||editing)?form:'')+
 (!p&&deleted?`<section class="es-paper es-line"><b>已删除的学习计划</b>${btn('恢复计划','es-plan-restore')}</section>`:'')+
 (p?`<section class="es-paper"><div class="es-row"><div><span class="es-kicker">${shortDate(p.start)} 至 ${shortDate(p.end)}</span><h2>${goalNames[p.goal]} · ${p.minutes} 分钟 / 次</h2></div>${!editing?`<div class="es-actions">${btn('编辑计划','es-plan-modify')}${btn('删除计划','es-plan-delete')}${btn('新建一轮','es-plan-edit')}</div>`:''}</div>${week(p)}<div class="es-lessons">${[...all].sort((a,b)=>a.date.localeCompare(b.date)).map(t=>{const done=!!byTask(t.id),late=t.date<heDay();return `<article class="es-line"><div><small>周${dow(t.date)} ${shortDate(t.date)} · ${done?'已完成':late?'待补做':items[t.lesson][1]}</small><b>${titleOf(t)}</b></div>${done?'':late?btn('移到今天','es-move',t.id):t.date===heDay()?taskStart(t):''}</article>`;}).join('')}</div></section>`:'');
}
function library(){
 const p=plan(),cur=paths[p?.goal||'daily'];
 return header('随堂练习','练习库','除了周计划，你也可以随时开一节，或打开自己的练习记录。')+
 `<section class="es-paper"><h2>${goalNames[p?.goal||'daily']}小课</h2><div class="es-lessons">${cur.map((id,i)=>`<article class="es-line"><div><small>${items[id][1]} · 自由练习</small><b>${items[id][0]}</b></div>${btn(drafts['free-'+id]?'继续':'开始','es-start','free-'+id)}</article>`).join('')}</div></section><section class="es-paper"><h2>专项训练与记录</h2><div class="es-skill-grid">${skills.map(([id,label,hint,icon])=>`<button data-action="open-sub" data-module="english" data-sub="${id}" type="button"><span class="es-symbol">${ico(icon)}</span><b>${label}</b><small>${hint}</small></button>`).join('')}</div>${link('打开今日单词','words')}</section>`;
}
function reviews(){
 const later=heEnglish().filter(r=>r.reviewDate>heDay()).sort((a,b)=>a.reviewDate.localeCompare(b.reviewDate));
 const html=englishReviews();
 return header('温故知新','复习中心','词汇翻卡、复习到期的练习，也能看到接下来要复习什么。')+html.slice(html.indexOf('<div class="he-review-grid">'))+
 `<section class="es-paper"><h2>接下来要复习</h2>${later.length?later.slice(0,8).map(r=>`<div class="es-line"><div><small>${shortDate(r.reviewDate)} · ${r.esLesson?'课程复盘':'练习复盘'}</small><b>${esc(r.title)}</b></div></div>`).join(''):'<p class="es-muted">完成课程时可选一条内容，放到明天复习。</p>'}</section>`;
}
function session(){
 const d=drafts[active];if(!d)return library();
 const [name,kind,sub,line,q,options,answer,output]=items[d.lesson],visual=['reading','writing','grammar'].includes(sub);
 let content;
 if(!d.checked) content=`<p>${visual?'读下面这段话，然后选一个答案。':'先听懂大意，不用逐字翻译。'}</p>${visual?`<blockquote lang="en">${esc(line)}</blockquote>`:`<div class="es-actions">${btn('播放示范','es-play','',true)}${btn(d.show?'隐藏原文':'查看原文','es-transcript')}</div>${d.show?`<blockquote lang="en">${esc(line)}</blockquote>`:''}<p class="es-muted">使用设备的英文朗读；听不到时可打开原文。</p>`}
 <form id="es-question"><fieldset><legend>${q}</legend>${options.map((o,i)=>`<label class="es-option"><input name="choice" type="radio" required value="${i}">${o}</label>`).join('')}</fieldset><button class="btn btn-primary es-button" type="submit">对照答案</button></form>`;
 else content=`<div class="es-feedback" role="status"><b>${d.choice===answer?'答对了':'这题的正确答案：'+options[answer]}</b><blockquote lang="en">${esc(line)}</blockquote></div>
 <form id="es-finish"><h2>换成你自己的表达</h2><p>${output}</p>${!visual?btn('再听一次','es-play'):''}<label class="es-output">练习笔记（选填）<textarea name="attempt" class="es-field" rows="3" maxlength="1200" placeholder="可以写下你说的句子，或让你卡住的地方。">${esc(d.attempt||'')}</textarea></label><label class="es-review-check"><input name="review" type="checkbox" ${d.review===false?'':'checked'}> 明天复习这节课的示范句</label><p role="alert" class="es-error"></p><button class="btn btn-primary es-button" type="submit">完成练习并保存</button></form>`;
 return header(kind+' · '+(d.checked?'2 / 2':'1 / 2'),name,'先读懂或听懂，再开口说或写一句。')+`<section class="es-paper es-session">${content}<div id="es-audio-status" role="status"></div></section>`;
}
for(const [id,title] of [['plan','学习计划'],['practice','练习库'],['lesson','随堂练习']])if(!getSub('english',id))MODULE_MAP.english.subs.push([id,title,'A']);
groups10.english=[
 ['studio-today','今日',['study']],
 ['studio-plan','计划',['plan']],
 ['studio-practice','练习',['practice','lesson','words',...skills.map(s=>s[0])]],
 ['studio-review','复习',['review']]
];
const routeBefore=routeNav10;
routeNav10=function(m){
 if(m!=='english')return routeBefore(m);
 const g=routeGroup10(m,routeToken10())||groups10.english[0];
 return `<nav class="route-nav10 es-route" aria-label="英语模块导航"><div class="route-primary10" style="--route-count:4">${tabs.map(([id,label])=>routeBtn10(m,id,label,g[2][0]===id)).join('')}</div></nav>`;
};
const oldRender=renderPage;
renderPage=function(){
 if(current.module!=='english')return oldRender();
 const s=current.sub||'study';
 const inner=s==='study'?today():s==='plan'?planner():s==='practice'?library():s==='review'?reviews():s==='lesson'?session():null;
 if(inner===null)return oldRender();
 return pageHeader('英语学习','','A',false)+`<div class="es-app" aria-label="英语学习内容">${inner}</div>`;
};
const beforeOpen=openPage;
openPage=function(m,s){
 if(current.module==='english'&&current.sub==='lesson'&&(m!=='english'||s!=='lesson')){window.speechSynthesis?.cancel();const f=document.getElementById('es-finish');if(f&&drafts[active]){drafts[active].attempt=f.elements.attempt.value;drafts[active].review=f.elements.review.checked;}}
 if(m==='english'&&(!s||s==='lesson'&&!drafts[active]))s='study';
 if(m==='english'||/^#english(?:\/|$)/.test(location.hash)){
  const hash=m==='english'?'#english'+(s==='study'?'':'/'+(s==='lesson'?'practice':s)):'';
  if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);
 }
 return beforeOpen(m,s);
};
window.addEventListener('hashchange',()=>{if(!location.hash&&current.module==='english')openPage('home');});
function savePlan(p,recycled=state.englishStudio?.deletedPlan){
 const old=state.englishStudio;state.englishStudio={...old,plan:p,deletedPlan:recycled??null};if(saveState())return true;state.englishStudio=old;return false;
}
const beforeAction=actionHandler;
actionHandler=function(a,el){
 if(!a.startsWith('es-'))return beforeAction(a,el);
 const key=el.dataset.value;
 if(['es-plan-edit','es-plan-modify','es-plan-cancel'].includes(a)){
  if(current.module!=='english'||current.sub!=='plan')return;
  editing=a==='es-plan-edit'?'new':a==='es-plan-modify'?'modify':false;return renderApp();
 }
 if(a==='es-plan-delete'||a==='es-plan-restore'){
  if(current.module!=='english'||current.sub!=='plan')return;
  const p=plan(),old=state.englishStudio?.deletedPlan, removing=a==='es-plan-delete';
  if(removing?!p:p||!old)return;
  if(!savePlan(removing?null:old,removing?p:null)){showToast('没有修改计划，请检查本地存储');return;}
  editing=false;renderApp();showToast(removing?'学习计划已删除，学习记录保留。可在本页恢复':'学习计划已恢复');return;
 }
 if(a==='es-move'){
  const p=plan();if(!p||byTask(key)||!tasks().some(t=>t.id===key&&t.date<heDay()))return;
  if(!savePlan({...p,end:p.end<heDay()?heDay():p.end,tasks:p.tasks.map(t=>t.id===key?{...t,date:heDay()}:t)}))return showToast('移动失败，没有修改计划');
  renderApp();return showToast('已移到今天');
 }
 if(a==='es-start'){
  const free=key.startsWith('free-'),t=tasks().find(x=>x.id===key);
  const l=free?key.slice(5):t?.lesson;if(!starts(l)||(!free&&(t.date>heDay()||byTask(key))))return;
  active=key;drafts[key]??={lesson:l,key,task:free?'':key,started:Date.now(),plays:0};return openPage('english','lesson');
 }
 if(!drafts[active])return;
 const d=drafts[active];
 if(a==='es-transcript'){const f=document.getElementById('es-question');const choice=f?.querySelector('input:checked')?.value;d.show=!d.show;renderApp();if(choice!=null)document.querySelector('#es-question input[value="'+Number(choice)+'"]').checked=true;document.querySelector('[data-action=es-transcript]')?.focus({preventScroll:true});return;}
 if(a==='es-play'){
  const status=document.getElementById('es-audio-status');
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){status.textContent='这台设备不支持朗读，可以查看原文。';return;}
  window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(items[d.lesson][3]);speech.lang='en-US';speech.rate=.86;speech.onstart=()=>{d.plays++;status.textContent='正在朗读示范句';};speech.onend=()=>{status.textContent='示范句播放完毕';};speech.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')status.textContent='设备未能播放朗读，请查看原文。';};window.speechSynthesis.speak(speech);
 }
};
document.addEventListener('submit',e=>{
 const f=e.target;if(!['es-plan-form','es-question','es-finish'].includes(f.id))return;
 e.preventDefault();const data=new FormData(f),d=drafts[active];
 if(f.id==='es-plan-form'){
  const goal=data.get('goal'),minutes=Number(data.get('minutes')),offsets=[...new Set(data.getAll('day').map(Number))].filter(n=>Number.isInteger(n)&&n>=0&&n<7).sort((a,b)=>a-b);
  if(!offsets.length)return heError(f,'至少选一天，再生成计划。');
  if(!Object.hasOwn(paths,goal)||![5,8,15,20].includes(minutes))return heError(f,'请选择目标和时长。');
  const existing=editing==='modify'?plan():null,start=existing?.start||heDay();
  const end=existing?.end||sh(start,6), completed=existing?tasks().filter(t=>byTask(t.id)):[];
  const revised=offsets.flatMap((day,i)=>{
   const date=sh(start,day),lesson=paths[goal][i];if(completed.some(t=>t.date===date))return [];
   const same=existing?.tasks.find(t=>t.date===date&&t.lesson===lesson);
   return [same||{id:uid(),date,lesson}];
  });
  if(!savePlan({start,end,goal,minutes,offsets,tasks:[...completed,...revised]}))return heError(f,'计划没有保存，请检查浏览器存储。');
  editing=false;renderApp();return showToast('七天计划已生成');
 }
 if(!d)return;
 if(f.id==='es-question'){
  if(!data.has('choice'))return;d.choice=Number(data.get('choice'));d.checked=true;renderApp();return document.querySelector('#es-finish h2')?.scrollIntoView({block:'nearest'});
 }
 if(!d.checked||(d.task&&byTask(d.task)))return;
 const [title,kind,sub,line,q,options,correct]=items[d.lesson],attempt=heText(data,'attempt',1200),reviewDate=data.get('review')?heShift(1):'';
 const notes='示范句：'+line+'\n'+q+' '+options[d.choice]+'（正确：'+options[correct]+'）'+(attempt?'\n我的练习：'+attempt:'');
 const r={id:uid(),module:'english',sub,kind:'study',category:kind,title,date:heDay(),esLesson:d.lesson,esTask:d.task,done:true,status:'已完成',notes,reviewDate,updatedAt:new Date().toISOString(),...(sub==='speaking'||sub==='grammar'?{attempt}:sub==='writing'?{draft:attempt}:{}),...(sub==='listening'&&d.plays?{rounds:d.plays}:{})};
 if(!heCommit(r,null))return heError(f,'学习记录没有保存，请检查浏览器存储。');
 delete drafts[active];active=null;openPage('english','study');showToast(reviewDate?'已完成，示范句明天复习':'已完成并保存');
});
renderApp();
})();
