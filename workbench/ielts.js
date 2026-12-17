'use strict';
(() => {
const names={listening:'听力',reading:'阅读',writing:'写作',speaking:'口语',review:'模考与复盘'};
const course={
 format:['先看四科考试介绍','British Council · 考试结构','https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-format'],
 listening:['听力：题型和答题要求','British Council · 听力讲解','https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-format/listening'],
 basic:['听力基础：选一段 B1 材料','British Council LearnEnglish · 分级听力','https://learnenglish.britishcouncil.org/skills/listening/b1-listening'],
 speaking:['口语：看 Part 1–3 的示例和要求','British Council · 口语讲解','https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-format/speaking'],
 writing:['写作：先看评分标准，再看带点评的示例','IELTS 官方 · 写作讲解与示例','https://ielts.org/take-a-test/preparation-resources/writing-test-resources/'],
 video:['遇到卡住的题型，再找一节课','British Council · 专家视频','https://takeielts.britishcouncil.org/prepare/ielts-preparation-materials/videos'],
 ready:['需要更多入门内容时再注册','British Council · IELTS Ready，免费版需注册','https://takeielts.britishcouncil.org/prepare/ielts-ready'],
 mock:['做官方限时样题和模考','British Council · A / G 免费练习','https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests'],
 sample:['做与你考试类型匹配的样题','IELTS 官方 · 样题、答案与部分考官点评','https://ielts.org/take-a-test/preparation-resources/sample-test-questions'],
 academic:['A 类样题：学术阅读、图表写作','IELTS 官方 · Academic','https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test'],
 general:['G 类样题：实用阅读、书信写作','IELTS 官方 · General Training','https://ielts.org/take-a-test/preparation-resources/sample-test-questions/general-training-test']
};
const phases=[
 {id:'start',range:'现在至 2027 年 1 月 3 日',end:'2027-01-03',title:'摸底，不急着刷题',goal:'留下四科起点，找出最值得先补的一科。听读记原始正确数和题量，写说保存原稿和录音，不猜分。',tasks:[
 ['listening',35,'听力摸底','看考试结构和听力讲解；做一个官方听力片段，记对了几题。','listening'],
 ['reading',35,'阅读摸底','选对应考试类型的一组题；记用时，错题回原文找证据。','sample'],
 ['writing',40,'写一版 Task 2','挑一题写一版，不边写边看范文；写完用官方点评找一个问题。','writing'],
 ['speaking',40,'录一条 Part 2','用手机录一段，回听哪里停顿或讲不下去。','speaking'],
 ['review',30,'记下四科起点','列出两条卡点，选下周优先补的一项。','format']]},
 {id:'base',range:'1 月至 3 月',end:'2027-03-31',title:'打基础，建立每周节奏',goal:'每周给四科都留时间。先做得到，再加量；每周至少留一篇写作或一段口语的前后对照。',tasks:[
 ['listening',45,'听力精听','选一段原速材料，先听再对原文；把漏听的 3 句重听一遍。','basic'],
 ['reading',45,'阅读定位','做一篇短文，标出题干与原文的同义替换；分清 False 和 Not Given。','sample'],
 ['writing',55,'写作拆解','看一份官方点评；写 Task 2 一段，再改一次。隔周换 Task 1。','writing'],
 ['speaking',45,'录音回听','练 2 个 Part 1 话题和 1 张 Part 2 卡；回听后重录其中一段。','speaking'],
 ['review',50,'汇总与重做','每科只留下一个典型卡点，选两题隔天再做。','video']]},
 {id:'skill',range:'4 月至 5 月',end:'2027-05-31',title:'按题型补短板',goal:'积累自己的错因，而不是题量。优先分配时间给摸底中最弱的一科。',tasks:[
 ['listening',55,'专项听力','做两组填空、地图或选择题；记清错在漏听、拼写还是被干扰项带走。','listening'],
 ['reading',55,'专项阅读','选判断题或段落匹配做两组；每道错题标回原文。','sample'],
 ['writing',70,'Task 1 / Task 2 轮换','用对应的 A 类图表或 G 类书信；下一周做 Task 2。每次保留原稿与改稿。','writing'],
 ['speaking',60,'Part 2 延伸 Part 3','一周做两次录音，把一段个人经历延伸到一个抽象讨论题。','speaking'],
 ['review',60,'复盘最弱一科','对照一周的记录，找高频错因，重做上周的同类题。','video']]},
 {id:'timed',range:'6 月至 7 月',end:'2027-07-31',title:'分科限时，开始拿反馈',goal:'记录限时成绩和完成度。写作与口语按官方标准自查；有反馈渠道时，优先改最反复的问题。',tasks:[
 ['listening',60,'完成一组限时听力','先按考试方式做一遍，再回看原文，区分没听懂和写错。','mock'],
 ['reading',75,'做一套限时阅读','按你选的 A/G 类练；记哪一篇拖了时间，复盘定位路径。','mock'],
 ['writing',75,'限时完成写作','Task 1、Task 2 都练，优先留出重写时间；下一次复查同一项标准。','writing'],
 ['speaking',65,'模拟三部分口语','自己录一次完整回答；有练习搭档时，请对方追问 Part 3。','speaking'],
 ['review',85,'每两周做一次全套模拟','模考周把听读写连起来做，代替当周对应分项；保留复盘时间。','mock']]},
 {id:'mock',range:'8 月至考前两周',end:'2027-08-31',title:'整套模考，稳定发挥',goal:'至少留两套未做过的材料。第一次成绩用来诊断；连续几次的表现比一次高分更有用。',tasks:[
 ['review',165,'整套限时模拟','尽量按报名形式连续做听读写；另约一天做口语。','mock'],
 ['reading',60,'回看听读的错题','为听读各写下主要错因，隔天复做一组，不立刻刷下一套。','sample'],
 ['writing',80,'重写模考作文','找最大的问题，只重写最弱的一段，再对照带点评样例。','writing'],
 ['speaking',60,'做一次口语模拟','三部分连起来；回听后只挑一个表达问题改。','speaking'],
 ['review',55,'验证两条改进','复做相似题，记这次的准确度或完成度有没有改善。','ready']]},
 {id:'final',range:'考前 14 天',end:'2027-09-30',title:'减少新题，回看老问题',goal:'确认准考信息和路线，稳定作息。最后几天以熟悉的题型和轻量开口为主。',tasks:[
 ['review',75,'轻量复查','最后一次整套模拟放在前半段，可替换几次短练；后半段只回顾高频错因。','mock'],
 ['listening',35,'找回听力节奏','重听做错过的片段；不再追新技巧。','sample'],
 ['reading',35,'复查常错题型','重做一组自己最容易丢分的题。','sample'],
 ['writing',50,'回看写作检查清单','用熟悉的题练列提纲，检查有没有完整回应题目。','writing'],
 ['speaking',45,'保持口语手感','短答和话题卡各过一遍，避免背整段模板。','speaking']]}
];
const shift=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return isoDate(d)};
const currentWeek=()=>{const d=new Date();return heShift(-((d.getDay()+6)%7));};
const settings=()=>state.ieltsPractice||{};
const profile=()=>settings();
// Owner-confirmed target. Apply once, preserving future edits and all existing study records.
if(!settings().focus?.confirmedTargetDec17){
 const old=state.ieltsPractice;
 state.ieltsPractice={...old,band:'7.0',focus:{...old?.focus,confirmedTargetDec17:true}};
 if(!saveState())state.ieltsPractice=old;
}
const mode=()=>Object.hasOwn({academic:1,general:1},settings().mode)?settings().mode:'';
const res=(key)=>key==='sample'&&mode()?mode():key;
const fmt=n=>n>=60?Math.floor(n/60)+' 小时'+(n%60?' '+n%60+' 分钟':''):n+' 分钟';
const logTitle='雅思学习记录';
const logs=()=>heEnglish().filter(r=>r.ieltsStudy).sort((a,b)=>b.date.localeCompare(a.date)||String(b.updatedAt).localeCompare(String(a.updatedAt)));
const validDate=d=>heDate(d)||'';
const sum=rs=>rs.reduce((a,r)=>a+(Number(r.minutes)||0),0);
const planPhase=(date=heDay())=>{const exam=validDate(settings().exam);if(exam&&date>=shift(exam,-14))return phases.at(-1);
 return phases.find(p=>p.id!=='final'&&date<=p.end)|| (exam&&date<shift(exam,-14)?phases[4]:phases.at(-1));};
const activePhase=()=>planPhase();
let tab='daily',stage='',entry=null,profileOpen=false,dayView='';
const btn=(label,action,val='',primary=false)=>heBtn(label,action,val,primary?'btn btn-primary es-button':'btn btn-soft es-button');
const openRes=(key,text)=>`<a class="text-link" href="${course[res(key)][2]}" target="_blank" rel="noopener noreferrer">${text||course[res(key)][1]}</a>`;
const sections=['listening','reading','writing','speaking'];
const sectionId=k=>'ielts'+k;
const sectionOf=s=>sections.find(k=>sectionId(k)===s)||'';
const inIelts=s=>s==='ielts'||!!sectionOf(s);
const kinds={lesson:'看课',practice:'练习 / 刷题',review:'复盘'};
const bcPractice='https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/';
const drill={
 listening:[
 ['Part 1 · 表格填空','15–25 分钟','只听一遍先记分。重听错题，区分漏听、更正信息和拼写。'],
 ['Part 2 · 地图或匹配','20–30 分钟','先圈方向词，做完看原文确认是在哪一句走错。'],
 ['Part 3 · 多人讨论','25–35 分钟','专记说话者的态度变化：谁同意、谁改口、最后选了什么。'],
 ['Part 4 · 讲座笔记','25–35 分钟','先读题预测词性，做完把漏听的句子重听并跟读。']
 ],
 reading:[
 ['判断题 · True / False / Not Given','20–30 分钟','每道错题回原文画证据；找不到信息不等于原文反对。'],
 ['段落标题与信息匹配','25–35 分钟','先写每段主旨，再去匹配标题；不要只看重复词。'],
 ['填空与简答','20–30 分钟','圈题干词数要求；做完查词性、拼写和定位。'],
 ['整套限时阅读','60 分钟 + 复盘','选未做过的一套，看哪一篇超时。记录实际做对几题。']
 ],
 writing:[
 ['Task 1 · A 类图表 / G 类书信','20 分钟 + 改稿','A 类先写总体趋势再选关键数据；G 类核对称呼、语气和题目要求。'],
 ['Task 2 · 议论文','40 分钟 + 改稿','先定立场和两段理由，写完对照官方点评，只重写最弱的一段。'],
 ['初稿 → 改稿对照','25–35 分钟','只针对一个问题改一次：回应题目、衔接、用词或句子准确度。']
 ],
 speaking:[
 ['Part 1 · 熟悉话题短答','10–15 分钟','挑一个话题做几题；先直接回答，再给一个真实细节。'],
 ['Part 2 · 话题卡录音','15–20 分钟','准备 1 分钟，说 1–2 分钟。回听停顿，重录一遍。'],
 ['Part 3 · 观点与追问','15–25 分钟','用观点、原因和例子展开；录音后挑一句讲不清楚的话重说。']
 ]
};
const bili='https://www.bilibili.com/video/';
const lessons={
 listenStart:['何琼｜听力入门与填空','第 1 集。先学读题预测和填空，长课可以分段看。','BV1DbMJzCE9Y/'],
 listenMap:['何琼｜地图题定位','第 3 集。看完用一组地图题练方向和路线。','BV1DbMJzCE9Y/?p=3'],
 readJudge:['刘洪波｜判断题：False 怎么判','从原文找反证，区分 False 和 Not Given。','BV17o4y1v7rt/'],
 readMatch:['刘洪波｜段落信息匹配','练如何用关键信息和同义替换定位。','BV1oN411N74q/'],
 writeEssay:['Simon｜Task 2 大作文','从大作文简介开始，再看观点组织和正文段写法。','BV1aScye3EfU/'],
 writeCharts:['九分学长｜A 类图表写作','选集看「小作文」：读图、写概述、挑关键数据。','BV1FG4y1J7br/'],
 writeLetter:['Simon｜G 类书信写作','先看如何选语气，再写全题目要求的要点。','BV18D4y1b7yY/'],
 speakCard:['Keith｜Part 2 话题卡','中文字幕合集第 7 集。看完挑一张卡，自己录一遍。','BV17EPKzuEXD/?p=7'],
 speakWhy:['Keith｜Part 3 怎么展开观点','合集第 13 集。学会展开理由，再用自己的例子回答。','BV1v98MzVEGZ/?p=13']
};
function lessonKeys(k){return {listening:['listenStart','listenMap'],reading:['readJudge','readMatch'],
 writing:['writeEssay',...(mode()==='academic'?['writeCharts']:mode()==='general'?['writeLetter']:['writeCharts','writeLetter'])],
 speaking:['speakCard','speakWhy']}[k];}
const weekLogs=(k)=>logs().filter(r=>(!k||r.ieltsSkill===k)&&r.date>=currentWeek()&&r.date<=heDay());
const weeklyMinutes=k=>Array.from({length:7},(_,i)=>dailyPlan(shift(currentWeek(),i))).filter(d=>d?.skill===k).reduce((n,d)=>n+d.minutes,0);
const specialSection='ielts-special';
function disciplines(k){
 return `<nav class="ielts-sections il-prep-subjects" aria-label="雅思科目">${sections.map(key=>`<button type="button" data-action="yt-subject" data-value="${key}" aria-pressed="${k===key}"${k===key?' aria-current="page"':''}>${names[key]}</button>`).join('')}</nav>`;
}
function specialty(k='listening'){
 return `<div class="es-app ielts-app il-prep-one">
 <section class="es-paper il-prep-overview"><div class="es-row"><h2>雅思备考</h2><small>目标 ${esc(bandLabel(profile().band))} · ${esc(validDate(profile().exam)||'2027 年 9 月')}</small></div>
 ${disciplines(k)}<div class="il-prep-tools"><button type="button" class="text-link" data-action="yt-open-roadmap">备考路线</button><button type="button" class="text-link" data-action="yt-open-profile">成绩与设置</button></div></section>
 ${entry?editor():''}${skillPage(k)}</div>`;
}
function drillSources(k){
 const a=mode(),shared=k==='listening'||k==='speaking',rows=shared?[['academic','官方练习题（A / G 通用）']]:
  a?[[a,a==='academic'?'打开 A 类练习题':'打开 G 类练习题']]:[['academic','A 类练习题'],['general','G 类练习题']];
 return rows.map(([v,title])=>({title,href:`${bcPractice}${v==='academic'?'academic':'general-training'}/${k}`}));
}
const drillLinks=k=>drillSources(k).map(({title,href})=>`<a class="text-link" href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`).join(' ');
function scoreText(r){return Number.isInteger(r.ieltsCorrect)&&Number.isInteger(r.ieltsTotal)&&r.ieltsTotal>0?' · 答对 '+r.ieltsCorrect+'/'+r.ieltsTotal:'';}
function skillPage(k){
 const all=logs(),rows=all.filter(r=>r.ieltsSkill===k),week=weekLogs(k),minutes=sum(week);
 const agenda=Array.from({length:7},(_,i)=>shift(currentWeek(),i)).map(day=>({day,d:dailyPlan(day)})).filter(({d})=>d?.minutes&&(d.key==='intro-0'?'listening':d.skill)===k);
 const done=agenda.filter(({day,d})=>plannedDone(day,d,all)).length;
 const count=week.filter(r=>r.ieltsKind==='practice').length,lessonCount=week.filter(r=>r.ieltsKind==='lesson').length;
 const practiceTitle={listening:'按段刷听力',reading:'按题型刷阅读',writing:'动笔与改稿',speaking:'开口与回听'}[k];
 return `<section class="es-paper il-subject-data"><h2>${names[k]} · 本周统计</h2>
 <dl class="il-stat-row"><div><dt>已记时长</dt><dd>${minutes}<small> 分钟</small></dd></div><div><dt>已勾清单</dt><dd>${agenda.length?`${done}/${agenda.length}`:'—'}</dd></div><div><dt>看课 / 练习记录</dt><dd>${lessonCount} / ${count}</dd></div></dl></section>
 <section class="es-paper il-course"><div class="es-row"><h2>推荐课程</h2><span class="il-platform">哔哩哔哩</span></div>
 <ul class="il-lesson-launch">${lessonKeys(k).map(key=>{const [title,note,id]=lessons[key];return `<li><a class="il-tool-link" href="${bili+id}" title="${esc(note)}" target="_blank" rel="noopener noreferrer">${studyIcon('play')}<span>${title}</span>${studyIcon('external')}</a>${btn('记看课','yt-lesson',key)}</li>`;}).join('')}</ul></section>
 <section class="es-paper"><h2>${practiceTitle}</h2><div class="ielts-meta il-practice-links">${drillLinks(k)}</div>
 <ul class="ielts-tasks il-drills">${drill[k].map(([title,when,desc],i)=>`<li><details><summary>${title}</summary><small>${when}</small><p>${desc}</p></details>${btn('记练习','yt-drill',String(i))}</li>`).join('')}</ul></section>
 <section class="es-paper il-study"><div class="es-row"><h2>本科目记录</h2>${btn('补记一次','yt-new')}</div>
 <details class="il-history"><summary>学习记录（${rows.length} 条 · 累计 ${fmt(sum(rows))}）</summary>${rows.map(recordRow).join('')||'<p class="es-muted">看完课或练完题，回来记时长。</p>'}</details></section>`;
}
const route=`<button type="button" class="btn btn-soft es-button" data-action="open-sub" data-module="english" data-sub="ielts">打开雅思备考</button>`;
const intro=`<section class="es-paper ielts-entry"><div><span class="es-kicker">英语专项</span><h2>雅思备考</h2><p>2027 年 9 月 · 分阶段安排、课程和学习时长</p></div>${route}</section>`;
const formRes=()=>`<form id="ielts-profile" class="ielts-plan">
 <label>考试类型<select name="mode" class="es-field"><option value="">还没决定</option><option value="academic" ${mode()==='academic'?'selected':''}>A 类（学术类）</option><option value="general" ${mode()==='general'?'selected':''}>G 类（培训类）</option></select></label>
 <label>目标总分<select name="band" class="es-field"><option value="">还没决定</option>${Array.from({length:17},(_,i)=>(1+i/2).toFixed(1)).map(x=>`<option ${Number(profile().band)===Number(x)?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>具体考试日期（选填）<input type="date" class="es-field" name="exam" value="${esc(validDate(profile().exam))}"></label>
 <label>从哪天开始<input type="date" class="es-field" name="start" value="${esc(validDate(profile().start))}"></label>
 <p role="alert" class="es-error"></p><button type="submit" class="btn btn-primary es-button">保存目标</button></form>`;
function rowTask(p,t,i){
 const [skill,min,title,desc,key]=t,code=p.id+'-'+i,mins=sum(logs().filter(x=>x.ieltsTask===code&&x.date>=currentWeek()&&x.date<=heDay()));
 return `<li><div><span class="es-kicker">${names[skill]} · 建议 ${min} 分钟</span><h3>${title}</h3><p>${desc}</p><div class="ielts-meta">${skill==='review'?openRes(key,'打开复盘资料'):jump(names[skill]+'课程与练习',skill)}${mins?`<span>本周已记 ${mins} 分钟</span>`:''}</div></div>${btn('记时长','yt-new',code)}</li>`;
}
function plan(){
 const m=mode(),s=profile(),exact=validDate(s.exam);
 return `<section class="es-paper"><div class="es-row"><div><h2>备考设置（选填）</h2><p class="es-muted">${m?(m==='academic'?'A 类学术类':'G 类培训类'):'考试类型未定'}${s.band?' · 目标 '+esc(s.band):''}${exact?' · '+esc(exact):''}</p></div>${btn(profileOpen?'收起目标':'设置目标','yt-profile')}</div>
 ${profileOpen?formRes():''}</section>${wholePlan(dailyPlan(heDay()))}`;
}
const dailyStart=()=>validDate(settings().start)||'2026-12-17';
const pickedDay=()=>validDate(dayView)||heDay();
function nextPlannedDay(rows){
 const today=heDay(), first=dailyStart(), n=IELTSDaily.dayDiff(today,first);
 if(n<0)return first;
 if(n<21){
  for(let i=0;i<=Math.min(13,n);i++){const date=shift(first,i),d=dailyPlan(date);if(d?.minutes&&!savedDay(rows,date,d))return date;}
 }
 return today;
}
const prepLink={format:course.format[2],listening:course.listening[2],writing:course.writing[2],speakPart1:course.speaking[2],a2:'https://learnenglish.britishcouncil.org/free-resources/listening/a2'};
const prepName={format:'官方考试结构',listening:'官方听力题型',writing:'官方写作样例和评分说明',speakPart1:'官方口语流程与示范',a2:'分级听力：A2 入门材料'};
const rawLink=(title,href)=>`<a class="il-daily-link" href="${href}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`;
const guideSources=k=>k==='writeMode'?(mode()==='general'?guideSources('writeLetter'):mode()==='academic'?guideSources('writeCharts'):[...guideSources('writeCharts'),...guideSources('writeLetter')]):lessons[k]?[{title:'B 站：'+lessons[k][0],href:bili+lessons[k][2],icon:'play'}]:prepLink[k]?[{title:prepName[k],href:prepLink[k],icon:'book'}]:[];
const guideLink=k=>guideSources(k).map(({title,href})=>rawLink(title,href)).join('');
const practiceKinds={listen:'listening',read:'reading',write:'writing',speak:'speaking'};
const practiceSources=k=>practiceKinds[k]?drillSources(practiceKinds[k]):k==='mock'?[{title:'官方整套练习',href:course.mock[2]}]:k==='a2'?guideSources('a2'):[];
const practiceLink=k=>({listen:()=>drillLinks('listening'),read:()=>drillLinks('reading'),write:()=>drillLinks('writing'),speak:()=>drillLinks('speaking'),mock:()=>openRes('mock','打开官方免费的整套练习'),a2:()=>guideLink('a2')})[k]?.()||'';
const dailyPhase=date=>{const id=planPhase(date).id;return id==='final'&&!validDate(profile().exam)?'mock':id==='start'?'base':id;};
function dailyPlan(date){
 const exam=validDate(profile().exam);
 if(exam&&date>=exam||!exam&&date>'2027-09-30')return null;
 return IELTSDaily.plan(date,dailyStart(),dailyPhase(date));
}
const dayKey=(date,d)=>date+'|'+d.key;
const savedDay=(rows,date,d)=>rows.find(r=>r.ieltsDaily===dayKey(date,d)&&r.date===date);
const studyTitle=t=>String(t||'').replace(/^\s*第\s*([0-9]+)\s*天复习\s*[：:]\s*/,(_,n)=>`隔 ${n} 天复习：`).replace(/^\s*第\s*[0-9一二三四五六七八九十两]+\s*天\s*[：:·–—-]\s*/,'');
const sessionTitle=d=>d.key==='intro-0'?'听力 Part 1 · 笔记填空':studyTitle(d.title);
const firstQuestions='https://ielts.inspera.com/player/?assessmentRunId=189696078&context=exam';
const firstAnswers='https://takeielts.britishcouncil.org/sites/default/files/%5Bdownloads%5D/ielts-listening-computer-delivered-note-completion-answer-key.pdf';
function studyIcon(k){
 const p={play:'<path d="M8 5l12 7-12 7z"/>',book:'<path d="M4 6a2 2 0 0 1 2-2h5l1 2 1-2h5a2 2 0 0 1 2 2v13h-5l-3 1-3-1H4z"/><path d="M12 6v14"/>',check:'<path d="m5 12 4 4 10-10"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',external:'<path d="M13 5h6v6m0-6-8 8"/><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/>',headphones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/>'};
 p.pen='<path d="m4 20 4-.9L19 8l-3-3L5 16zM14 7l3 3m1-7 3 3"/>';
 p.mic='<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6"/>';
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p[k]||p.book}</svg>`;
}
function practiceMarks(date,d){return Array.isArray(settings().sessionMarks)?settings().sessionMarks.find(x=>x?.key===dayKey(date,d))||{}:{};}
function putPracticeMark(date,d,field,on){
 if(date>heDay())return false;
 const old=settings(),key=dayKey(date,d),all=Array.isArray(old.sessionMarks)?old.sessionMarks:[],mark=practiceMarks(date,d);
 if(Boolean(mark[field])===on)return true;
 state.ieltsPractice={...old,sessionMarks:[...all.filter(x=>x?.key!==key).slice(-299),{...mark,key,[field]:on}]};
 if(saveState())return true;state.ieltsPractice=old;return false;
}
function paintStudyRail(root,marks){
 for(const [k,on,next] of [['material',marks.opened,'已打开'],['check',marks.checked,'已核对']]){
  const e=root.querySelector(`[data-il-step="${k}"]`);if(!e)continue;
  e.dataset.done=String(Boolean(on));const label=e.querySelector('small');if(label)label.textContent=on?next:k==='material'?'未打开':'待核对';
 }
 const log=root.querySelector('[data-il-step="record"]');const meter=root.querySelector('progress');
 if(meter)meter.value=Number(Boolean(marks.opened))+Number(Boolean(marks.checked))+Number(log?.dataset.done==='true');
}
function materialCards(d){
 const skill=d.key==='intro-0'?'listening':d.skill, icons={listening:'headphones',reading:'book',writing:'book',speaking:'headphones',review:'check'};
 const rs=d.key==='intro-0'?[{title:'打开听力样题',hint:'Part 1 · 先做 5 题',href:firstQuestions,icon:icons[skill]}]:[
  ...guideSources(d.lesson),...(d.practice===d.lesson?[]:practiceSources(d.practice))];
 return Array.from(new Map(rs.map(x=>[x.href,x])).values()).map(({title,href,icon,hint})=>`<a class="il-tool-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer" data-il-open-material>${studyIcon(icon||icons[skill])}<span>${esc(title)}${hint?`<small>${esc(hint)}</small>`:''}</span>${studyIcon('external')}</a>`).join('');
}
function trainingHints(d){
 if(d.key==='intro-0')return '<ul class="il-session-hints"><li>先听一次，不暂停、不查词。即使页面要求做完整组，今天只统计前 5 题。</li><li>遮住答案，挑一道错题再听一遍。全对就回听最没把握的一空。</li></ul>';
 return `<ul class="il-session-hints">${d.steps.map(([,t])=>`<li>${esc(t)}</li>`).join('')}</ul>`;
}
const shortDrill={
 listening:'选前 5 题，不暂停听一遍。对完答案，只回听最没把握的一题。',
 reading:'先做 3 题。每题在原文划一处依据，最后核对答案。',
 writing:'只写一个正文段（观点、理由、例子）。改一处，再保存原稿和改稿。',
 speaking:'答一题，录 30 秒。卡词就换简单说法，再用同一题重录一次。',
 review:'闭卷重做一个最不稳的点，再对照上次的答案或作品。'
};
function practiceConsole(d,date,saved,now){
 const marks=practiceMarks(date,d),canSave=date<=now,first=d.key==='intro-0',kind=first?'听力':names[d.skill];
 const stateLine=(k,title,on,status,icon)=>`<li data-il-step="${k}" data-done="${Boolean(on)}"><span class="il-step-icon">${studyIcon(icon)}</span><span><b>${title}</b><small>${status}</small></span></li>`;
 const cards=materialCards(d);
 const quickTip=shortDrill[first?'listening':d.skill]||shortDrill.review;
 const resultOptions='<option value="">练习结果（选填）</option><option value="independent">能独立完成</option><option value="retry">还想再练一次</option>';

 const tally=Number(Boolean(cards&&marks.opened))+Number(Boolean(marks.checked))+Number(Boolean(saved));
 return `<section class="es-paper il-practice-console" id="il-continue-task" data-il-session="${esc(date)}" aria-labelledby="il-session-title">
 <header class="il-console-head"><div><span class="es-kicker">${date===now?'今天':date<now?'补练':'未来安排'} · ${esc(kind||'雅思')}</span><h2 id="il-session-title" tabindex="-1">${esc(sessionTitle(d))}</h2></div><span class="il-time-chip">${studyIcon('clock')}${fmt(d.minutes)}</span></header>
 <ol class="il-session-rail" aria-label="练习进度" aria-live="polite">${cards?stateLine('material','材料',marks.opened,marks.opened?'已打开':'未打开','book'):''}${stateLine('check','核对',marks.checked,marks.checked?'已核对':'待核对','check')}${stateLine('record','记录',saved,saved?fmt(saved.minutes):'未记录','clock')}</ol>
 <progress class="il-session-meter" value="${tally}" max="${cards?3:2}" aria-label="本次流程已完成的操作"></progress>
 ${!saved&&canSave?`<details class="il-quick-option"><summary>今天只有 10 分钟</summary><p>${esc(quickTip)}</p></details>`: ''}
 ${cards?`<div class="il-material-actions${first?' il-first-material':''}">${cards}</div>`:''}
 <div class="il-console-extra"><details class="il-check-practice"><summary>${studyIcon('check')}<b>核对练习</b></summary>
 ${first?`<div class="il-day-links"><a class="il-tool-link" href="${firstAnswers}" target="_blank" rel="noopener noreferrer">${studyIcon('book')}<span>官方答案</span>${studyIcon('external')}</a>${practiceLink('listen')}</div>`:`<p class="il-check-output">${esc(d.deliver)}</p>`}
 ${canSave?`<label class="il-check-toggle"><input type="checkbox" data-il-check ${marks.checked?'checked':''}>已核对</label>`:''}</details>
 <details><summary>${studyIcon('book')}<b>练法提示</b></summary>${d.focus?`<p><b>重点：</b>${esc(d.focus)}</p>`:''}${trainingHints(d)}</details></div>
 ${saved?`<div class="il-console-logged"><span>${studyIcon('check')}已记 ${fmt(saved.minutes)}${scoreText(saved)}${saved.ieltsOutcome==='independent'?' · 能独立完成':saved.ieltsOutcome==='retry'?' · 留待回练':''}</span>${btn('编辑记录','yt-edit',saved.id)}${heDeleteBtn(saved,'yt-delete','删除记录')}${nextPlannedDay(logs())!==date?btn('接着练下一项','yt-day-current'):''}</div>`:canSave?`<form id="ielts-quick-log" class="il-quick-log" data-date="${esc(date)}"><label>实际用时<input class="es-field" type="number" name="minutes" min="1" max="720" step="1" inputmode="numeric" required placeholder="分钟"></label><button class="btn btn-primary es-button" type="submit">记时长</button>${btn('详细记录','yt-day-log',date)}<details class="il-quick-result"><summary>补记练习结果</summary><select class="es-field" name="outcome" id="il-quick-outcome" aria-label="练习结果">${resultOptions}</select><input class="es-field" name="checkpoint" maxlength="120" aria-label="下次重点" placeholder="下次重点（选填）"></details><p class="es-error" role="alert"></p></form>`:'<span class="es-muted">到当天可记录时长。</span>'}
 </section>`;
}
function dueReviews(date,rows){
 const known=new Set(rows.map(r=>r.ieltsReviewKey).filter(Boolean));
 return rows.filter(r=>(r.ieltsDaily||(r.ieltsFocus&&r.ieltsKind!=='review'))&&r.date<date&&IELTSDaily.dayDiff(date,r.date)<=30).map(r=>{
   const offset=[7,3,1].find(o=>shift(r.date,o)<=date);
   return {r,offset,key:r.id+'|'+offset,due:shift(r.date,offset)};
 }).filter(x=>x.offset&&!known.has(x.key)).sort((a,b)=>b.due.localeCompare(a.due)||b.r.date.localeCompare(a.r.date));
}
function reviewCard(x){
 const tip=IELTSDaily.review[x.r.ieltsSkill]||IELTSDaily.review.review;
 return `<li><div><h3>${esc(studyTitle(x.r.title))}</h3><small>${x.r.date} 学习 · 间隔 ${x.offset} 天 · 建议 5 分钟</small><p>${tip}</p>${x.r.notes?`<p class="il-review-note">上次记下：${esc(x.r.notes)}</p>`:''}</div>${btn('记已复习','yt-review-due',x.key)}</li>`;
}
function renderReviewPlan(date,rows,compact=false){
 if(date!==heDay())return '';
 const all=dueReviews(date,rows),today=rows.filter(r=>r.ieltsReviewKey&&r.date===date).length;
 if(compact){
  const chosen=all.find(x=>x.r.ieltsOutcome==='retry')||all[0];
  return chosen?`<section class="es-paper il-review-compact il-next-review"><div class="es-row"><h2>回练一项</h2><small>约 5 分钟</small></div><ul class="ielts-tasks">${reviewCard(chosen)}</ul>${all.length>1?`<details><summary>另外 ${all.length-1} 项</summary><ul class="ielts-tasks">${all.filter(x=>x!==chosen).map(reviewCard).join('')}</ul></details>`:''}</section>`:
  today?`<section class="es-paper il-review-compact"><div class="es-row"><h2>回练</h2><small>今日已记 ${today} 项</small></div></section>`:'';
 }
 return `<section class="es-paper il-daily-review"><div class="es-row"><h2>到期复习</h2><span>今日已记 ${today} 项</span></div>
 <p>学过后第 1、3、7 天回来。先闭卷重做，再看答案；如果还错，换一道同类题再练。漏了一次不补堆积，只接着做最近一次到期的复习。</p>
 ${all.length?`<ul class="ielts-tasks">${all.slice(0,3).map(reviewCard).join('')}</ul>${all.length>3?`<details><summary>还有 ${all.length-3} 项，可之后再练</summary><ul class="ielts-tasks">${all.slice(3).map(reviewCard).join('')}</ul></details>`:''}`:'<p class="es-muted">当前没有待复习。完成并保存每日任务后，这里会出现要回练的内容。</p>'}</section>`;
}
function daily(overall=false){
 const rows=logs(), date=overall&&!validDate(dayView)?nextPlannedDay(rows):pickedDay(), now=heDay(), exam=validDate(profile().exam), first=dailyStart(), d=dailyPlan(date);
 const base=shift(first,Math.max(0,Math.floor(IELTSDaily.dayDiff(date,first)/7)*7));
 const week=Array.from({length:7},(_,i)=>shift(base,i)).map(day=>({day,p:dailyPlan(day)}));
 const openCount=week.filter(x=>x.p?.minutes).length,doneCount=week.filter(x=>x.p?.minutes&&savedDay(rows,x.day,x.p)).length;
 const goal=week.reduce((m,x)=>m+(x.p?.minutes||0),0);
 const current=rows.filter(r=>r.date>=base&&r.date<=week.at(-1).day);
 const saved=d?savedDay(rows,date,d):null;
 const nowText=date===now?'今天':date<now?'补做往日计划':'预览未来计划';
 return `
 ${!d?`<section class="es-paper"><h2>${date<first?'还没到开学日':(exam&&date===exam?'考试日':'这个日期没有安排')}</h2><p>${date<first?'回到开学日，或在「阶段路线 → 设置目标」调整开始日期。': '学习记录仍可查看。考试时间以你的报名确认信息为准。'}</p>${date<first?btn('去开学日','yt-day',first):''}</section>`:
 d.minutes?practiceConsole(d,date,saved,now):`<section class="es-paper il-day-plan" id="il-continue-task">
 <span class="es-kicker">${nowText} · ${phaseShort[phaseId(d,date)]||'雅思'}</span>
 <h2 id="il-session-title" tabindex="-1">${esc(sessionTitle(d))}</h2>
 <p class="il-day-duration">休息日</p>
 ${trainingHints(d)}</section>`}
 <section class="es-paper il-daily-week"><details ${date!==now?'open':''}><summary>查看七天安排 · 已完成 ${doneCount} / ${openCount} 天</summary>
 <div class="il-day-nav">${btn('上一周','yt-day',shift(date,-7))}<input type="date" aria-label="查看日期" id="ielts-daily-date" value="${date}">${btn('下一周','yt-day',shift(date,7))}${btn('回今天','yt-day',now)}${overall?btn('回下一项','yt-day-current'):''}</div>
 <div class="il-week-days" aria-label="选择当天">${week.map(x=>`<button type="button" data-action="yt-day" data-value="${x.day}" aria-pressed="${x.day===date}"><small>${'日一二三四五六'[new Date(x.day+'T12:00:00').getDay()]}</small><b>${Number(x.day.slice(5,7))}/${Number(x.day.slice(8))}</b><small>${!x.p?'—':savedDay(rows,x.day,x.p)?'已完成':x.p.minutes?x.p.minutes+' 分':'休息'}</small></button>`).join('')}</div>
 <p class="es-muted">这七天：实际 ${fmt(sum(current))} · 主线建议 ${fmt(goal)}（到期复习另计）</p></details></section>
 ${renderReviewPlan(overall?now:date,rows,overall)}
 ${overall?focusOverviewHero(bandLabel(profile().band),validDate(profile().exam)||'2027 年 9 月')+wholePlan(d,now,true):''}
 ${overall?'<section class="es-paper il-help-stack"><details><summary>备考帮助</summary>':''}
 <section class="${overall?'':'es-paper '}il-how"><details><summary>第一次考雅思：四科与 A / G 怎么分</summary><p>先了解自己报考的用途，再向学校或所申请的机构核对需要哪一类。A / G 的听力和口语相同，今天的听力练习不受考试类型影响。</p><div class="il-day-links">${guideLink('format')}${btn('去设置考试类型','yt-plan-target')}</div></details></section>
 <section class="${overall?'':'es-paper '}il-how"><details><summary>如果连普通英语也听不懂，先走 7 天基础版</summary>
 <p>每天 20 分钟。听力：听一段短对话，对照文本跟读，再不看文本复述。阅读：读短讯息，弄清谁在说什么，再写 3 个短句。口语：用自己的名字、家乡和日常活动录 30 秒。周末闭卷重做一次，再休息。</p>
 <div class="il-day-links">${rawLink('A1 听力：认识新同学','https://learnenglish.britishcouncil.org/free-resources/listening/a1/meeting-other-students')}${rawLink('A1 阅读：给朋友发短信','https://learnenglish.britishcouncil.org/free-resources/reading/a1/text-messages-friend')}</div>
 <p>能不靠翻译听懂大意、读出关键信息并说三句自己的话，就开始雅思摸底。还做不到就换同级材料再练一轮，不用硬刷真题。</p></details></section>
 <section class="${overall?'':'es-paper '}il-how"><details><summary>看课、刷题和复习，怎样才算学会？</summary><p><b>看课：</b>先看 10 分钟，关掉视频自己讲出一步，然后做小题验证。长课不用一天看完。</p><p><b>错题：</b>只记一个关键证据和一句下次怎么做。听力抄错句、阅读圈原文、写作保留改稿、口语留录音。</p><p><b>巩固：</b>不看答案能自己做出来只是第一步，换一题也会才算掌握。老是错就把任务缩成一题、一句话或 30 秒。</p><p><b>时间：</b>漏一两天先补最早没懂的一天，不把两天并成一次。尚未设定考试日时，9 月按模考节奏预览，填了日期才从考前 14 天切到轻练。</p></details></section>${overall?'</details></section>':''}`;
}

function editor(){
 const v=entry||{};
 return `<section class="es-paper" id="ielts-editor"><div class="es-row"><h2>${v.id?'编辑学习记录':'记学习时长'}</h2>${btn('取消','yt-cancel')}</div>
 <form id="ielts-log" class="ielts-plan ${v.ieltsDaily||v.ieltsReviewKey||v.ieltsFocus?'il-daily-form':''}">
 <label>日期<input class="es-field" required type="date" name="date" value="${esc(v.date||heDay())}" max="${heDay()}" ${v.ieltsFocus?`min="${v.ieltsFocus.split('|')[0]}"`:''} ${v.ieltsDaily||v.ieltsReviewKey?'readonly':''}></label>
 <label>学了多久（分钟）<input class="es-field" name="minutes" type="number" inputmode="numeric" min="1" max="720" required value="${esc(v.minutes||'')}" placeholder="例如 35"></label>
 <label>类别<select name="skill" class="es-field">${Object.entries(names).map(([k,n])=>`<option value="${k}" ${v.skill===k?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>活动<select name="activity" class="es-field"><option value="">未分类</option>${Object.entries(kinds).map(([k,n])=>`<option value="${k}" ${v.ieltsKind===k?'selected':''}>${n}</option>`).join('')}</select></label>
 <div class="il-score ielts-wide" ${['listening','reading'].includes(v.skill)&&v.ieltsKind==='practice'?'':'hidden'}><label>答对几题（选填）<input name="correct" type="number" inputmode="numeric" min="0" max="1000" class="es-field" value="${esc(v.ieltsCorrect??'')}"></label><label>共做几题（选填）<input name="total" type="number" inputmode="numeric" min="1" max="1000" class="es-field" value="${esc(v.ieltsTotal??'')}"></label></div>
 <label class="ielts-wide">学习内容<input class="es-field" name="title" required maxlength="100" value="${esc(v.ieltsDaily||v.ieltsReviewKey?studyTitle(v.title):v.title||'')}" placeholder="例如：听力题型课 + 精听"></label>
 <label class="ielts-wide">收获 / 下次要练什么（选填）<textarea class="es-field" rows="3" maxlength="1500" name="notes">${esc(v.notes||'')}</textarea></label>
 <p class="es-error" role="alert"></p><button type="submit" class="btn btn-primary es-button">保存学习记录</button></form></section>`;
}
function recordRow(r){
 return `<article class="ielts-record"><div class="es-row"><div><b>${esc(studyTitle(r.title))}</b><small>${esc(r.date)} · ${names[r.ieltsSkill]||'备考'} · ${fmt(Number(r.minutes)||0)}${kinds[r.ieltsKind]?' · '+kinds[r.ieltsKind]:''}${scoreText(r)}</small></div><div class="he-actions">${btn('编辑','yt-edit',r.id)}${heDeleteBtn(r,'yt-delete')}</div></div>${r.notes?`<p>${esc(r.notes)}</p>`:''}</article>`;
}
function history(){
 const rows=logs(),old=heEnglish().filter(x=>x.ieltsExercise);
 return `<section class="es-paper"><div class="es-row"><h2>学习记录</h2>${btn('记学习时长','yt-new','',true)}</div>
 ${rows.map(recordRow).join('')||'<p class="es-muted">还没记录。看完课或做完练习，填实际花的分钟数就好。</p>'}
 ${old.length?`<details class="ielts-record"><summary>此前的雅思练习（${old.length} 条，不计入新时长）</summary>${old.map(r=>`<div class="ielts-record"><p>${esc(r.date)} · ${esc(r.title)}${r.ieltsResult?' · '+esc(r.ieltsResult):''}</p><div class="he-actions">${btn('编辑','yt-legacy-edit',r.id)}${heDeleteBtn(r,'yt-delete')}</div></div>`).join('')}</details>`:''}</section>`;
}
const scoreGuide='https://www.ielts.org/take-a-test/your-results/ielts-scoring-in-detail';
const focusCfg=()=>settings().focus||{};
const bandValid=v=>Number.isFinite(Number(v))&&String(v||'')!==''&&Number(v)>=1&&Number(v)<=9&&Number.isInteger(Number(v)*2);
const bandLabel=v=>bandValid(v)?Number(v).toFixed(1):'未填';
const focusSkill=k=>sections.includes(k)?k:'';
const minutesAllowed=[90,120,180,240,300,360,420,600];
const focusBudget=()=>minutesAllowed.includes(focusCfg().minutes)?focusCfg().minutes:180;
const focusSources={test:'正式考试',feedback:'模考或老师评估',guess:'自估（仅供参考）'};
const focusIssues={
 listening:{
  spell:['拼写 / 数字','listenStart','listen','做一小组 Part 1 填空。第一遍不暂停；错空只回听原句，记录是数字、拼写还是词尾。','换一组含数字和姓名的新题。遮住旧答案，检查同一种拼写错误有没有减少。','前后题量与对题数；最常错的一种拼写。'],
  distract:['干扰项 / 改口','listenMap','listen','做一组匹配或选择题。把原先提到的答案和最后确认的答案分开记，不补猜。','换一组多人对话，专听否定、转折和改口。重做旧题后再做新题。','至少记录一道错题的信号词和最终答案。'],
  pace:['跟不上 / 读题慢','listenStart','listen','先扫一组填空，圈出数字、人名或地点，再原速听一遍。只挑两句漏听句做精听。','换一组新题，不提前阅读原文；比较预读后漏掉的题数。','记录是否因没预读而漏题，保留两句漏听原文。']
 },
 reading:{
  locate:['定位 / 同义替换','readMatch','read','做 5–8 道定位或匹配题，为每题标段落；写下 3 组题干到原文的替换。','用另一篇短文做同题型，先写证据再选答案，不凭印象找原词。','前后正确数；为两道错题标出原文证据。'],
  judge:['判断混淆','readJudge','read','做一组 True / False / Not Given；有反证才判 False，找不到证据不直接判反。','换没见过的一组，先圈范围词和否定词，再写证据。','写出 1 组 False 与 Not Given 的不同证据。'],
  timing:['做不完 / 耗时','readMatch','read','计时做一组匹配；划出最拖时的两题，记真正卡在找段落还是读句子。','换一篇材料，用上次定下的跳题规则，再比较用时和正确数。','记每组用时、完成题数和答对题数。']
 },
 writing:{
  develop:['论点展开不够','writeEssay','write','选一题 Task 2，先写立场，再用「理由＋具体例子」写一个正文段；先写再看示范。','换一个话题写同类型段落，核对例子是否真的支持你的理由。','留初稿、改稿，标出哪一句让论证更具体。'],
  task1:['Task 1 漏要点','writeMode','write','A 类先写一句总体趋势再挑数据；G 类先定收件人、语气和三个要点，练一份短提纲。','换图表或书信题，闭卷列提纲；检查是否漏总体趋势或书信要点。','留一份提纲和一条下次检查项。'],
  clarity:['句子 / 结构不清','writing','write','选自己一段旧写作，检查每句能否支持段落主旨；只修最影响理解的句子。','换一题写段落，检查有没有重复犯同样的句子错误。','保留修改前后两句，用官方评分说明自查，不自行换分。']
 },
 speaking:{
  fluency:['停顿 / 说不长','speakCard','speak','挑一张 Part 2 卡：准备 1 分钟，录 1–2 分钟。回听停顿最多的一段，改用自己的真实细节后重录。','换张卡，准备时间一样；比较停顿和是否讲完，不背原回答。','两段录音各记用时，写出一个有效改动。'],
  detail:['答得太短 / 缺细节','speakPart1','speak','做 3 个 Part 1 短答：先回答，再补一个真实细节，录完回听。','用新话题录三题；回听能否直接回答，不为了变长堆词。','留一条回答的改前与改后版本。'],
  follow:['Part 3 不会展开','speakWhy','speak','找一道 Part 3，录「观点 → 原因 → 例子」。选一句讲不清楚的话重说。','换一题，自己加一个为什么或反例，听是否讲完整。','录一条追问，标出这次补上的理由。']
 }
};
function bandSelect(name,label,v,empty='还没填'){
 return `<label>${label}<select class="es-field" name="${name}"><option value="">${empty}</option>${Array.from({length:17},(_,i)=>(1+i/2).toFixed(1)).map(b=>`<option value="${b}" ${Number(v)===Number(b)?'selected':''}>${b}</option>`).join('')}</select></label>`;
}
function issueFor(k){const o=focusIssues[k], id=focusCfg().issues?.[k];return o[Object.hasOwn(o,id)?id:Object.keys(o)[0]];}
function focusRank(){
 const f=focusCfg(), base={...f.current}, changed=f.mode!==undefined&&f.mode!==mode();if(changed){delete base.reading;delete base.writing;}const measured=sections.filter(k=>bandValid(base[k])), forced=focusSkill(f.weak);
 const floor=bandValid(f.floor)?Number(f.floor):null, trusted=f.source&&f.source!=='guess';
 const order=[...sections].sort((a,b)=>{
  if(a===forced||b===forced)return a===forced?-1:1;
  const score=k=>!bandValid(base[k])?100:trusted&&floor&&Number(base[k])<floor?Number(base[k])-20:Number(base[k]);
  return score(a)-score(b);
 });
 return {order,known:!!forced||measured.length===4,forced,measured,base,floor,changed};
}
function focusTrail(){
 const {order,base,measured}=focusRank(), budget=focusBudget(), [a,b,c,d]=order;
 const mean=measured.length===4?sections.reduce((n,k)=>n+Number(base[k]),0)/4:null;
 const longGap=bandValid(profile().band)&&mean!==null&&Number(profile().band)-mean>=1;
 const nearGoal=bandValid(profile().band)&&mean!==null&&Number(profile().band)-mean<=.5;
 const skills=[a,b,a,c,d,'review'], mul=longGap?[.27,.14,.22,.12,.12]:nearGoal?[.20,.16,.16,.16,.16]:[.24,.15,.19,.13,.13];
 let used=0;return skills.map((k,i)=>{
  const min=i===5?budget-used:Math.round(budget*mul[i]);used+=min;
  if(k==='review')return {i,k,min,name:'周末小测与复盘',body:'先闭卷重做本周最有代表性的一处错误；再换同类新题。保存证据，决定下周继续补这一科，还是换另一科。',evidence:'用新题核验，别把记得答案算成提分。'};
  const [issue,lesson,practice,first,again,evidence]=issueFor(k);
  const phase=activePhase().id, modeNote=phase==='timed'||phase==='mock'?'先计时独立做，再回来看方法。':phase==='final'?'优先复做熟悉的旧问题，不追新题。':'先练小组，不必看完整节课。';
  return {i,k,min,lesson,practice,name:names[k]+' · '+(i===2?'换新题验证':issue),body:(i===2?again:first)+' '+modeNote,evidence};
 });
}
const focusOpen=(s,label,prime=false)=>`<button type="button" class="btn ${prime?'btn-primary':'btn-soft'} es-button" data-action="open-sub" data-module="english" data-sub="${s}">${label}</button>`;
const focusIntro=()=>`<section class="es-paper ifoc-fork"><div><span class="es-kicker">英语学习</span><h2>我的雅思备考</h2><p>起点 → 目标 → 本周练什么。先看下一步，再看完整路线。</p>${focusOpen('ieltsfocus','打开提分工作台',true)}</div><div><h3>英语教学</h3><p>备课、练习设计和课后反馈，不计入我的备考时长。</p>${focusOpen('teaching','打开教学备课')}</div></section>`;
const focusMove=(to,label)=>btn(label,'yt-focus-tab',to);
let focusTab='overview',focusEdit=false,teachEdit=null;
function focusForm(){
 const f=focusCfg();
 return `<form id="ielts-focus-form" class="ielts-plan ifoc-form">
 ${bandSelect('band','目标总分',profile().band,'还没定')}${bandSelect('floor','单项最低要求（选填）',f.floor,'没有或不确定')}
 <label>考试类别<select class="es-field" name="mode"><option value="">还没确定</option><option value="academic" ${mode()==='academic'?'selected':''}>A 类</option><option value="general" ${mode()==='general'?'selected':''}>G 类</option></select></label>
 <label>每周可学时间<select class="es-field" name="minutes">${minutesAllowed.map(m=>`<option value="${m}" ${focusBudget()===m?'selected':''}>${fmt(m)}${!f.minutes&&m===180?'（试排起点）':''}</option>`).join('')}</select></label>
 <label>四科分数来源<select class="es-field" name="source"><option value="">还没测过</option>${Object.entries(focusSources).map(([k,n])=>`<option value="${k}" ${f.source===k?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>优先补哪科（选填）<select class="es-field" name="weak"><option value="">按分数与单项线建议</option>${sections.map(k=>`<option value="${k}" ${f.weak===k?'selected':''}>${names[k]}</option>`).join('')}</select></label>
 ${sections.map(k=>`<fieldset><legend>${names[k]}</legend>${bandSelect(k,'当前分数',focusRank().base[k])}<label>练习时主要卡在哪<select class="es-field" name="issue-${k}"><option value="">先试常见题型</option>${Object.entries(focusIssues[k]).map(([id,v])=>`<option value="${id}" ${f.issues?.[k]===id?'selected':''}>${v[0]}</option>`).join('')}</select></label></fieldset>`).join('')}
 <p class="es-error" role="alert"></p><button type="submit" class="btn btn-primary es-button">保存我的成绩与设置</button></form>`;
}
function skipScore(){return '<p class="es-muted">没测过可以留空。四级和主观感觉不会被换算成雅思分；听读小题只记对题数，写说先留作品和反馈。</p>';}
function focusProfile(){
 const f=focusCfg(), rank=focusRank(), first=f.history?.find(x=>x.mode===mode()&&x.source===f.source), done=f.measuredAt||'';
 const labels={listening:'完整听力用 40 题记原始正确数；短练不要推总分。',reading:'选你的 A/G 类，整套限时后记正确数和最耗时题型。',writing:'留 Task 2 初稿，按官方四项标准对照；有老师或可靠评估再填分。',speaking:'录一次 Part 2 和 Part 3；保留音频或文字笔记，有可靠评估再填分。'};
 return `<section class="es-paper ifoc-card"><div class="es-row"><h2>起点与目标</h2>${btn(focusEdit?'收起设置':'填写我的起点','yt-focus-edit','',true)}</div>
 <p class="ifoc-target">目标总分 <strong>${bandLabel(profile().band)}</strong>${rank.floor?' · 单科最低 '+bandLabel(rank.floor):''}</p>
 <p class="es-muted">${done?'最近记录 '+esc(done)+' · '+esc(focusSources[f.source]||'未评估'):'还没有起点记录。可以先做官方样题，再回来记录。'}</p>
 <ul class="ifoc-scores">${sections.map(k=>{const x=rank.base[k],prev=first?.scores?.[k],delta=bandValid(prev)&&bandValid(x)?Number(x)-Number(prev):null;return `<li><b>${names[k]}</b> <strong>${bandLabel(x)}</strong>${delta!==null&&first.day!==done?` <small>相比首测 ${delta>0?'+':''}${delta.toFixed(1)}</small>`:''} ${bandValid(x)&&rank.floor?'<small>距单项线 '+Math.max(0,rank.floor-Number(x)).toFixed(1)+'</small>':''}</li>`;}).join('')}</ul>
 ${rank.changed?'<p class="es-muted">考试类别已变，阅读和写作先不沿用上次分数。更新后再比较。</p>':''}${focusEdit?skipScore()+focusForm():focusMove('week','查看按短板微调的安排')}</section>
 <section class="es-paper ifoc-card"><h2>没成绩？先留四科起点</h2><ol class="ifoc-list">${sections.map(k=>`<li><h3>${names[k]}</h3><p>${labels[k]}</p><div class="il-day-links">${drillLinks(k)}</div>${focusOpen(sectionId(k),'去'+names[k]+'区记录')}</li>`).join('')}</ol>${rawLink('IELTS 官方评分说明',scoreGuide)}</section>`;
}
const focusWeekKey=(plan)=>currentWeek()+'|'+plan.i+'|'+plan.k+'|'+plan.name;
const focusSaved=(plan)=>weekLogs().find(r=>r.ieltsFocus===focusWeekKey(plan));
function focusWeek(){
 const f=focusCfg(), rank=focusRank(), rows=focusTrail(), next=rows.find(x=>!focusSaved(x)), total=sum(weekLogs()), count=rows.filter(x=>focusSaved(x)).length;
 const mean=rank.measured.length===4?sections.reduce((n,k)=>n+Number(rank.base[k]),0)/4:null;
 const gap=bandValid(profile().band)&&mean!==null?Number(profile().band)-mean:null;
 const approach=gap!==null&&gap>=1?'离目标还有一段距离：本周先把较多时间给最弱一科，连续两次用不同材料练同一个问题。':gap!==null&&gap<=.5?'接近目标了：四科分配会更均衡，用新题看限时表现是否稳定，并检查单项线。':'先把最弱一科练两次，其余三科不断练。';
 const anchor=next?btn('跳到下一项','yt-focus-jump',String(next.i),true):'';
 return `<section class="es-paper ifoc-card"><span class="es-kicker">${rank.known?'我的提分计划':'试排 · 还不是能力判断'}</span><h2>${!rank.known?'下一步：先摸底':next?'下一步：'+next.name:'本周计划已完成'}</h2>
 <p>${rank.forced?'优先练'+names[rank.forced]+'，按你选的薄弱项安排。':rank.measured.length===4?'按你填的四科分数，从最短板排起；这是练习顺序，不是提分预测。':'还没有足够的分数或薄弱项记录。下面先示范一周怎么练；设好起点后会重排。'}</p>
 <p>${esc(approach)}${f.source==='guess'?' 当前分数是自估，完成摸底再用它判断差距。':''}</p>
 <p class="es-muted">本周实际 ${fmt(total)} / 计划 ${fmt(focusBudget())} · 完成 ${count}/${rows.length} 项${bandValid(profile().band)?' · 目标总分 '+bandLabel(profile().band):' · 总分目标待定'}</p>
 <div class="ifoc-tabs">${anchor}${focusMove('profile','补充起点或目标')}${focusOpen('ielts','每日计划与阶段路线')}</div></section>
 <section class="es-paper ifoc-card"><h2>一周六次，按顺序练</h2><p class="es-muted">安排在有空的六次；剩下一天休息或处理到期复习。分钟数是预算，每次按实际填。</p>
 <ol class="ifoc-list">${rows.map(x=>{const old=focusSaved(x);return `<li><details id="ifoc-slot-${x.i}" ${x===next?'open':''}><summary>${esc(x.name)} · ${x.min} 分钟${old?' · 已练':''}</summary><p>${esc(x.body)}</p>
 <div class="il-day-links">${guideLink(x.lesson)}${practiceLink(x.practice)}</div><p><b>练完留下：</b>${esc(x.evidence)}</p>
 ${old?btn('编辑这次记录','yt-edit',old.id)+heDeleteBtn(old,'yt-delete','删除记录'):rank.known?btn('练完记时长','yt-focus-log',String(x.i),true):''}</details></li>`;}).join('')}</ol></section>
 ${renderReviewPlan(heDay(),logs())}${focusMilestones()}`;
}
function focusMilestones(){
 const target=bandLabel(profile().band);
 return `<section class="es-paper ifoc-card"><h2>${target==='未填'?'备考里程碑':'目标 '+target+' 的备考里程碑'}</h2><ol class="ifoc-list">
 <li><b>先摸底 · 用 1–2 周</b><p>听读留整套原始成绩；写作留一篇 Task 2，口语留一段录音。能拿到可靠反馈，再填写说分数。</p></li>
 <li><b>到 3 月 · 建立习惯</b><p>每周保证四科都练，同一个弱点先练旧材料，再换新材料。能复用才加难度。</p></li>
 <li><b>4–5 月 · 对准短板</b><p>每两周回看一次同题型记录：听读比正确数和用时，写说比改前改后；反复错就换练法，不只是加题量。</p></li>
 <li><b>6–7 月 · 分科限时</b><p>按考试类别和方式做新题。写说优先取有评分依据的反馈，单项有硬要求就先盯那条线。</p></li>
 <li><b>8 月到考前 · 整套模拟</b><p>留两套没做过的题，在不同日期按要求计时，观察能否稳定接近目标。填入正式考试日后，最后 14 天在每日计划里切到轻练。</p></li>
 </ol></section>`;
}
const routePhases=[
 {id:'start',range:'入门期（两周）',title:'摸底，留四科起点',lesson:['format','listenStart','speakPart1'],practice:['listen','read','write','speak'],work:'从听力填空开始；接着做听读小组、写一段 Task 2、录一次 Part 2。第二周再换一组材料，尽量留一套完整听读的原始正确数。',check:'留四样东西：听读对题数和题量、一段写作原稿、一条口语录音。短题不换算总分；写说没有可靠评估就先不填分。'},
 {id:'base',range:'2027 年 1–3 月',title:'打基础，学会自己练',lesson:['listenStart','readJudge','writeEssay','speakCard'],practice:['listen','read','write','speak'],work:'每周练四科：听一段后对原文，阅读找证据，写作先写再改一段，口语先录再重录。薄弱项用一组新材料复练，不能只重放原题。',check:'到 3 月底，用新材料做同样的四个动作：听读记准确率和用时，写说比较两份作品。只选一个最常见错因带进下一阶段。'},
 {id:'skill',range:'4–5 月',title:'按题型补短板',lesson:['listenMap','readMatch','writeMode','speakWhy'],practice:['listen','read','write','speak'],work:'每两周盯一个卡点。听读练同题型两组；写作轮换 Task 1 和 Task 2；口语从 Part 2 的经历延伸到 Part 3 的追问。',check:'同一个错因在旧题和新题都复查过，能说出证据或写出改稿。如果还反复错，缩成一句或一题再练，而不是直接加题量。'},
 {id:'timed',range:'6–7 月',title:'开始分科限时',lesson:['writing','speakWhy'],practice:['mock'],work:'做未见过的一套听力或阅读，记录是时间不够，还是题型不会。写作同一次做 Task 1 和 Task 2，口语三部分连着录；写说尽量拿到带评分依据的反馈。',check:'6 月底和 7 月底各留一轮可比记录。目标单项 7 的官方参考：听力约 30/40，A 类阅读约 30/40，G 类阅读约 35/40；不同试卷会变，不是自动换分。'},
 {id:'mock',range:'8 月到正式考前 15 天',title:'整套模考，查稳定性',lesson:['writing'],practice:['mock'],work:'把听、读、写按考试顺序连续做，口语另约时间。留两套未做材料，用不同日期的结果比较，不拿最高一次当真实水平。',check:'比较两次完整模拟：时限内是否完成、听读原始成绩是否稳定、写说的同一个卡点有没有改善。无正式考试日时，9 月继续按模考节奏。'},
 {id:'final',range:'正式考试前 14 天',title:'减量复习，不追新课',lesson:['format'],practice:['listen','read','write','speak'],work:'复做旧错，熟题只列提纲，口语保持短答。确认准考信息、证件、路线与口试安排；日期以报名确认为准。',check:'会解释常犯错的原因，知道考试当天怎么执行。填入正式日期后才自动切换到这阶段。'}
];
const phaseId=(d,date)=>d?.key.startsWith('intro-')?'start':dailyPhase(date);
const phaseShort={start:'摸底',base:'基础',skill:'专项',timed:'限时',mock:'模考',final:'考前'};
function wholePlan(d, date=heDay(), compact=false){
 const id=phaseId(d,date);
 const sched=IELTSDaily.budgets;
 const labelBudget=k=>k==='start'?('两周分别 '+sched.start.map(fmt).join('、')):('每周约 '+fmt(sched[k]));
 return `<section class="es-paper ifoc-card il-roadmap">${compact?'<details id="il-route-details"><summary>完整备考路线</summary>':'<h2>到 2027 年 9 月的备考路线</h2>'}
 <ol class="ifoc-list">${routePhases.map(p=>`<li><details id="il-route-${p.id}" ${!compact&&p.id===id?'open':''}><summary>${esc(p.range)} · ${p.title}${p.id===id?'（当前阶段）':''}<small class="il-roadmap-budget">${labelBudget(p.id)}</small></summary><p>${p.work}</p><p><strong>阶段验收：</strong>${p.check}</p>
 <div class="il-day-links">${p.lesson.map(guideLink).join('')}${p.practice.map(practiceLink).join('')}${p.id==='timed'?rawLink('官方评分说明',scoreGuide):''}</div></details></li>`).join('')}</ol>
 <details class="il-plan-evidence"><summary>这个时间是怎么定的？</summary><p>这是按周递增的练习预算，不是学够就到 7.0 的承诺。IELTS 官方整理的强化学习研究里，有人三个月提升，也有人没提分；它不是你的起点或结果。3 月底、6 月底、8 月各用没做过的题核验。若同条件下没改善，先看错因和写说反馈，再决定增加时间还是调整考试安排。</p>${rawLink('IELTS 官方：真实研究与学员案例','https://ielts.org/news-and-insights/how-long-will-it-take-to-get-the-ielts-band-score-i-need')}</details>${compact?'</details>':''}</section>`;
}
function focusOverviewHero(goal,exam){
 const now=heDay(), rows=logs(), current=phaseId(dailyPlan(now),now), phase=routePhases.find(p=>p.id===current);
 const first=dailyStart(), base=shift(first,Math.max(0,Math.floor(IELTSDaily.dayDiff(now,first)/7)*7)), end=shift(base,6);
 const planned=Array.from({length:7},(_,i)=>dailyPlan(shift(base,i))?.minutes||0).reduce((n,v)=>n+v,0);
 const spent=sum(rows.filter(r=>r.date>=base&&r.date<=end&&r.date<=now));
 return `<section class="es-paper il-week-summary"><div class="es-row"><h2>本周学习</h2><small>${fmt(spent)}${planned?` / ${fmt(planned)}`:''}</small></div>
 ${planned?`<progress max="${planned}" value="${Math.min(spent,planned)}" aria-label="本周学习时长"></progress>`:''}
 <div class="il-week-meta"><span>目标 ${esc(goal)} · ${esc(exam)}</span>${phase?`<button type="button" class="text-link" data-action="yt-open-phase" data-value="${phase.id}">${esc(phaseShort[current])}阶段</button>`:''}</div></section>`;
}
const checkMap=()=>settings().checklist28||{};
const priorityMap=()=>settings().reviewPriority32||{};
let checklistDay='';
const plannedDone=(date,d,rows)=>Boolean(checkMap()[dayKey(date,d)]||savedDay(rows,date,d));
window.mochiEnglishCompletionDays=()=>{
 const rows=logs(), checks=checkMap();
 const days=new Set([...rows.map(r=>r.date),...Object.keys(checks).filter(k=>!k.startsWith('review:')).map(k=>k.split('|')[0])]);
 return [...days].filter(date=>{const d=validDate(date)&&dailyPlan(date);return Boolean(d?.minutes&&plannedDone(date,d,rows));});
};
function checkToggle(key,on){
 const old=settings(), next={...checkMap()};
 if(on)next[key]=heDay();else delete next[key];
 state.ieltsPractice={...old,checklist28:next};
 if(saveState())return true;
 state.ieltsPractice=old;return false;
}
function checklistReview(rows,now){
 const events=Object.entries(checkMap()).filter(([key,date])=>!key.startsWith('review:')&&validDate(date)).map(([key,date])=>{
  const planned=validDate(key.split('|')[0]),d=planned&&dailyPlan(planned);
  if(!d?.minutes||dayKey(planned,d)!==key||savedDay(rows,planned,d))return null;
  return {date,id:'check-'+key,title:sessionTitle(d),ieltsDaily:key,ieltsSkill:d.key==='intro-0'?'listening':d.skill};
 }).filter(Boolean);
 const due=dueReviews(now,[...rows,...events]).map(x=>({...x,toggleKey:'review:'+x.key}));
 const pending=due.filter(x=>!checkMap()[x.toggleKey]);
 return due.find(x=>checkMap()[x.toggleKey]===now)||pending.find(x=>priorityMap()[x.r.ieltsDaily])||pending[0]||null;
}
function originalReviewTask(review){
 const key=review.r.ieltsDaily, date=key&&validDate(key.split('|')[0]), d=date&&dailyPlan(date);
 return d?.minutes&&dayKey(date,d)===key?d:null;
}
function checklistReviewRow(rev,done){
 const d=originalReviewTask(rev),first=d?.key==='intro-0', sources=d?practiceSources(d.practice):[];
 const choice=first?{href:firstQuestions,title:'原题'}:sources.length===1?{href:sources[0].href,title:'练习'}:null;
 const label=studyTitle(rev.r.title);
 return `<li class="il-task" data-done="${done}"><div class="il-task-line"><span class="il-task-symbol">${studyIcon('check')}</span><div class="il-task-copy"><strong>回练 · ${esc(label)}</strong><small>约 5 分钟</small></div>
 ${choice?`<a class="il-task-link" href="${esc(choice.href)}" target="_blank" rel="noopener noreferrer">${choice.title}</a>`:''}${taskCheck(rev.toggleKey,done,'回练 '+label)}</div>
 <details class="il-task-help"><summary>回练材料</summary>
 ${first?`<div class="il-day-links">${rawLink('打开原题',firstQuestions)}${rawLink('核对答案',firstAnswers)}</div>`:d?`<div class="il-day-links">${materialCards(d)}</div>`:''}
 <p>${esc(IELTSDaily.review[rev.r.ieltsSkill]||IELTSDaily.review.review)}</p>${rev.r.notes?`<p>${esc(rev.r.notes)}</p>`:''}</details></li>`;
}
const taskIcons={listening:'headphones',reading:'book',writing:'pen',speaking:'mic',review:'check'};
function taskCheck(key,checked,title,disabled=false){
 return `<input class="il-task-check" type="checkbox" data-il-task-check="${esc(key)}" aria-label="${esc('完成：'+title)}" ${checked?'checked':''} ${disabled?'disabled':''}>`;
}
function checklistTask(d,date,rows,preview=false){
 const k=d.key==='intro-0'?'listening':d.skill, title=sessionTitle(d), checked=plannedDone(date,d,rows), saved=savedDay(rows,date,d);
 const sources=d.key==='intro-0'?[{href:firstQuestions,title:'做前 5 题'}]:[...practiceSources(d.practice),...guideSources(d.lesson)];
 const main=sources.length===1||!['reading','writing'].includes(k)||mode()?sources[0]:null;
 const links=materialCards(d), key=dayKey(date,d), prioritize=Boolean(priorityMap()[key]);
 const desc=d.key==='intro-0'?'前 5 题，不暂停听一遍。': '';
 return `<li class="il-task" data-done="${checked}"><div class="il-task-line"><span class="il-task-symbol">${studyIcon(taskIcons[k])}</span>
 <div class="il-task-copy"><strong>${esc(title)}</strong><small>约 ${fmt(d.minutes)}${desc?' · '+desc:''}</small></div>
 ${main?`<a class="il-task-link" href="${esc(main.href)}" target="_blank" rel="noopener noreferrer">材料</a>`:''}${preview?(checked?`<span class="il-preview-done" aria-label="已完成">${studyIcon('check')}</span>`:''):taskCheck(dayKey(date,d),checked,title,Boolean(saved))}</div>
 <details class="il-task-help"><summary>材料与练法</summary>${links?`<div class="il-material-actions">${links}</div>`:''}
 ${d.key==='intro-0'?rawLink('核对答案',firstAnswers):''}${trainingHints(d)}${!preview?`<button type="button" class="text-link il-priority" data-action="yt-review-priority" data-value="${esc(key)}" aria-pressed="${prioritize}">${prioritize?'已列为优先回练':'留待优先回练'}</button>`:''}${saved?'<small>已通过原学习记录完成；可在备考里编辑原记录。</small>':''}</details></li>`;
}
const checklistDateText=day=>day.slice(5).replace('-','月')+'日';
const checklistWeek=()=>Array.from({length:7},(_,i)=>shift(currentWeek(),i));
function checklistRing(count,total){
 if(!total)return '';
 const fill=100*count/total;
 return `<div class="il-task-ring" role="meter" aria-label="今日任务完成进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}" aria-valuetext="${count} / ${total} 项已完成">
 <svg viewBox="0 0 54 54" aria-hidden="true" focusable="false"><circle cx="27" cy="27" r="23" pathLength="100"/>${fill?`<circle class="il-ring-fill" cx="27" cy="27" r="23" pathLength="100" stroke-dasharray="${fill} 100"/>`:''}</svg><span aria-hidden="true"><b>${count}/${total}</b><small>今日</small></span></div>`;
}
function overviewChecklist(){
 const rows=logs(),date=heDay(),d=dailyPlan(date),rev=checklistReview(rows,date),hasTask=Boolean(d?.minutes),done=hasTask&&plannedDone(date,d,rows),reviewDone=rev&&Boolean(checkMap()[rev.toggleKey]);
 const total=Number(hasTask)+Number(Boolean(rev)), count=Number(done)+Number(reviewDone);
 const days=checklistWeek(), selected=days.includes(checklistDay)?checklistDay:date, preview=selected!==date, shown=preview?dailyPlan(selected):d;
 const week=days.map((day,i)=>{const task=dailyPlan(day);return {day,i,task,status:!task?.minutes?'rest':plannedDone(day,task,rows)?'done':day<date?'missed':'planned'};});
 const scheduled=week.filter(x=>x.task?.minutes).length, completed=week.filter(x=>x.status==='done').length;
 const statusText={rest:'无新练习',done:'已完成',missed:'未完成',planned:'有练习'};
 return `<section class="es-paper il-checklist"><header class="il-task-head"><div><h2>学习清单</h2><small>${checklistDateText(date)} · 雅思 ${esc(bandLabel(profile().band))}</small></div>${checklistRing(count,total)}</header>
 <div class="il-week-strip"><div class="il-week-strip-head"><b>本周</b><span>${scheduled?`${completed} / ${scheduled} 项练习已完成`:'暂无新练习'}</span></div>
 <div class="il-week-days" role="group" aria-label="选择本周练习日期">${week.map(({day,i,status})=>`<button type="button" class="il-week-day" data-action="yt-checklist-day" data-value="${day}" data-status="${status}" aria-pressed="${day===selected}" ${day===date?'aria-current="date"':''} aria-label="${checklistDateText(day)} · ${day===date?'今天 · ':''}${statusText[status]}"><span>${'一二三四五六日'[i]}</span><b>${Number(day.slice(-2))}</b><span class="il-week-mark" aria-hidden="true">${status==='done'?studyIcon('check'):''}</span></button>`).join('')}</div></div>
 <div class="il-checklist-selected"><h3>${preview?checklistDateText(selected):'今日任务'}</h3>${preview?`<span class="il-preview-chip">${selected>date?'预览':'回看'}</span><button type="button" class="text-link" data-action="yt-checklist-day" data-value="${date}">回今天</button>`:''}</div>
 ${preview?((shown?.minutes?`<ul class="il-tasklist">${checklistTask(shown,selected,rows,true)}</ul>`:'<p class="il-checklist-empty">当天不排新练习。</p>')):`
 <ul class="il-tasklist">${hasTask?checklistTask(d,date,rows):''}
 ${rev?checklistReviewRow(rev,reviewDone):''}
 </ul>${!hasTask&&!rev?'<p class="il-checklist-empty">今天不排新练习。</p>':''}`}</section>`;
}
document.addEventListener('change',e=>{
 const el=e.target,key=el?.dataset?.ilTaskCheck;
 if(!key||current.module!=='english'||!['study','ieltsfocus'].includes(current.sub))return;
 const date=heDay(),d=dailyPlan(date),r=key.startsWith('review:')&&checklistReview(logs(),date);
 if((!d?.minutes||dayKey(date,d)!==key)&&r?.toggleKey!==key){el.checked=!el.checked;return;}
 if(!checkToggle(key,el.checked)){el.checked=!el.checked;showToast('未保存，请再试。');return;}
 const detailSelector='.il-checklist details';
 const open=[...document.querySelectorAll(detailSelector)].map(n=>n.open);
 renderApp();document.querySelectorAll(detailSelector).forEach((n,i)=>n.open=Boolean(open[i]));
 const next=[...document.querySelectorAll('[data-il-task-check]')].find(n=>n.dataset.ilTaskCheck===key);
 next?.focus({preventScroll:true});
});
function focusPage(){
 const overview=focusTab==='overview', goal=bandLabel(profile().band), exam=validDate(profile().exam)||'2027 年 9 月';
 return `<div class="es-app ielts-app">
 ${overview?'':`<header class="es-paper il-compact-heading"><span class="es-kicker">雅思 · ${exam}</span><h2>目标 ${goal}</h2></header>`}
 ${!overview?`<div class="ifoc-tabs">${heBtn('返回学习清单','yt-focus-tab','overview','btn btn-soft es-button')}</div>`:''}
 ${entry?editor():''}${overview?overviewChecklist():focusTab==='week'?focusWeek():focusProfile()}
 </div>`;
}
const teacherState=()=>Array.isArray(state.englishTeaching)?state.englishTeaching:[];
const sampleTeach={stage:'示例 · 入门口语',title:'第一次见面：能介绍自己',goal:'学生能不看提示介绍名字、来自哪里，以及一个爱好。',warm:'看两张情境图，猜第一次见面可以聊什么；老师示范一遍。',task:'两人交换角色问答，再换一张人物卡；每人至少说 3 句完整的话。',evidence:'请学生独立介绍 30 秒；记下一个已经能说清的点、一个还需要提示的点。'};
function teaching(){
 const all=teacherState(),list=all.filter(x=>!x.deleted),trash=all.filter(x=>x.deleted),v=teachEdit?list.find(x=>x.id===teachEdit)||{}:{},card=(o,isExample=false)=>`<section class="es-paper ifoc-card"><span class="es-kicker">${isExample?'可参照的例子':esc(o.stage||'备课草稿')}</span><h2>${esc(o.title)}</h2><dl class="ifoc-lesson">${[['本课目标',o.goal],['热身与示范',o.warm],['学生练什么',o.task],['怎样看是否学会／课后反馈',o.evidence]].filter(x=>x[1]).map(([k,t])=>`<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>${isExample?'':`<div class="he-actions">${btn('编辑教案','yt-teach-edit',o.id)}${heDeleteBtn(o,'yt-teach-delete','删除教案')}</div>`}</section>`;
 return `<div class="es-app ielts-app"><section class="es-paper ifoc-card"><span class="es-kicker">英语学习 · 教师区</span><h2>我的英语教学</h2><p>备课以学生要做出的表现为目标。教学草稿与自己的雅思记录分开保存。</p>${btn('新建一份教案','yt-teach-edit','',true)} ${focusOpen('ieltsfocus','回我的雅思')}</section>
 ${teachEdit?`<section class="es-paper ifoc-card"><h2>${v.id?'编辑教案':'新建教案'}</h2><form class="ielts-plan ifoc-form" id="ielts-teach-form"><label>课题<input class="es-field" name="title" value="${esc(v.title||'')}" required maxlength="100"></label><label>适用水平／课型<input class="es-field" name="stage" value="${esc(v.stage||'')}" maxlength="100" placeholder="例如：入门口语"></label>
 ${[['goal','学生学完能做什么'],['warm','热身与示范'],['task','课堂练习'],['evidence','验收方式／课后反馈']].map(([k,n])=>`<label>${n}<textarea class="es-field" name="${k}" maxlength="1200" rows="3">${esc(v[k]||'')}</textarea></label>`).join('')}
 <p role="alert" class="es-error"></p><button class="btn btn-primary es-button" type="submit">保存教案</button>${btn('取消','yt-teach-cancel')}</form></section>`:''}
 ${list.map(o=>card(o)).join('')}${trash.length?`<details class="es-paper ifoc-card"><summary>最近删除的教案 · ${trash.length}</summary>${trash.map(o=>`<div class="es-row ielts-record"><b>${esc(o.title)}</b>${btn('恢复','yt-teach-restore',o.id)}</div>`).join('')}</details>`:''}${card(sampleTeach,true)}</div>`;
}

function ielts(){
 const exact=validDate(profile().exam),k=sectionOf(current.sub);
 if(k)return specialty(k);
 return `<div class="es-app ielts-app">
 <section class="es-hero"><div class="es-hero-copy"><span class="es-kicker">英语专项 · IELTS</span><h2>雅思备考计划</h2><p>目标考试：${exact?esc(exact):'2027 年 9 月'}</p>${focusOpen('ieltsfocus','按我的水平排计划')}</div><div class="es-hero-art" aria-hidden="true">${petArt08()}</div></section>
 <div class="ielts-tabs" aria-label="雅思备考导航">${[['daily','每天学什么'],['plan','阶段路线'],['history','学习记录']].map(([k,v])=>heBtn(v,'yt-tab',k,'btn btn-soft es-button',`aria-pressed="${tab===k}"`)).join('')}</div>
 ${entry?editor():''}${tab==='history'?history():tab==='plan'?plan():daily()}</div>`;
}
if(!getSub('english','ielts'))MODULE_MAP.english.subs.push(['ielts','雅思备考','A']);
for(const k of sections)if(!getSub('english',sectionId(k)))MODULE_MAP.english.subs.push([sectionId(k),'雅思'+names[k],'A']);
for(const [id,name] of [['ieltsfocus','雅思提分工作台'],['teaching','英语教学']])if(!getSub('english',id))MODULE_MAP.english.subs.push([id,name,'A']);
if(!getSub('english',specialSection))MODULE_MAP.english.subs.push([specialSection,'专项','A']);
groups10.english=[
 ['studio-today','清单',['study','ieltsfocus','plan','review','practice','lesson','words','vocab','listening','reading','writing','speaking','grammar']],
 ['studio-special','备考',[specialSection,'ielts',...sections.map(sectionId)]],
 ['studio-teach','备课',['teaching']]
];
const previousNav=routeNav10;
routeNav10=function(m){
 if(m!=='english')return previousNav(m);
 const token=current.sub==='ieltsfocus'&&focusTab==='profile'?specialSection:routeToken10();
 const gs=groups10.english,g=routeGroup10(m,token)||gs[0];
 return `<nav class="route-nav10 es-route" aria-label="英语模块导航"><div class="route-primary10" style="--route-count:3">${gs.map(a=>routeBtn10(m,a[2][0],a[1],a===g)).join('')}</div></nav>`;
};
const before=renderPage;
renderPage=function(){
 if(current.module==='english'&&current.sub===specialSection)return pageHeader('英语学习','','A',false)+specialty();
 if(current.module==='english'&&current.sub==='ieltsfocus')return pageHeader('英语学习','','A',false)+focusPage();
 if(current.module==='english'&&current.sub==='teaching')return pageHeader('英语学习','','A',false)+teaching();
 if(current.module==='english'&&inIelts(current.sub))return pageHeader('英语学习','','A',false)+ielts();
 if(current.module==='english'&&current.sub==='study')return pageHeader('英语学习','','A',false)+focusPage();
 const html=before();
 return current.module==='english'&&current.sub==='practice'?html.replace(/<\/div>$/,intro+'</div>'):html;
};
const beforeOpen=openPage;
openPage=function(m,s){if(m!==current.module||s!==current.sub){if(m==='english'&&(!s||['study','ieltsfocus'].includes(s))){focusTab='overview';dayView='';entry=null;}if(['ieltsfocus','study'].includes(current.sub))entry=null;if(current.sub==='teaching')teachEdit=null;}if(inIelts(current.sub)&&current.sub!==s){entry=null;if(!(m==='english'&&inIelts(s))){tab='daily';stage='';profileOpen=false;dayView='';}}return beforeOpen(m,s);};
const beforeAct=actionHandler;
actionHandler=function(a,el){
 if(!a.startsWith('yt-'))return beforeAct(a,el);
 const v=el.dataset.value;
 if(a==='yt-checklist-day'){
  if(!checklistWeek().includes(v))return;
  checklistDay=v;renderApp();
  document.querySelector(`.il-week-day[data-value="${v}"]`)?.focus({preventScroll:true});return;
 }
 if(a==='yt-review-priority'){
  const date=heDay(),d=dailyPlan(date);
  if(!d?.minutes||dayKey(date,d)!==v||!['study','ieltsfocus'].includes(current.sub))return;
  const old=settings(),priority={...priorityMap()}, mark=!priority[v];
  if(mark)priority[v]=true;else delete priority[v];
  state.ieltsPractice={...old,reviewPriority32:priority};
  if(!saveState()){state.ieltsPractice=old;return showToast('未保存，请再试。');}
  el.setAttribute('aria-pressed',String(mark));
  el.textContent=mark?'已列为优先回练':'留待优先回练';
  showToast(mark?'完成后，会优先排到回练里':'已取消优先回练');return;
 }
 if(a==='yt-subject'&&sections.includes(v)){
  if(sectionOf(current.sub)!==v)openPage('english',sectionId(v));
  document.querySelector('.il-prep-subjects button[aria-pressed="true"]')?.focus({preventScroll:true});
  return;
 }
 if(a==='yt-open-roadmap'){openPage('english','ielts');tab='plan';renderApp();return;}
 if(a==='yt-open-profile'){openPage('english','ieltsfocus');focusTab='profile';renderApp();return;}
 if(a==='yt-open-training'||a==='yt-open-phase'){
  const e=document.getElementById(a==='yt-open-training'?'il-continue-task':'il-route-'+v);
  if(!e)return;
  if(a==='yt-open-phase'){const route=document.getElementById('il-route-details');if(route)route.open=true;e.open=true;}
  e.scrollIntoView({block:'start'});e.querySelector(a==='yt-open-phase'?'summary':'#il-session-title')?.focus({preventScroll:true});return;
 }
 if(a==='yt-focus-jump'){const e=document.getElementById('ifoc-slot-'+v);if(e){e.open=true;e.scrollIntoView({block:'center'});e.querySelector('summary')?.focus({preventScroll:true});}return;}
 if(a==='yt-focus-tab'&&['overview','profile','week'].includes(v)){focusTab=v;entry=null;}
 if(a==='yt-day-current'){dayView=nextPlannedDay(logs());entry=null;}
 if(a==='yt-focus-edit'){focusTab='profile';focusEdit=!focusEdit;entry=null;}
 if(a==='yt-focus-log'){
  const q=focusTrail()[Number(v)];if(!q||!focusRank().known)return;
  const old=focusSaved(q);entry=old?{...old,skill:old.ieltsSkill,task:old.ieltsTask}:{title:q.name,skill:q.k,minutes:q.min,ieltsKind:q.k==='review'?'review':'practice',ieltsFocus:focusWeekKey(q)};
 }
 if(a==='yt-teach-edit'){
  if(current.sub!=='teaching'||v&&!teacherState().some(x=>x.id===v&&!x.deleted))return;
  teachEdit=v||'create';
 }
 if(a==='yt-teach-delete'||a==='yt-teach-restore'){
  if(current.module!=='english'||current.sub!=='teaching')return;
  const old=state.englishTeaching, list=teacherState(), target=list.find(x=>x.id===v), deleting=a==='yt-teach-delete';
  if(!target||Boolean(target.deleted)===deleting)return;
  state.englishTeaching=list.map(x=>x.id===v?{...x,deleted:deleting}:x);
  if(!saveState()){state.englishTeaching=old;showToast('未能保存，原教案仍保留');return;}
  if(teachEdit===v)teachEdit=null;
  renderApp();showToast(deleting?'已移到最近删除，可恢复':'教案已恢复');return;
 }
 if(a==='yt-teach-cancel')teachEdit=null;
 if(a==='yt-tab'&&['daily','plan','history'].includes(v)){tab=v;entry=null;}
 if(a==='yt-plan-target'){if(['study','ieltsfocus'].includes(current.sub)){focusTab='profile';focusEdit=true;}else{tab='plan';profileOpen=true;}entry=null;}
 if(a==='yt-day'&&validDate(v)){dayView=v;entry=null;}
 if(a==='yt-day-log'){
  const date=validDate(v), d=date&&dailyPlan(date);if(!d?.minutes||date>heDay())return;dayView=date;
  const rows=logs(),old=savedDay(rows,date,d);
  if(old)entry={...old,skill:old.ieltsSkill,task:old.ieltsTask};
  else {const skill=d.key==='intro-0'?'listening':d.skill;entry={date,minutes:d.minutes,skill,title:sessionTitle(d),ieltsKind:skill==='review'?'review':'practice',ieltsDaily:dayKey(date,d)};}
 }
 if(a==='yt-review-due'){
  const x=dueReviews(heDay(),logs()).find(row=>row.key===v);if(!x)return;
  entry={date:heDay(),minutes:5,skill:x.r.ieltsSkill,ieltsKind:'review',title:(`隔 ${x.offset} 天复习：`+studyTitle(x.r.title)).slice(0,100),ieltsReviewKey:x.key};
 }
 if(a==='yt-stage'&&phases.some(p=>p.id===v))stage=v;
 if(a==='yt-profile')profileOpen=!profileOpen;
 if(a==='yt-cancel')entry=null;
 if(a==='yt-new'){const [id,index]=v.split('-');const t=phases.find(p=>p.id===id)?.tasks[Number(index)];entry=t?{task:v,skill:t[0],title:t[2]}:{skill:sectionOf(current.sub)||'listening'};}
 if(a==='yt-lesson'){const k=sectionOf(current.sub)||(current.sub===specialSection?'listening':'');if(k&&lessonKeys(k).includes(v))entry={skill:k,ieltsKind:'lesson',title:lessons[v][0]};}
 if(a==='yt-drill'){const k=sectionOf(current.sub)||(current.sub===specialSection?'listening':''),d=drill[k]?.[Number(v)];if(d)entry={skill:k,ieltsKind:'practice',title:d[0]};}
 if(a==='yt-legacy-edit'){
  const old=heEnglish().find(r=>r.id===v&&r.ieltsExercise&&!r.ieltsStudy);if(old&&current.module==='english')openDrawer(old);return;
 }
 if(a==='yt-delete'){
  if(current.module!=='english')return;
  const old=heEnglish().find(r=>r.id===v&&(r.ieltsStudy||r.ieltsExercise));if(!old)return;
  if(!heTrashRecord(old)){showToast('没有删除，学习记录仍保留');return;}
  if(entry?.id===old.id)entry=null;
  renderApp();showToast('学习记录已移到回收站，可恢复');return;
 }
 if(a==='yt-edit'){
  const old=logs().find(r=>r.id===v);if(!old)return;
  if(!inIelts(current.sub)&&![specialSection,'study','ieltsfocus'].includes(current.sub))openPage('english',sections.includes(old.ieltsSkill)?sectionId(old.ieltsSkill):specialSection);
  entry={...old,skill:old.ieltsSkill,task:old.ieltsTask};
 }
 renderApp();
 if(['yt-new','yt-edit','yt-lesson','yt-drill','yt-day-log','yt-review-due','yt-focus-log'].includes(a)){const f=document.querySelector('#ielts-editor [name=minutes]');f?.closest('section')?.scrollIntoView({block:'nearest'});f?.focus({preventScroll:true});}
};
document.addEventListener('click',ev=>{
 const a=ev.target.closest?.('[data-il-open-material]'),root=a?.closest('[data-il-session]');if(!root)return;
 const date=validDate(root.dataset.ilSession),d=date&&dailyPlan(date);
 if(d&&putPracticeMark(date,d,'opened',true))paintStudyRail(root,practiceMarks(date,d));
});
document.addEventListener('change',ev=>{
 if(ev.target.id==='ielts-daily-date'){const d=validDate(ev.target.value);if(d){dayView=d;entry=null;renderApp();}return;}
 if(ev.target.matches?.('[data-il-check]')){const root=ev.target.closest('[data-il-session]'),date=validDate(root?.dataset.ilSession),d=date&&dailyPlan(date);if(!d)return;
  if(!putPracticeMark(date,d,'checked',ev.target.checked)){ev.target.checked=!ev.target.checked;return showToast('核对状态未保存');}paintStudyRail(root,practiceMarks(date,d));return;}
 const f=ev.target.form;if(f?.id!=='ielts-log'||!['activity','skill'].includes(ev.target.name))return;
 const box=f.querySelector('.il-score');box.hidden=!['listening','reading'].includes(f.elements.skill.value)||f.elements.activity.value!=='practice';
});
function saveIeltsLog(r,old){
 const oldSettings=state.ieltsPractice;
 if(r.ieltsDaily&&!validDate(settings().start))state.ieltsPractice={...oldSettings,start:dailyStart()};
 if(heCommit(r,old))return true;
 state.ieltsPractice=oldSettings;return false;
}
document.addEventListener('submit',ev=>{
 const f=ev.target;if(!['ielts-profile','ielts-log','ielts-focus-form','ielts-teach-form','ielts-quick-log'].includes(f.id))return;ev.preventDefault();const d=new FormData(f);
 if(f.id==='ielts-quick-log'){
  const date=validDate(f.dataset.date),task=date&&dailyPlan(date),minutes=Number(d.get('minutes'));
  if(!task?.minutes||date>heDay()||!Number.isInteger(minutes)||minutes<1||minutes>720)return heError(f,'请输入 1–720 分钟。');
  if(savedDay(logs(),date,task))return heError(f,'这次已经记录过，可刷新后编辑。');
  const skill=task.key==='intro-0'?'listening':task.skill;
  const r={id:uid(),module:'english',sub:skill==='review'?'study':skill,kind:'study',category:logTitle,title:sessionTitle(task),date,minutes,ieltsStudy:true,ieltsSkill:skill,ieltsKind:skill==='review'?'review':'practice',ieltsCorrect:null,ieltsTotal:null,ieltsDaily:dayKey(date,task),ieltsReviewKey:'',ieltsFocus:'',ieltsTask:'',ieltsOutcome:['independent','retry'].includes(d.get('outcome'))?d.get('outcome'):'',notes:heText(d,'checkpoint',120),done:true,status:'已完成',updatedAt:new Date().toISOString()};
  if(!saveIeltsLog(r,null))return heError(f,'没有保存，请检查浏览器存储。');
  dayView=date;entry=null;renderApp();return showToast('已记录 '+minutes+' 分钟');
 }
 if(f.id==='ielts-focus-form'){
  const str=k=>heText(d,k,30), score=k=>bandValid(str(k))?Number(str(k)).toFixed(1):'', rawSource=str('source');
  const source=Object.hasOwn(focusSources,rawSource)?rawSource:'', m=['academic','general'].includes(str('mode'))?str('mode'):'';
  const current=Object.fromEntries(sections.map(k=>[k,score(k)])), issues=Object.fromEntries(sections.map(k=>[k,Object.hasOwn(focusIssues[k],str('issue-'+k))?str('issue-'+k):'']));
  const any=Object.values(current).some(Boolean);if(any&&!source)return heError(f,'填了当前分数，请选来源；只是预估可选自估。');
  const old=state.ieltsPractice, prev=focusCfg(), same=JSON.stringify(current)===JSON.stringify(prev.current)&&source===prev.source&&m===mode();
  const measuredAt=any?(same&&prev.measuredAt?prev.measuredAt:heDay()):'';
  let history=Array.isArray(prev.history)?prev.history:[];
  if(any&&!same)history=[...history.filter(x=>!(x.day===measuredAt&&x.mode===m&&x.source===source)),{day:measuredAt,mode:m,source,scores:current}].slice(-40);
  state.ieltsPractice={...old,band:score('band'),mode:m,focus:{...prev,mode:m,current,source,issues,floor:score('floor'),weak:focusSkill(str('weak')),minutes:minutesAllowed.includes(Number(str('minutes')))?Number(str('minutes')):180,measuredAt,history}};
  if(!saveState()){state.ieltsPractice=old;return heError(f,'保存失败，请检查浏览器存储。');}
  focusEdit=false;focusTab='profile';renderApp();return showToast('已保存成绩与设置');
 }
 if(f.id==='ielts-teach-form'){
  const title=heText(d,'title',100);if(!title)return heError(f,'先填一个课题。');
  const old=state.englishTeaching, list=teacherState(), id=list.some(o=>o.id===teachEdit&&!o.deleted)?teachEdit:uid();
  const record={id,title,stage:heText(d,'stage',100),goal:heText(d,'goal',1200),warm:heText(d,'warm',1200),task:heText(d,'task',1200),evidence:heText(d,'evidence',1200)};
  state.englishTeaching=[record,...list.filter(o=>o.id!==id)];
  if(!saveState()){state.englishTeaching=old;return heError(f,'保存失败，请检查浏览器存储。');}
  teachEdit=null;renderApp();return showToast('已保存教案');
 }
 if(f.id==='ielts-profile'){
  const start=validDate(d.get('start')),exam=validDate(d.get('exam'));
  if(start&&exam&&start>=exam)return heError(f,'开始日期应早于考试日期。');
  const old=state.ieltsPractice;state.ieltsPractice={...old,start,mode:heText(d,'mode',10),band:heText(d,'band',5),exam};
  if(!saveState()){state.ieltsPractice=old;return heError(f,'保存失败，请检查浏览器存储。');}
  profileOpen=false;stage='';renderApp();return showToast('备考目标已保存');
 }
 const title=heText(d,'title',100),minutes=Number(d.get('minutes')),date=validDate(d.get('date')),skill=heText(d,'skill',12);
 if(!date||date>heDay()||!title||!Object.hasOwn(names,skill)||!Number.isInteger(minutes)||minutes<1||minutes>720)
  return heError(f,'请填写内容、今天或更早的日期，以及 1–720 分钟。');
 const marked=heText(d,'activity',12),ieltsKind=Object.hasOwn(kinds,marked)?marked:'';
 const scoreable=ieltsKind==='practice'&&['reading','listening'].includes(skill),a=heText(d,'correct',6),b=heText(d,'total',6);
 const ieltsCorrect=scoreable&&a!==''?Number(a):null,ieltsTotal=scoreable&&b!==''?Number(b):null;
 if(scoreable&&(a!==''||b!=='')&&(!Number.isInteger(ieltsCorrect)||!Number.isInteger(ieltsTotal)||ieltsCorrect<0||ieltsTotal<1||ieltsTotal>1000||ieltsCorrect>ieltsTotal))return heError(f,'请填写完整的正确数与题量，正确数不能超过题量；也可以两栏都留空。');
 const old=entry?.id?logs().find(r=>r.id===entry.id):null;
 const r={...old,id:old?.id||uid(),module:'english',sub:skill==='review'?'study':skill,kind:'study',category:logTitle,title,date,minutes,ieltsStudy:true,ieltsSkill:skill,ieltsKind,ieltsCorrect,ieltsTotal,ieltsDaily:entry?.ieltsDaily||'',ieltsReviewKey:entry?.ieltsReviewKey||'',ieltsFocus:entry?.ieltsFocus||'',ieltsTask:entry?.skill===skill?entry?.task||'':'',notes:heText(d,'notes',1500),done:true,status:'已完成',updatedAt:new Date().toISOString()};
 if(!saveIeltsLog(r,old))return heError(f,'没有保存，请检查浏览器存储。');
 entry=null;renderApp();showToast('已记录 '+minutes+' 分钟');
});
function restoreEnglishRoute(){
 const hit=location.hash.match(/^#english(?:\/([a-z-]+))?$/);
 if(!hit)return false;
 const sub=hit[1]||'study';
 if(!getSub('english',sub))return false;
 if(current.module!=='english'||current.sub!==sub)openPage('english',sub);
 return true;
}
// Hash changes include browser Back/Forward and incoming saved links.
window.addEventListener('hashchange',restoreEnglishRoute);
if(!restoreEnglishRoute()&&current.module==='english')renderApp();
})();
