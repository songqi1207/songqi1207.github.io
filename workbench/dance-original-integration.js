'use strict';
let labGenre='hiphop',labOpen=null,labFilter='全部',labTerm='',labLimit=12,labHistoryLimit=7;
const labExpandedHistory=new Set();
function labMoves(k){return danceCurriculum[k].phases.flatMap(p=>p[2]);}
function labData(){return state.danceFundamentals??={days:{}};}
function labDay(){return isoDate(new Date());}
function labReps(k,id){return Number(labData().days?.[labDay()]?.[k]?.[id])||0;}
function labTotal(k,id){return Object.values(labData().days??{}).reduce((sum,x)=>sum+(Number(x?.[k]?.[id])||0),0);}
function labSum(k){return labMoves(k).reduce((sum,m)=>sum+labReps(k,m[0]),0);}
function labDayTotal(key){return Object.fromEntries(Object.keys(danceCurriculum).map(g=>[g,labMoves(g).reduce((sum,m)=>sum+(Number(labData().days?.[key]?.[g]?.[m[0]])||0),0)]));}
function labMigrate(){try{
 const past=JSON.parse(localStorage.getItem('mochi-standalone-playground-v1')||'null')?.dance;
 if(!past||labData().fromEarlierPreview)return;
 const data=labData();data.days??={};
 for(const [date,day] of Object.entries(past.reps??{})){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
  for(const k of Object.keys(danceCurriculum))for(const [id] of labMoves(k)){
   const n=Number(day?.[k]?.[id]);if(!Number.isInteger(n)||n<=0||n>9999)continue;
   data.days[date]??={};data.days[date][k]??={};
   data.days[date][k][id]=Math.max(Number(data.days[date][k][id])||0,n);
  }
 }
 const seen=new Set();
 for(const x of Array.isArray(past.sessions)?past.sessions:[]){
  if(!x||typeof x.name!=='string'||!x.name.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>600)continue;
  const style=x.genre==='hiphop'?'Hiphop':x.genre==='jazz'?'Jazz':'其他',tag=JSON.stringify([x.date,x.name,x.minutes,style,x.note]);
  if(seen.has(tag))continue;seen.add(tag);
  if(recordsFor('health','dance',true).some(r=>r.fromDancePreview&&r.previewTag===tag))continue;
  state.records.unshift({id:uid(),module:'health',sub:'dance',kind:'practice',title:x.name.trim().slice(0,120),style,minutes:x.minutes,date:x.date,category:style,notes:typeof x.note==='string'?x.note.slice(0,1000):'',done:true,status:'已完成',fromDancePreview:true,previewTag:tag});
 }
 data.fromEarlierPreview=true;saveState();
}catch(e){}}
const labSearchText=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[’'–—_-]/g,' ').replace(/\s+/g,' ').trim();
function labFilters(){return ['全部',...new Set(labMoves(labGenre).map(m=>danceGroup(labGenre,m)))];}
const labMoveAliases={'body-roll':'Body Wave 身体wave 全身波浪','body-wave':'Body Roll 身体wave 全身波浪','body-wave-forward':'正wave 正向波浪 身体波浪','body-wave-reverse':'反wave 反向波浪 身体波浪','body-wave-side':'侧面wave 侧向波浪 身体波浪','arm-wave':'手臂wave 手臂电流 手臂波浪手','arm-wave-single':'单手wave 单边波浪 单臂波浪 手臂电流','arm-wave-cross':'双手wave 双臂波浪 手臂横传 手臂电流'};
function labFiltered(){
 const words=labSearchText(labTerm).split(' ').filter(Boolean);
 return labMoves(labGenre).filter(m=>(labFilter==='全部'||danceGroup(labGenre,m)===labFilter)&&words.every(w=>labSearchText(m[1]+' '+m[2]+' '+(labMoveAliases[m[0]]??'')+' '+danceGroup(labGenre,m)).includes(w)));
}
// Exact tutorials and guided related drills are deliberately separate. Do not fill unmatched cards with a search URL.
const labDouyinVideos={
 hiphop:{
  crab:[danceDouyinCrab,'螃蟹步分解与跟练'],
  down:[danceZingoGroove,'Zingo · 第 3 期律动练习',true],
  up:['https://jingxuan.douyin.com/m/video/7632545366390443314','Zingo · 第 9 期 Up 律动专项'],
  arm:['https://jingxuan.douyin.com/m/video/7624786277631642906','Zingo · 第 8 期框架与手部律动',true],
  rock:['7690141563008459465','Rock、Bounce 基础课堂',true],
  'down-rock':['7716045699217908955','Rock 与 Bounce 切换练习',true],
  'arm-wave':['7708361268369945754','IG 舞蹈中心 · 手臂 Wave 元素教学'],
  'arm-wave-single':['7708361268369945754','IG 舞蹈中心 · 手臂 Wave 通用参考',true],
  'arm-wave-cross':['7708361268369945754','IG 舞蹈中心 · 手臂 Wave 通用参考',true],
  'body-roll':['7252258163372608820','宝藏璐璐 · 身体 Wave 分解'],
  'chest-rock':['7687125065213881487','胸部前后与左右控制',true],
  freeze:['7714004493620251967','停点与急停拆解',true],
  'pause-go':['7714004493620251967','停点与急停拆解',true],
  combo:['7613679268673439971','Hip-hop 元素组合分解',true],
  reebok:['7670035084179691343','Reebok 原型与变化']
 },
 jazz:{
  iso:['7713031008107202418','头、肩、胸、胯的定点与连接'],
  'head-iso':['7713031008107202418','头部定点与连接',true],
  'shoulder-iso':['7685745609596642387','肩部基本功教学'],
  'chest-iso':['7687125065213881487','胸部分离与控制'],
  'hip-iso':['7688277411444635051','腰胯分离拆解'],
  'pelvic-square':['7713031008107202418','胯部定点与连接',true],
  'body-wave-forward':['7252258163372608820','宝藏璐璐 · 身体 Wave 分解'],
  'body-wave-reverse':['7356533233015655731','郝老师 · 正反组合跟练',true],
  'body-wave-side':['7710693244913488575','侧 Wave 镜面分解'],
  'body-wave':['7252258163372608820','宝藏璐璐 · 身体 Wave 分解'],
  'rib-circle':['7252258163372608820','Wave 里的胸口画圆',true],
  walk:['7522082827236560188','雪君：常用脚步带练',true],
  spot:['7682562851474537204','转圈时怎么留头定点'],
  turn:['7682562851474537204','转圈时的脚掌与留头',true],
  bourree:['https://jingxuan.douyin.com/m/video/7569634152790723866','爵士三步动作细节'],
  chaine:['7712010900869674674','平转拆分练习',true],
  charleston:['7263353879134293283','查尔斯顿基本舞步'],
  phrase:['7359532824812129563','雪君：入门组合慢速分解',true]
 }
};
const labBiliVideos={
 hiphop:{
  down:[danceZingoGrooveBili,'Zingo · 第 3 期律动练习',true],
  up:['BV1W5GN6HEhH','迪迪 · 上下律动镜面慢分解'],
  'down-rock':['BV1Px411Z7pX','Boby · Rock 基本功',true],
  rock:['BV1Px411Z7pX','Boby · Rock 基本功讲解'],
  two:['BV1ecSxBHEsY','Zingo · Bounce 与简单脚步',true],
  arm:['BV1LZvpB1E8L','Zingo · 框架与协调',true],
  'chest-rock':['BV1BprpBcEge','Zingo · 律动与身体分离',true],
  crab:['BV1rLFKziEKP','Zingo · Crab 与一种变形'],
  'travel-crab':['BV12J411q7FB','Boby · Crab 变形与常见错误',true],
  running:['BV1ET41177EU','Running Man 基础元素'],
  roger:['BV1My4y1374Y','Roger Rabbit 基础元素'],
  reebok:['BV1tA411s7Gt','Boby · Reebok 动作教学'],
  reject:['BV1pE411J7Hr','Boby · Reject 动作教学'],
  happy:['BV1BJ411q76R','Boby · Happy Feet 动作教学'],
  bart:['BV1WZ4y1Q7Y3','Bart Simpson 基础元素详解'],
  box:['BV1d7411B7mW','Boby · Box Step 动作教学'],
  prep:['BV1tJ411778c','Boby · Prep 动作教学'],
  wop:['BV1e7411r79G','Boby · The Wop 动作教学'],
  smurf:['BV1mq4y1E7by','Boby · Smurf 动作教学'],
  'arm-wave':['BV1tv41117qo','Poppin John · 手臂 Wave（中文字幕）'],
  'arm-wave-single':['BV1tv41117qo','Poppin John · 手臂 Wave 全课，先看单侧分解',true],
  'arm-wave-cross':['BV1tv41117qo','Poppin John · 手臂 Wave 全课，练两侧连起来',true],
  'body-roll':['BV1pz4y137Gu','Body Wave 入门分解']
 },
 jazz:{
  iso:['BV1SZpqeuEWy','徐正楷 · 全身分离讲解'],
  'head-iso':['BV1c9QJYFEWk','头肩分离零基础课'],
  'shoulder-iso':['BV14r4y167tu','爵士肩膀基本功跟练'],
  'chest-iso':['BV1SZpqeuEWy','徐正楷 · 全身分离讲解',true],
  'hip-iso':['BV1SZpqeuEWy','徐正楷 · 全身分离讲解',true],
  'pelvic-square':['BV1acKfzEEG3','雪莹 · 零基础分离训练',true],
  'body-wave-forward':['BV1R5411b7ST','泡泡同学PP · 爵士 Wave 入门'],
  'body-wave-reverse':['BV1wS411w7i2','桑桑舞蹈版 · 反 Wave 跟练'],
  'body-wave-side':['BV1v4411D74G','黎小尤 · 侧面 Wave 分解'],
  'body-wave':['BV1R5411b7ST','爵士身体 Wave · 零基础入门'],
  'rib-circle':['BV1oLNdz7Ec5','中段 Wave 跟练',true],
  walk:['BV14sTEzeE9C','零基础常用爵士舞步',true],
  line:['BV1TW4y1F7So','Roson.Z · 常用手臂动作'],
  'arms-walk':['BV1TW4y1F7So','手臂动作示范',true],
  spot:['BV1Db8gzMESo','转圈留头与定点'],
  turn:['BV1Xs4y167Z9','零基础旋转技巧',true],
  charleston:['BV17g4y187nk','Boby · Charleston 步伐参考',true],
  tendu:['BV15v421y7Fg','擦地常见错误与纠正'],
  plie:['BV1M99tBbESX','把杆下蹲基本功',true],
  kick:['BV1aG4y1H7wa','低位小踢腿发力讲解',true],
  phrase:['BV1vS4y1R7KD','黎小尤 · 基本功与组合分解',true]
 }
};
function labTutorialLinks(genre,id,cn){
 const dy=labDouyinVideos[genre]?.[id],bili=labBiliVideos[genre]?.[id];
 if(!dy&&!bili)return '';
 const links=[[dy,'抖音','https://www.douyin.com/video/',''],[bili,'B 站','https://www.bilibili.com/video/','/']].filter(([row])=>row);
 return `<div class="dtx-video-link" role="group" aria-label="${esc(cn)}视频教程">${links.map(([[video,title,related],platform,base,end])=>{
   const href=video.startsWith('https://')?video:base+video+end;
   return `<div style="display:flex;align-items:flex-start;flex-direction:column;gap:4px;min-width:0;flex:1 1 118px"><a class="btn btn-soft btn-small" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(cn+'：'+platform+' · '+title)}">${platform}${related?'看相关跟练':'看教学'}</a><small>${esc(title)}</small></div>`;
 }).join('')}</div>`;
}
function labMoveRows(moves){return moves.map(([id,cn,en,how,unit])=>`<details class="lab-move" data-lab-id="${id}" ${id===labOpen?'open':''}><summary><span><b>${cn}</b><small>${en}${id==='body-roll'?' / Body Wave':id==='body-wave'?' · 原练习':''}</small></span><span class="lab-count"><b data-lab-count>${labReps(labGenre,id)}</b> 次</span></summary><div class="lab-move-body"><p>${how}</p>${labTutorialLinks(labGenre,id,cn)}<p class="lab-unit">${unit}</p><div class="lab-actions">
   <button type="button" class="btn btn-soft btn-small" data-action="lab-rep" data-id="${id}" data-value="-1" aria-label="${cn} 减 1 次" ${labReps(labGenre,id)?'':'disabled'}>−1</button>
   <button type="button" class="btn btn-primary btn-small" data-action="lab-rep" data-id="${id}" data-value="1" aria-label="${cn} 加 1 次">+1 次</button>
   <button type="button" class="btn btn-soft btn-small" data-action="lab-rep" data-id="${id}" data-value="5" aria-label="${cn} 加 5 次">+5 次</button>
   <span class="lab-lifetime">累计 <b data-lab-total>${labTotal(labGenre,id)}</b> 次</span></div>
   ${labReps(labGenre,id)?`<div class="lab-full lab-record-tools"><button type="button" class="text-link" data-action="lab-rep-edit" data-date="${labDay()}" data-genre="${labGenre}" data-id="${id}">编辑今日次数</button><button type="button" class="text-link" data-action="lab-rep-delete" data-date="${labDay()}" data-genre="${labGenre}" data-id="${id}">删除今日次数</button></div>`:''}
   <div class="lab-full"><button class="text-link" data-action="lab-practice" data-id="${id}">记到练习记录</button><button class="text-link" data-action="lab-add-skill" data-id="${id}">加到我的动作档案</button></div>
   </div></details>`).join('');}
function labLibraryResults(){
 const m=labFiltered(),shown=Math.min(labLimit,m.length);
 return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><p class="lab-results-status" role="status">找到 ${m.length} 个动作${shown<m.length?' · 显示前 '+shown+' 个':''}</p><span class="lab-results-status">今日 <b id="lab-today" aria-live="polite">${labSum(labGenre)}</b> 次</span></div>`+
 (m.length?`<div class="lab-moves">${labMoveRows(m.slice(0,shown))}</div>`:'<p class="lab-no-results">没找到动作。可以换一个名字，或切回「全部」再搜。</p>')+
 (shown<m.length?`<button class="btn btn-soft lab-more" data-action="lab-more">再看 ${Math.min(12,m.length-shown)} 个动作</button>`:'');
}
function repSectionLab(){
 const d=danceCurriculum[labGenre];
 return `<section class="panel dance-lab" aria-label="跟练基本功">
  <div class="lab-genres" role="group" aria-label="选舞种">${Object.entries(danceCurriculum).map(([key,x])=>`<button type="button" class="lab-genre ${key==='jazz'?'lab-rose':'lab-lav'}" data-action="lab-genre" data-value="${key}" aria-pressed="${labGenre===key}"><b>${x.name}</b><span>${x.tone}</span><small>${labMoves(key).length} 个动作</small></button>`).join('')}</div>
  <div class="lab-search-wrap" style="margin-top:10px">
   <label class="lab-sr-only" for="lab-search">搜索动作</label><input id="lab-search" type="search" placeholder="搜动作：如 Wave、Crab" value="${esc(labTerm)}" autocomplete="off" spellcheck="false">
   <div class="lab-filters" role="group" aria-label="按动作类型筛选">${labFilters().map(g=>`<button type="button" data-action="lab-filter" data-value="${esc(g)}" aria-pressed="${g===labFilter}">${esc(g)}</button>`).join('')}</div>
  </div><div id="lab-library-results">${labLibraryResults()}</div>
  <details class="lab-sources"><summary>教学视频参考</summary><ul>${d.sources.map(([source,title,url])=>`<li><a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(title)} · ${esc(source)}</a></li>`).join('')}</ul><p>这是按资料整理的练习顺序，不是舞校统一考级标准。</p></details></section>`;
}
function labDayReps(day,g,id){
 const n=Number(labData().days?.[day]?.[g]?.[id]);return Number.isInteger(n)&&n>0?n:0;
}
function labSetReps(day,g,id,n){
 const root=labData(),prev=root.days;
 const days={...(prev||{})},work={...(days[day]||{})},items={...(work[g]||{})};
 if(n)items[id]=n;else delete items[id];
 if(Object.keys(items).length)work[g]=items;else delete work[g];
 if(Object.keys(work).length)days[day]=work;else delete days[day];
 root.days=days;
 if(saveState())return true;
 root.days=prev;return false;
}
function labHistory(){
 const dates=Object.keys(labData().days??{}).sort().reverse().map(date=>[date,labDayTotal(date)]).filter(([_,x])=>x.hiphop+x.jazz>0);
 if(!dates.length)return '';
 return `<section class="panel" style="margin-top:12px">${sectionHead('基本功次数','和练习时长分开统计。')}<div class="record-list">${dates.slice(0,labHistoryLimit).map(([date,x])=>`<details class="lab-history-entry" data-lab-history="${esc(date)}" ${labExpandedHistory.has(date)?'open':''}><summary class="lab-history"><b>${esc(date===labDay()?'今天':fmtDate(date))}</b><span>Hip-hop ${x.hiphop} 次 · Jazz ${x.jazz} 次</span></summary>${Object.keys(danceCurriculum).flatMap(g=>labMoves(g).filter(m=>labDayReps(date,g,m[0])).map(([id,cn])=>`<div class="lab-history-line"><span><b>${esc(cn)}</b><small>${g==='hiphop'?'Hip-hop':'Jazz'} · ${labDayReps(date,g,id)} 次</small></span><button type="button" class="text-link" data-action="lab-rep-edit" data-date="${esc(date)}" data-genre="${g}" data-id="${id}">编辑</button><button type="button" class="text-link" data-action="lab-rep-delete" data-date="${esc(date)}" data-genre="${g}" data-id="${id}">删除</button></div>`)).join('')}</details>`).join('')}</div>${dates.length>labHistoryLimit?`<button type="button" class="text-link" data-action="lab-history-more">查看更早的次数</button>`:''}</section>`;
}
document.addEventListener('toggle',e=>{
 const d=e.target.dataset?.labHistory;if(!d||!e.target.isConnected)return;
 if(e.target.open)labExpandedHistory.add(d);else labExpandedHistory.delete(d);
},true);
const labRepDialog=document.createElement('dialog');
labRepDialog.className='dpc-dialog lab-rep-dialog';
labRepDialog.setAttribute('aria-labelledby','lab-rep-heading');
document.body.append(labRepDialog);
function labEditReps(day,g,id,remove){
 if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(day||'')||!Object.hasOwn(danceCurriculum,g))return;
 const move=labMoves(g).find(m=>m[0]===id),count=labDayReps(day,g,id);
 if(!move||!count||labRepDialog.open)return;
 labRepDialog.innerHTML=`<div class="dpc-head"><h2 id="lab-rep-heading">${remove?'删除练习次数？':'编辑练习次数'}</h2><button type="button" class="dpc-quiet" data-lab-rep-cancel>取消</button></div><form class="lab-rep-form"><p>${esc(move[1])} · ${esc(day)}${remove?' · '+count+' 次':''}</p>${remove?'<p>只移除这一天的次数，不会删除动作或练习时长。</p>':`<label class="special-field12">次数<input type="number" class="field" min="1" max="9999" step="1" name="count" inputmode="numeric" required value="${count}"></label>`}<p role="alert"></p><button type="submit" class="btn btn-primary">${remove?'确认删除':'保存'}</button></form>`;
 const form=labRepDialog.querySelector('form');
 labRepDialog.querySelector('[data-lab-rep-cancel]').onclick=()=>labRepDialog.close();
 form.onsubmit=e=>{
  e.preventDefault();const n=remove?0:Number(form.elements.count.value);
  if(!remove&&(!Number.isInteger(n)||n<1||n>9999))return;
  if(!labSetReps(day,g,id,n)){form.querySelector('[role=alert]').textContent='没能保存，原记录未修改。';return;}
  labRepDialog.close();
  renderApp();showToast(remove?'这一天的次数已删除':'练习次数已更正');
 };
 labRepDialog.showModal();
}
const originalDanceSectionLab=renderDanceSection;
renderDanceSection=function(){
 const html=originalDanceSectionLab();
 if(danceSection==='skills')return html.replace(/<section class="panel" style="margin-bottom:12px">[\s\S]*?<\/section>/,()=>repSectionLab());
 if(danceSection==='practice')return html+labHistory();
 return html;
};
const originalDanceOverviewLab=renderDance;
renderDance=function(){
 const html=originalDanceOverviewLab();
 if(danceSection)return html;
 const x=labDayTotal(labDay());
 return html.replace('<div class="compact-layout09">',`<section class="panel lab-overview"><div><b>基本功训练</b><p>今天 Hip-hop ${x.hiphop} 次 · Jazz ${x.jazz} 次</p></div><button class="btn btn-soft btn-small" data-action="dance-section" data-section="skills">去练动作</button></section><div class="compact-layout09">`);
};
const originalDanceActionLab=actionHandler;
actionHandler=function(action,el){
 const val=el.dataset.value,id=el.dataset.id;
 if(action==='lab-genre'||action==='lab-filter'){
  if(action==='lab-genre'){if(!Object.hasOwn(danceCurriculum,val))return;labGenre=val;labFilter='全部';labTerm='';}
  else{if(!labFilters().includes(val))return;labFilter=val;}
  labLimit=12;labOpen=null;
  renderApp();document.querySelector(`[data-action="${action}"][aria-pressed="true"]`)?.focus({preventScroll:true});return;
 }
 if(action==='lab-rep-edit'||action==='lab-rep-delete'){
  if(current.module==='health'&&current.sub==='dance')labEditReps(el.dataset.date,el.dataset.genre,id,action==='lab-rep-delete');
  return;
 }
 if(action==='lab-history-more'){labHistoryLimit+=7;renderApp();return;}
 if(action==='lab-more'){
  const old=labLimit;labLimit+=12;
  const list=document.querySelector('#lab-library-results');list.innerHTML=labLibraryResults();
  list.querySelectorAll('details summary')[old]?.focus({preventScroll:true});return;
 }
 if(action==='lab-rep'||action==='lab-practice'||action==='lab-add-skill'){
  const move=labMoves(labGenre).find(x=>x[0]===id);if(!move)return;labOpen=id;
  const style=labGenre==='hiphop'?'Hiphop':'Jazz';
  if(action==='lab-practice'){startSpecial12('dancePractice',{title:move[1]+' · '+move[2],style});return;}
  if(action==='lab-add-skill'){const title=move[1]+' · '+move[2];const existing=recordsFor('health','dance').find(r=>r.kind==='skill'&&r.title===title&&r.style===style);startSpecial12('danceSkill',existing||{title,style,category:'基本功'});return;}
  if(!['-1','1','5'].includes(val))return;
  const day=labDay();
  const old=labReps(labGenre,id),n=Math.max(0,Math.min(9999,old+Number(val)));
  if(n===old)return;
  if(!labSetReps(day,labGenre,id,n)){showToast('次数没能写入本机，原记录未修改');return;}
  if(!old||!n){
   renderApp();
   const row=document.querySelector(`.lab-move[data-lab-id="${id}"]`);
   row?.querySelector(`button[data-action="lab-rep"][data-value="${n?val:'1'}"]`)?.focus({preventScroll:true});
   return;
  }
  const row=el.closest('.lab-move');
  row.querySelector('[data-lab-count]').textContent=String(n);
  row.querySelector('[data-lab-total]').textContent=String(labTotal(labGenre,id));
  const minus=row.querySelector('[data-value="-1"]');minus.disabled=n===0;
  if(minus.disabled&&el===minus)row.querySelector('[data-value="1"]')?.focus({preventScroll:true});
  document.querySelector('#lab-today').textContent=String(labSum(labGenre));
  return;
 }
 return originalDanceActionLab(action,el);
};
function openDanceLinkLab(){
 const matches=location.hash.match(/^#dance(?:\/(skills|hiphop|jazz|practice|learn|choreo|conditioning))?$/);
 if(!matches)return false;const tab=matches[1]==='learn'?'choreo':matches[1];
 openPage('health','dance');
 if(tab==='hiphop'||tab==='jazz'){
  labGenre=tab;labFilter='全部';labTerm='';labLimit=12;labOpen=null;danceSection='skills';
 }else if(tab)danceSection=tab;
 renderApp();return true;
}
document.addEventListener('input',e=>{
 if(e.target.id!=='lab-search'||e.isComposing)return;
 labTerm=e.target.value;labLimit=12;labOpen=null;
 document.querySelector('#lab-library-results').innerHTML=labLibraryResults();
});
document.addEventListener('compositionend',e=>{
 if(e.target.id!=='lab-search')return;
 labTerm=e.target.value;labLimit=12;labOpen=null;
 document.querySelector('#lab-library-results').innerHTML=labLibraryResults();
});
labMigrate();
window.addEventListener('hashchange',openDanceLinkLab);
if(!openDanceLinkLab())renderApp();
