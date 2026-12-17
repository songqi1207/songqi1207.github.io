'use strict';
const familyTypes={
 '家务清洁':['⌂','清洁区域','例如：厨房','计划日期'],
 '缴费续期':['¥','金额（元）','例如：150','到期日'],
 '预约证件':['◷','地点或办理渠道','例如：社区服务中心','预约 / 截止日期'],
 '维修保养':['⚒','设备或位置','例如：卫生间水龙头','上门 / 检查日期'],
 '快递取件':['▤','取件点或运单尾号','例如：楼下驿站','最晚取件日'],
 '家庭待办':['♡','负责人或涉及成员','例如：自己','截止日期'],
 '其他':['·','补充信息','选填','日期']
};
const enDefs={
 listening:{title:'听力精听',icon:'♫',hint:'记录材料、听了几遍，以及哪一句没听出来。',name:'材料名称',placeholder:'例如：一段播客或课堂材料',fields:[['url','音频 / 视频链接','url'],['rounds','听了几遍','number',1,99],['excerpt','没听出来的句子','textarea'],['notes','对照原文后的发现','textarea']]},
 speaking:{title:'口语跟读',icon:'◖',hint:'跟读、自由表达或口语模拟，练完记下发音和表达问题。',name:'练习主题',placeholder:'例如：自我介绍 / 一段跟读',fields:[['method','练习方式',['跟读','自由表达','口语模拟']],['url','示范 / 自己的录音链接','url'],['attempt','我的表达或卡住的句子','textarea'],['notes','下次重点：发音、连读或表达','textarea']]},
 reading:{title:'阅读训练',icon:'▥',hint:'读完收下长难句和新词，回头可以单独复习。',name:'文章标题',placeholder:'例如：一篇英语故事或新闻',fields:[['url','原文链接','url'],['excerpt','长难句 / 新词','textarea'],['notes','文章要点或译文','textarea']]},
 writing:{title:'写作练习',icon:'✎',hint:'把原稿和改写放在一起，下次能看出自己改进了哪里。',name:'写作题目',placeholder:'例如：Why I enjoy dancing',fields:[['method','体裁',['短文','日记','邮件','雅思作文','其他']],['draft','英文初稿','textarea'],['revision','改写稿','textarea'],['notes','本次修改点','textarea']]},
 grammar:{title:'语法错题',icon:'§',hint:'保留错句、改正后的写法和易错原因。',name:'语法点',placeholder:'例如：一般过去时',fields:[['attempt','原句 / 错句','textarea'],['revision','改正后的句子','textarea'],['notes','错因 / 规则','textarea']]}
};
const newEnglish=[['study','学习总览','⌂'],['writing','写作练习','✎'],['review','复习中心','↻']];
for(const s of newEnglish)if(!getSub('english',s[0]))MODULE_MAP.english.subs.push(s);
groups10.english=[['overview','今日',['study']],['input','输入',['words','vocab','listening','reading']],['output','输出',['speaking','writing']],['review','复习',['review','grammar']]];
Object.assign(short10,{study:'学习总览',writing:'写作',review:'复习中心',reading:'阅读',listening:'听力',speaking:'口语',grammar:'语法错题'});
let heFamilyType='全部',heFamilyScope='待处理',heEdit=null,heWordFlip=false,heWordIndex=0;
const heDay=()=>isoDate(new Date());
function heShift(n){const d=new Date();d.setDate(d.getDate()+n);return isoDate(d);}
const heDate=(v)=>/^\d{4}-\d{2}-\d{2}$/.test(String(v??''))&&!Number.isNaN(Date.parse(v))?v:'';
const heText=(fd,k,n=1200)=>String(fd.get(k)??'').trim().slice(0,n);
const heSorted=(rs,field='date')=>[...rs].sort((a,b)=>String(b[field]||'').localeCompare(String(a[field]||''))||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
const heEnglish=(s=null)=>recordsFor('english',s).filter(r=>r.kind!=='word');
const heFamily=()=>recordsFor('life','house');
const heFamilyCat=r=>Object.hasOwn(familyTypes,r.familyType)?r.familyType:Object.hasOwn(familyTypes,r.category)?r.category:'其他';
function heBtn(text,action,val='',cls='btn btn-soft btn-small',extra=''){return `<button type="button" class="${cls}" data-action="${action}" data-value="${esc(val)}" ${extra}>${text}</button>`;}
function heLink(text,sub,cls='btn btn-soft btn-small'){return `<button type="button" class="${cls}" data-action="open-sub" data-module="english" data-sub="${sub}">${text}</button>`;}
function heCommit(r,old){const before=state.records;state.records=old?allRecords().map(x=>x.id===old.id?r:x):[r,...allRecords()];if(saveState())return true;state.records=before;return false;}
function heDeleteBtn(r,act='he-delete',label='删除'){
 return heBtn(label,act,r.id,'btn btn-soft btn-small',`aria-label="${esc(label+'：'+r.title)}"`);
}
function heTrashRecord(r){
 if(!r||r.deleted||r.archived)return false;
 return heCommit({...r,deleted:true,archived:true,deletedAt:new Date().toISOString()},r);
}
function heError(f,msg){const e=f.querySelector('[role=alert]');if(e)e.textContent=msg;}
function heInput([k,label,t,lo,hi],r={}){const val=r[k]??(k==='date'?heDay():'');const attrs=k==='title'?' required maxlength="120"':t==='number'?` min="${lo??0}" max="${hi??1440}" step="1" inputmode="numeric"`:' maxlength="1000"';return `<label class="he-field ${t==='textarea'?'he-wide':''}"><span>${label}</span>${Array.isArray(t)?`<select class="field" name="${k}"><option value="">请选择</option>${t.map(s=>`<option ${s===val?'selected':''}>${esc(s)}</option>`).join('')}</select>`:t==='textarea'?`<textarea class="field" name="${k}" rows="3" maxlength="5000">${esc(val)}</textarea>`:`<input class="field" type="${t}" name="${k}" value="${esc(val)}"${attrs}>`}</label>`;}
function heOld(m,s){return heEdit?.m===m&&heEdit.s===s?heEdit.id?allRecords().find(r=>r.id===heEdit.id)??{}:{}:null;}
const heFamilyAddText={'全部':'记一件家里的事','家务清洁':'记一件家务','缴费续期':'记一笔缴费','预约证件':'记一个预约或证件','维修保养':'记一项维修','快递取件':'记一个快递','家庭待办':'记一件家庭待办','其他':'记一件其他事务'};
function familyPage(){
 const records=heFamily(),pending=records.filter(x=>!x.done),due=pending.filter(x=>x.dueDate&&x.dueDate<=heDay()).length;
 const filtered=records.filter(r=>(heFamilyType==='全部'||heFamilyCat(r)===heFamilyType)&&(heFamilyScope==='全部'||Boolean(r.done)===(heFamilyScope==='已完成'))).sort((a,b)=>String(a.dueDate||'9999').localeCompare(String(b.dueDate||'9999'))||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
 const r=heOld('life','house');
 return pageHeader('家庭事务','','⌂',true)+
 `<div class="he-banner he-family-banner"><div><span class="he-label">生活与家庭</span><h2>家里的事，分开记。</h2><p>家务、账单、预约和取件，不用挤在同一张待办里。</p></div><div class="he-stat"><strong>${pending.length}</strong><span>待处理 ${due?'· '+due+' 件到期':''}</span></div></div>
 <section class="panel he-panel"><div class="he-filters" role="group" aria-label="家庭事务分类">${['全部',...Object.keys(familyTypes)].map(g=>heBtn(esc((familyTypes[g]?.[0]??'')+' '+g).trim(),'he-family-filter',g,'he-chip',`aria-pressed="${g===heFamilyType}"`)).join('')}</div></section>
 <section class="panel he-panel"><div class="he-row"><h2>${heFamilyType==='全部'?'事务清单':esc(heFamilyType)}</h2><div class="he-filters" role="group" aria-label="完成状态">${['待处理','已完成','全部'].map(n=>heBtn(n,'he-family-scope',n,'he-chip',`aria-pressed="${n===heFamilyScope}"`)).join('')}</div></div>
 ${r?familyForm(r):'<div class="capture-family-action">'+heBtn(heFamilyAddText[heFamilyType],'he-add','','btn btn-primary')+'</div>'}
 ${filtered.length?filtered.map(r=>`<article class="he-record"><div class="he-row"><div><h3>${esc(r.title)}</h3><p>${esc(heFamilyCat(r))}${r.dueDate?' · '+esc(r.dueDate)+(r.dueDate<heDay()&&!r.done?' · 已逾期':''):''}${r.familyDetail?' · '+(heFamilyCat(r)==='缴费续期'?'¥':'')+esc(r.familyDetail):''}</p></div><div class="he-actions">${heBtn(r.done?'撤销':'完成','he-family-done',r.id)}${heBtn('编辑','he-edit',r.id)}${heDeleteBtn(r)}</div></div>${r.notes?`<p class="he-note">${esc(r.notes)}</p>`:''}</article>`).join(''):'<p class="he-empty">这个分类暂时没有符合条件的事务。</p>'}</section>`;
}
function familyForm(r){
 const cat=r.id?heFamilyCat(r):heFamilyType==='全部'?'家庭待办':heFamilyType,[,aux,place,date]=familyTypes[cat], choose=!!r.id||heFamilyType==='全部';
 return `<section class="panel he-panel he-editor" id="he-editor"><h2>${r.id?'编辑家庭事务':heFamilyAddText[heFamilyType]}</h2><form id="he-family-form" class="he-form">
 ${heInput(['title',cat==='缴费续期'&&!choose?'缴费名称':'事务名称','text'],r)}
 ${choose?`<label class="he-field"><span>分类</span><select class="field" name="familyType">${Object.keys(familyTypes).map(t=>`<option ${cat===t?'selected':''}>${t}</option>`).join('')}</select></label>`:`<input type="hidden" name="familyType" value="${esc(cat)}">`}
 <details class="capture-extras he-wide" ${r.id?'open':''}><summary>补充日期、${cat==='缴费续期'&&!choose?'金额':'详情'}或备注（选填）</summary><div class="he-form">
 <label class="he-field"><span id="he-family-date">${date}</span><input class="field" type="date" name="dueDate" value="${esc(r.dueDate??'')}"></label>
 <label class="he-field"><span id="he-family-detail">${aux}</span><input class="field" name="familyDetail" maxlength="120" type="${cat==='缴费续期'?'number':'text'}" min="0" step=".01" value="${esc(r.familyDetail??'')}" placeholder="${place}"></label>
 ${heInput(['notes','备注','textarea'],r)}</div></details>
 <p class="he-error he-wide" role="alert"></p><div class="he-actions he-wide"><button class="btn btn-primary" type="submit">保存事务</button>${heBtn('取消','he-cancel')}</div></form></section>`;
}
function heWordQueue(){
 return (state.words??[]).map((w,i)=>({w,i})).filter(({w})=>w?.word&&(!w.known||Boolean(w.heReviewDate))&&(!w.heReviewDate||w.heReviewDate<=heDay()));
}
function heDue(){return heEnglish().filter(r=>r.reviewDate&&r.reviewDate<=heDay()).sort((a,b)=>a.reviewDate.localeCompare(b.reviewDate));}
const enTiles=[
 ['words','单词与词汇','Aa','今日单词、词汇积累','pink'],['listening','听力精听','♫','材料、遍数、没听懂的句子','lav'],['speaking','口语跟读','◖','表达、跟读和下次改进','sage'],['reading','阅读训练','▥','文章、长难句和新词','apricot'],['writing','写作练习','✎','原稿、改写和修改点','pink'],['grammar','语法错题','§','错句、改正和规则','lav'],['review','复习中心','↻','翻词卡、回看没掌握的内容','sage']
];
function englishStudy(){
 const today=heEnglish().filter(r=>r.date===heDay()&&r.done);
 const week=heEnglish().filter(r=>r.date>=heShift(-6)&&r.date<=heDay()&&r.done);
 const sum=rs=>rs.reduce((a,r)=>a+(Number(r.minutes)||0),0),due=heDue().length+heWordQueue().length;
 return pageHeader('学习总览','','A',true)+
 `<div class="he-banner he-en-banner"><div><span class="he-label">英语学习 · MY STUDY</span><h2>听、说、读、写，都有地方练。</h2><p>先选今天要做的练习，或者回来复习卡住的地方。</p></div></div>
 <div class="he-metrics"><div><b>${sum(today)}</b><span>今日学习分钟</span></div><div><b>${sum(week)}</b><span>近 7 天分钟</span></div><div><b>${due}</b><span>待复习项</span></div></div>
 <section class="panel he-panel"><h2>学习空间</h2><div class="he-en-tiles">${enTiles.map(([sub,name,icon,desc,color])=>`<button type="button" class="he-en-tile ${colorClass(color)}" data-action="open-sub" data-module="english" data-sub="${sub}"><span aria-hidden="true">${icon}</span><b>${name}</b><small>${desc}</small></button>`).join('')}</div></section>
 <section class="panel he-panel"><div class="he-row"><h2>最近练习</h2>${heLink('去复习','review')}</div>${heSorted(heEnglish()).slice(0,3).map(r=>heEnCard(r,true)).join('')||'<p class="he-empty">还没有练习记录。</p>'}</section>`;
}
function heEnCard(r,overview=false){
 const d=enDefs[r.sub];return `<details class="he-record he-en-record"><summary><div><h3>${esc(r.title)}</h3><p>${esc([overview?(d?.title??getSub('english',r.sub)?.[1]):r.method,r.date,r.minutes?r.minutes+' 分钟':'',r.rounds?'听了 '+r.rounds+' 遍':'',r.reviewDate?'复习 '+r.reviewDate:''].filter(Boolean).join(' · '))}</p></div><span aria-hidden="true">＋</span></summary><div class="he-record-body">${d?.fields.filter(([k,,t])=>t==='textarea'&&r[k]).map(([k,l])=>`<div><strong>${l}</strong><p class="he-note">${esc(r[k])}</p></div>`).join('')||(!d&&r.notes?`<p class="he-note">${esc(r.notes)}</p>`:'')}
 ${r.url&&/^https?:\/\//i.test(r.url)?`<a class="text-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">打开学习材料</a>`:''}<div class="he-actions">${overview&&d?heLink('打开此模块',r.sub):d?(r.ieltsStudy?heBtn('编辑练习','yt-edit',r.id)+heDeleteBtn(r,'yt-delete'):heBtn('编辑练习','he-edit',r.id)+heDeleteBtn(r)):''}</div></div></details>`;
}
function englishPage(s){
 if(s==='study')return englishStudy();
 if(s==='review')return englishReviews();
 const d=enDefs[s],r=heOld('english',s),records=heSorted(heEnglish(s));
 return pageHeader(d.title,'',d.icon,true,heBtn('＋ 记录练习','he-add','','btn btn-primary'))+
 `<div class="he-banner he-en-banner"><div><span class="he-label">英语学习</span><h2>${d.title}</h2><p>${d.hint}</p></div><div class="he-stat"><strong>${records.length}</strong><span>份练习记录</span></div></div>
 ${r?`<section class="panel he-panel he-editor" id="he-editor"><h2>${r.id?'编辑练习':'记一次'+d.title}</h2><form id="he-en-form" class="he-form">
 <label class="he-field"><span>${d.name}</span><input class="field" name="title" required maxlength="120" value="${esc(r.title??'')}" placeholder="${d.placeholder}"></label>
 ${heInput(['date','练习日期','date'],r)}${heInput(['minutes','练习分钟（选填）','number',1,1440],r)}
 ${d.fields.map(f=>heInput(f,r)).join('')}${heInput(['reviewDate','安排复习（选填）','date'],r)}
 <p class="he-error he-wide" role="alert"></p><div class="he-actions he-wide"><button class="btn btn-primary" type="submit">保存练习</button>${heBtn('取消','he-cancel')}</div></form></section>`:''}
 <section class="panel he-panel"><div class="he-row"><h2>练习记录</h2>${heLink('复习中心','review')}</div>${records.map(x=>heEnCard(x)).join('')||'<p class="he-empty">还没记录。点上面的「＋ 记录练习」开始。</p>'}</section>`;
}
function englishReviews(){
 const rows=heDue(),queue=heWordQueue(),idx=queue.length?Math.min(heWordIndex,queue.length-1):0,active=queue[idx];
 const w=active?.w;
 return pageHeader('复习中心','','↻',true)+`<div class="he-banner he-en-banner"><div><span class="he-label">英语学习 · 回顾</span><h2>把没记住的，再过一遍。</h2><p>词卡用已有词汇，练习按你设的复习日期进队列。</p></div></div>
 <div class="he-review-grid"><section class="panel he-panel"><div class="he-row"><h2>词汇翻卡</h2><span class="pill lav">${queue.length} 张待复习</span></div>
 ${w?`<button class="he-word" data-action="he-word-flip" type="button" aria-pressed="${heWordFlip}"><strong>${esc(heWordFlip?(w.meaning||'暂无释义'):w.word)}</strong><span>${esc(heWordFlip?(w.example||w.word):'先想释义，再点一下翻面')}</span></button><div class="he-actions">${heBtn('明天再看','he-word-later',active.i)}${heBtn('已掌握','he-word-known',active.i,'btn btn-primary btn-small')}${queue.length>1?heBtn('下一张','he-word-next'):''}</div>`:'<p class="he-empty">今天没有待复习的词卡。</p>'+heLink('去词汇本','vocab')}</section>
 <section class="panel he-panel"><h2>该复习的练习 · ${rows.length}</h2>${rows.map(r=>`<article class="he-record">${heEnCard(r,true)}<div class="he-actions">${heBtn('3 天后再看','he-review-later',r.id)}${heBtn('完成复习','he-review-done',r.id,'btn btn-primary btn-small')}</div></article>`).join('')||'<p class="he-empty">没有到期的练习。新建练习时可选一个复习日。</p>'}</section></div>`;
}
function heOpenEditor(id=null){
 heEdit={m:current.module,s:current.sub,id};renderApp();const f=document.querySelector('#he-editor [name=title]');f?.focus();f?.closest('section')?.scrollIntoView({block:'nearest'});
}
// The word list and the study cards share one atomic edit/delete lifecycle.
let heWordEdit=null;
const heWordsArray=()=>Array.isArray(state.words)?state.words:[];
const heWordName=s=>String(s||'').trim().toLocaleLowerCase();
const heWordRecords=()=>allRecords().filter(r=>r.module==='english'&&r.kind==='word');
const heWordRecord=w=>heWordRecords().find(r=>!r.deleted&&r.id===w?.recordId)||heWordRecords().find(r=>!r.deleted&&heWordName(r.title)===heWordName(w?.word));
const heWordIndexFor=r=>{
 const list=heWordsArray(),linked=list.findIndex(w=>w.recordId===r.id);
 return linked>=0?linked:list.findIndex(w=>!w.recordId&&heWordName(w.word)===heWordName(r.title));
};
function heCommitWord(words,r,old){
 const prior=state.words;
 state.words=words;
 if(heCommit(r,old))return true;
 state.words=prior;return false;
}
function heWordRows(){
 const rows=heWordsArray().map((w,i)=>({w,i,r:heWordRecord(w)}));
 const names=new Set(rows.map(x=>heWordName(x.w.word)));
 for(const r of heWordRecords())if(!r.deleted&&!r.archived&&!names.has(heWordName(r.title)))rows.push({i:-1,r,w:{word:r.title,meaning:r.meaning||r.notes,example:r.example}});
 return rows;
}
function heWordManager(){
 const rows=heWordRows(), editing=heWordEdit, w=editing?.w||{};
 const edit=`<form id="he-word-form" class="he-form"><h3 class="he-wide">${editing?.existing?'编辑单词':'添加单词'}</h3>${heInput(['title','单词','text'],{title:w.word||''})}${heInput(['meaning','释义','text'],w)}${heInput(['example','例句','textarea'],w)}
 <p class="he-error he-wide" role="alert"></p><div class="he-actions he-wide"><button class="btn btn-primary" type="submit">保存单词</button>${heBtn('取消','he-word-edit-cancel')}</div></form>`;
 return `<section class="panel he-panel" id="he-word-manager"><div class="he-row"><h2>词汇本 · ${rows.length}</h2>${editing?'':heBtn('添加单词','he-word-create','','btn btn-primary btn-small')}</div>${editing?edit:''}
 ${rows.length?rows.map(({w,i,r})=>{const key=i>=0?'card:'+i:'record:'+r.id;return `<article class="he-record"><div class="he-row"><div><h3>${esc(w.word)}</h3><p>${esc(w.meaning||'暂无释义')}</p></div><div class="he-actions">${heBtn('编辑','he-word-edit',key,'btn btn-soft btn-small',`aria-label="${esc('编辑：'+w.word)}"`)}${heBtn('删除','he-word-trash',key,'btn btn-soft btn-small',`aria-label="${esc('删除：'+w.word)}"`)}</div></div></article>`}).join(''):'<p class="he-empty">还没有单词。</p>'}</section>`;
}
function heWordEntry(v){
 if(v.startsWith('record:'))return heWordRows().find(row=>row.i<0&&row.r?.id===v.slice(7));
 if(/^card:\d+$/.test(v))return heWordRows().find(row=>row.i===Number(v.slice(5)));
}
function heOpenWordEditor(row=null){
 if(current.module!=='english'||!['words','vocab'].includes(current.sub))openPage('english','vocab');
 heWordEdit={i:row?.i??-1,id:row?.r?.id||'',w:row?.w||{},existing:!!row};
 renderApp();
 const f=document.getElementById('he-word-form');f?.scrollIntoView({block:'nearest'});f?.elements.title.focus({preventScroll:true});
}
function heWordTrash(row){
 if(!row)return;
 const old=row.r, w=row.w;
 const tombstone={...old,id:old?.id||uid(),module:'english',sub:old?.sub||'vocab',kind:'word',category:old?.category||'词汇',date:old?.date||heDay(),title:w.word,meaning:w.meaning||'',example:w.example||'',deleted:true,archived:true,heWordSnapshot:w,updatedAt:new Date().toISOString()};
 if(!heCommitWord(heWordsArray().filter((_,i)=>i!==row.i),tombstone,old)){showToast('没有删除，原单词仍保留');return;}
 if(heWordEdit?.id&&heWordEdit.id===old?.id||heWordEdit?.i>=0&&heWordEdit.i===row.i)heWordEdit=null;
 wordIndex=0;wordFlipped=false;renderApp();showToast('单词已移到回收站，可恢复');
}
const heWordPriorDelete=deleteRecord;
deleteRecord=function(id){
 const r=heWordRecords().find(x=>x.id===id);
 if(!r)return heWordPriorDelete(id);
 if(r.deleted)return;
 const i=heWordIndexFor(r),w=heWordsArray()[i]||{word:r.title,meaning:r.meaning||r.notes,example:r.example,known:false};
 return heWordTrash({i,r,w});
};
const heWordPriorRestore=restoreRecord;
restoreRecord=function(id){
 const r=heWordRecords().find(x=>x.id===id&&x.deleted);
 if(!r)return heWordPriorRestore(id);
 const words=heWordsArray(),exists=words.some(w=>heWordName(w.word)===heWordName(r.title));
 const w={word:r.title,meaning:r.meaning||r.notes||'',example:r.example||'',known:false,...r.heWordSnapshot,recordId:r.id};
 const {heWordSnapshot,...rest}=r;
 if(!heCommitWord(exists?words:[w,...words],{...rest,deleted:false,archived:false},r)){showToast('未恢复，请检查本地存储');return;}
 renderApp();showToast('单词已恢复');
};
const heWordPriorDrawer=openDrawer;
openDrawer=function(record=null,defaults={}){
 if(record?.module==='english'&&record.kind==='word'&&!record.deleted){
  const i=heWordIndexFor(record),w=heWordsArray()[i]||{word:record.title,meaning:record.meaning||record.notes,example:record.example,known:false};
  return heOpenWordEditor({w,i,r:record});
 }
 if(!record&&defaults.module==='english'&&defaults.kind==='word')return heOpenWordEditor();
 return heWordPriorDrawer(record,defaults);
};

const heRenderBefore=renderPage;
renderPage=function(){const {module:m,sub:s}=current;if(m==='life'&&s==='house')return familyPage();if(m==='english'&&['words','vocab'].includes(s)){
 if(s==='words')return heRenderBefore()+heWordManager();
 const legacy=recordsFor('english','vocab').filter(r=>r.kind!=='word');
 return pageHeader('词汇本','','A',true)+heWordManager()+heLink('打开复习','review')+(legacy.length?`<section class="panel he-panel"><h2>其他词汇笔记</h2>${legacy.map(recordCard).join('')}</section>`:'');
 }if(m==='english'&&(s==='study'||s==='review'||Object.hasOwn(enDefs,s)))return englishPage(s);return heRenderBefore();};
const heComposerBefore=composerDef;
composerDef=function(){const {module:m,sub:s}=current;if((m==='life'&&s==='house')||(m==='english'&&(['study','review','words','vocab'].includes(s)||Object.hasOwn(enDefs,s))))return null;return heComposerBefore();};
const heOpenBefore=openPage;
openPage=function(m,s){heEdit=null;heWordEdit=null;heWordFlip=false;heWordIndex=0;return heOpenBefore(m,s);};
const heActionBefore=actionHandler;
actionHandler=function(action,el){
 const v=el.dataset.value;
 if(action==='he-word-create'||action==='quick-word')return heOpenWordEditor();
 if(action==='he-word-edit-cancel'){heWordEdit=null;return renderApp();}
 if(action==='he-word-edit'||action==='he-word-trash'){
  if(current.module!=='english'||!['words','vocab'].includes(current.sub))return;
  const row=heWordEntry(v);if(!row)return;
  return action==='he-word-edit'?heOpenWordEditor(row):heWordTrash(row);
 }
 if(action==='he-add')return heOpenEditor();
 if(action==='he-cancel'){heEdit=null;return renderApp();}
 if(action==='he-edit'){if(allRecords().some(r=>r.id===v&&r.module===current.module&&r.sub===current.sub&&!r.deleted&&!r.archived))heOpenEditor(v);return;}
 if(action==='he-delete'){
  const r=allRecords().find(r=>r.id===v&&r.module===current.module&&r.sub===current.sub);
  if(!r||r.archived||r.deleted||!((r.module==='life'&&r.sub==='house')||(r.module==='english'&&Object.hasOwn(enDefs,r.sub)&&!r.ieltsStudy)))return;
  if(!heTrashRecord(r)){showToast('没有删除，原记录仍保留');return;}
  if(heEdit?.id===r.id)heEdit=null;
  renderApp();showToast('已移到回收站，可恢复');return;
 }
 if(action==='he-family-filter'){heFamilyType=v;heFamilyScope='待处理';heEdit=null;return renderApp();}
 if(action==='he-family-scope'){heFamilyScope=v;return renderApp();}
 if(action==='he-family-done'||action==='he-review-later'||action==='he-review-done'){
  const old=allRecords().find(r=>r.id===v&&!r.deleted&&!r.archived);if(!old)return;
  const patch=action==='he-family-done'?{done:!old.done,status:old.done?'待处理':'已完成'}:{reviewDate:action==='he-review-later'?heShift(3):'',reviewedOn:heDay()};
  if(!heCommit({...old,...patch,updatedAt:new Date().toISOString()},old)){showToast('保存失败，原记录未修改');return;}
  renderApp();showToast(action==='he-family-done'?'事务状态已更新':action==='he-review-later'?'已安排到 3 天后':'复习已完成');return;
 }
 if(action==='he-word-flip'){heWordFlip=!heWordFlip;renderApp();document.querySelector('.he-word')?.focus({preventScroll:true});return;}
 if(action==='he-word-next'){heWordIndex=(heWordIndex+1)%Math.max(1,heWordQueue().length);heWordFlip=false;return renderApp();}
 if(action==='he-word-later'||action==='he-word-known'){
  const idx=Number(v),old=state.words?.[idx];if(!old||!heWordQueue().some(x=>x.i===idx))return;
  state.words[idx]={...old,known:action==='he-word-known',heReviewDate:action==='he-word-later'?heShift(1):''};
  if(!saveState()){state.words[idx]=old;showToast('未保存，请检查本机存储');return;}
  heWordFlip=false;renderApp();showToast(action==='he-word-later'?'明天再复习':'已标为掌握');return;
 }
 return heActionBefore(action,el);
};
document.addEventListener('change',e=>{
 if(e.target.form?.id!=='he-family-form'||e.target.name!=='familyType')return;
 const [,label,placeholder,date]=familyTypes[e.target.value],f=e.target.form;
 f.querySelector('#he-family-detail').textContent=label;f.querySelector('#he-family-date').textContent=date;
 f.elements.familyDetail.type=e.target.value==='缴费续期'?'number':'text';
 f.elements.familyDetail.placeholder=placeholder;
});
document.addEventListener('submit',e=>{
 const f=e.target;
 if(f.id==='he-word-form'){
  e.preventDefault();
  if(!heWordEdit||current.module!=='english'||!['words','vocab'].includes(current.sub))return;
  const fd=new FormData(f),title=heText(fd,'title',120),meaning=heText(fd,'meaning',1000),example=heText(fd,'example',5000), index=heWordEdit.i;
  if(!title)return heError(f,'请填写单词。');
  const old=heWordRecords().find(r=>r.id===heWordEdit.id&&!r.deleted);
  const words=heWordsArray(),key=heWordName(title),priorKey=heWordName(heWordEdit.w.word);
  if(key!==priorKey&&(words.some((w,i)=>i!==index&&heWordName(w.word)===key)||heWordRecords().some(r=>r.id!==old?.id&&!r.deleted&&heWordName(r.title)===key)))return heError(f,'这个单词已经在词汇本里了。');
  const r={...old,id:old?.id||uid(),module:'english',sub:old?.sub||'vocab',kind:'word',category:old?.category||'词汇',title,meaning,example,notes:old?.notes&&old.notes!==old.meaning?old.notes:meaning,date:old?.date||heDay(),status:old?.status||'学习中',updatedAt:new Date().toISOString()};
  const w={known:false,...heWordEdit.w,recordId:r.id,word:title,meaning,example};
  const next=index<0?[w,...words]:words.map((x,i)=>i===index?w:x);
  if(!heCommitWord(next,r,old))return heError(f,'未保存，原单词没有修改。');
  heWordEdit=null;renderApp();showToast('已保存单词');return;
 }
 if(!['he-family-form','he-en-form'].includes(f.id))return;e.preventDefault();
 const fd=new FormData(f),title=heText(fd,'title',120),{module:m,sub:s}=current;
 if(!title)return heError(f,'请先填写名称。');
 const old=heEdit?.id?allRecords().find(r=>r.id===heEdit.id&&r.module===m&&r.sub===s):null;
 const base={...(old||{}),id:old?.id??uid(),title,module:m,sub:s,updatedAt:new Date().toISOString()};
 let r;
 if(f.id==='he-family-form'){
  const type=heText(fd,'familyType'),familyDetail=heText(fd,'familyDetail',120);if(!Object.hasOwn(familyTypes,type))return heError(f,'请选择分类。');
  if(type==='缴费续期'&&familyDetail&&(!Number.isFinite(Number(familyDetail))||Number(familyDetail)<0))return heError(f,'金额不能为负数。');
  r={...base,kind:old?.kind||'reminder',category:type,familyType:type,date:old?.date||heDay(),dueDate:heDate(fd.get('dueDate')),familyDetail,notes:heText(fd,'notes',5000),done:Boolean(old?.done),status:old?.done?'已完成':'待处理'};
 }else{
  const d=enDefs[s];if(!d)return;
  const date=heDate(fd.get('date'))||heDay();if(date>heDay())return heError(f,'练习日期不能晚于今天。');
  const minutes=Number(fd.get('minutes'));if(!Number.isInteger(minutes)||minutes<0||minutes>1440)return heError(f,'时长请填 1 到 1440 分钟，或留空。');
  r={...base,kind:old?.kind||'study',category:d.title,date,minutes:minutes||null,reviewDate:heDate(fd.get('reviewDate')),done:true,status:'已完成'};
  for(const [k,,t] of d.fields){const v=heText(fd,k,t==='textarea'?5000:1000);if(t==='url'&&v&&!/^https?:\/\//i.test(v))return heError(f,'链接请以 https:// 或 http:// 开头。');if(k==='rounds'&&v&&(!Number.isInteger(Number(v))||Number(v)<1||Number(v)>99))return heError(f,'遍数请填 1 到 99，或留空。');r[k]=v;}
 }
 if(!heCommit(r,old))return heError(f,'未保存，原记录没有修改。');
 if(f.id==='he-family-form'){heFamilyType=heFamilyType==='全部'?'全部':r.familyType;heFamilyScope=r.done?'已完成':'待处理';}
 heEdit=null;renderApp();showToast(f.id==='he-family-form'?'家庭事务已保存':'英语练习已保存');
});
function heHash(){if(location.hash==='#family'){openPage('life','house');return;}
 const m=location.hash.match(/^#english(?:\/([a-z]+))?$/);if(m){const s=m[1]||'study';if(getSub('english',s))openPage('english',s);}}
window.addEventListener('hashchange',heHash);
heHash();
