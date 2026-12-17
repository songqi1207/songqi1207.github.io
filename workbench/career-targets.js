'use strict';
(() => {
const bank=()=>Array.isArray(window.mochiPrivateResumeLinks55)?window.mochiPrivateResumeLinks55:[];
const get=(s,k)=>recordsFor('career',s).filter(r=>!k||r.kind===k);
const roles=()=>get('jobs','target-role');
const cvs=()=>get('resume');
const meetings=()=>get('interviews');
const oldJobs=()=>get('jobs','job');
const activeRoles=()=>roles().filter(r=>r.status!=='暂停');
const known=id=>roles().find(r=>r.id===id);
const here=(s)=>current.module==='career'&&current.sub===s;
const hub=()=>here('jobs')&&routeToken10()!=='jobs@questions';
const iso=()=>new Date().toISOString();
const today=()=>heDay();
const safe=u=>typeof u==='string'&&/^https?:\/\//i.test(u);
const idAttr=r=>'data-id="'+esc(r.id)+'"';
const a=(name,action,attrs='',cls='text-link')=>`<button class="${cls}" type="button" data-action="${action}" ${attrs}>${name}</button>`;
const edit=(r,act)=>a('编辑',act,idAttr(r)+' aria-label="编辑：'+esc(r.title)+'"');
const remove=r=>a('删除','delete-record',idAttr(r)+' aria-label="删除：'+esc(r.title)+'"');
const actions=(...x)=>`<div class="career-actions55">${x.join('')}</div>`;
const roleResumes=id=>cvs().filter(r=>r.roleId===id);
const cvLink=(r)=>safe(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a>`:`<strong>${esc(r.title)}</strong>`;
const no=t=>`<p class="he-empty">${t}</p>`;
const note=t=>t?`<p class="career-note55">${esc(t)}</p>`:'';
const roleLabel=r=>known(r.roleId)?.title||r.roleName||'未关联岗位';
let ed=null, byRole='';
function seedPrivate(){
 const source=bank().filter(x=>x&&typeof x.role==='string'&&safe(x.url)&&typeof x.title==='string');
 if(!source.length)return;
 const previous=state.records, seed0=state.careerResumeSeeds55||{}, seeds={...seed0};
 const next=[...previous];let dirty=false;
 const norm=x=>String(x||'').trim().toLowerCase();
 for(const entry of source){
  if(seeds[entry.url])continue;
  let role=next.find(r=>r.kind==='target-role'&&r.module==='career'&&norm(r.title)===norm(entry.role));
  if(!role){role={id:uid(),module:'career',sub:'jobs',kind:'target-role',title:entry.role,status:'目标',category:'目标岗位',date:today(),createdAt:iso(),done:false};next.push(role);}
  if(!next.some(r=>r.module==='career'&&r.sub==='resume'&&r.url===entry.url)){
   next.push({id:uid(),module:'career',sub:'resume',kind:'resume',title:entry.title,url:entry.url,roleId:role.id,roleName:role.title,status:'已关联',category:'简历',date:today(),createdAt:iso(),done:false});
  }
  seeds[entry.url]=true;dirty=true;
 }
 if(!dirty)return;
 state.records=next;state.careerResumeSeeds55=seeds;
 if(!saveState()){state.records=previous;state.careerResumeSeeds55=seed0;}
}
const jSelect=(name,items,value)=>`<select class="field" name="${name}">${items.map(([id,label])=>`<option value="${esc(id)}" ${id===value?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
function roleChoices(value=''){
 const list=[...activeRoles()];
 const current=known(value);
 if(current&&!list.some(r=>r.id===value))list.push(current);
 return jSelect('role',[['','请选择目标岗位'],...list.map(r=>[r.id,r.title])],value);
}
const label=(title,x)=>`<label><span>${title}</span>${x}</label>`;
const field=(key,title,type,value='',attrs='')=>label(title,`<input class="field" name="${key}" type="${type}" value="${esc(value)}" ${attrs}>`);
function editor(){
 if(!ed)return '';
 const r=ed.record||{},mode=ed.mode,applied=mode==='interview'&&(r.status||ed.entry)==='已投递';
 const name={role:'目标岗位',cv:'简历',interview:applied?'投递':'面试',legacy:'原投递记录'}[mode];
 let fields='';
 if(mode==='role')fields=field('title','想找的岗位','text',r.title||'','required maxlength="100" placeholder="例如：C++ 仿真研发"')+
  label('状态',jSelect('status',[['目标','正在找'],['暂停','暂缓']],r.status||'目标'));
 if(mode==='cv')fields=label('关联目标岗位',roleChoices(r.roleId||ed.roleId||''))+
  field('title','简历名称','text',r.title||'','required maxlength="160"')+field('url','简历链接','url',r.url||'','required placeholder="ChatGPT Library 或网盘链接"');
 if(mode==='interview'||mode==='legacy')fields=label('目标岗位',roleChoices(r.roleId||ed.roleId||''))+
  field('company','公司','text',r.company||'','required maxlength="120"')+
  field('title','对方招聘的岗位名（选填）','text',r.listingTitle||(mode==='legacy'?r.title:''),'maxlength="120"')+
  '<div class="career-fields55">'+field('date',applied?'投递日期':'面试日期','date',mode==='legacy'?r.interviewDate||'':r.date||today(),mode==='legacy'?'':'required')+
  (mode==='legacy'||applied?'':field('time','时间（选填）','time',r.appointmentTime||''))+'</div>'+
  label(mode==='legacy'?'原投递进度':'面试进度',jSelect('status',(mode==='legacy'?['收藏','已投递','待面试','已面试','待反馈','Offer','未通过','不再跟进']:['已投递','待面试','已面试','待反馈','Offer','未通过','已取消']).map(x=>[x,x]),r.status||(mode==='legacy'?'收藏':ed.entry||'待面试')));
 return `<section class="panel career-panel55" id="career-editor55"><h2>${r.id?'编辑':'添加'}${name}</h2><form id="career-form55" class="career-form55">${fields}
  ${label(mode==='interview'?'面试备注 / 复盘（选填）':'备注（选填）',`<textarea class="field" name="notes" rows="3" maxlength="3000">${esc(r.notes||'')}</textarea>`)}
  <p class="he-error" role="alert"></p>${actions(`<button class="btn btn-primary" type="submit">保存${name}</button>`,a('取消','cr-cancel'))}
 </form></section>`;
}
function roleCard(r){
 const docs=roleResumes(r.id),count=meetings().filter(x=>x.kind==='role-interview'&&x.roleId===r.id&&x.status!=='已投递').length;
 return `<article class="career-card55"><div class="career-card-head55"><div><h3>${esc(r.title)}</h3><small>${r.status==='暂停'?'暂缓':'正在找'} · ${count} 条面试</small></div>${actions(edit(r,'cr-role-edit'),remove(r))}</div>${note(r.notes)}
 <div class="career-cv55"><strong>对应简历</strong>${docs.length?docs.map(x=>`<div class="career-doc55">${cvLink(x)}${actions(edit(x,'cr-cv-edit'),remove(x))}</div>`).join(''):no('还没有关联简历。')}</div>
 ${actions(a('＋ 关联简历','cr-cv-new','data-role="'+esc(r.id)+'"'),a('记面试','cr-interview-new','data-role="'+esc(r.id)+'"','btn btn-soft btn-small'))}</article>`;
}
function rolePage(){
 const rs=roles();
 return pageHeader('工作','','▣',true,a('＋ 添加岗位','cr-role-new','','btn btn-primary'))+
 (ed&&['role','cv'].includes(ed.mode)?editor():'')+
 `<section class="panel career-panel55">${sectionHead('我的岗位','这里放想找的方向，不放具体公司。')}${rs.length?rs.map(roleCard).join(''):no('先添加一个目标岗位，再给它关联一份简历。')}</section>`;
}
function resumesPage(){
 return pageHeader('简历','','▣',true,a('＋ 关联简历','cr-cv-new','','btn btn-primary'))+
 (ed?.mode==='cv'?editor():'')+`<section class="panel career-panel55">${sectionHead('简历库','按目标岗位找对应版本。')} ${cvs().map(r=>`<article class="career-card55"><div class="career-card-head55"><div>${cvLink(r)}<small>${esc(roleLabel(r))}</small></div>${actions(edit(r,'cr-cv-edit'),remove(r))}</div>${note(r.notes)}</article>`).join('')||no('暂无已关联的简历。')}</section>`;
}
function meetingCard(r){
 return `<article class="career-card55"><div class="career-card-head55"><div><h3>${esc(r.company||r.title)}</h3><small>${esc(roleLabel(r))}${r.listingTitle?' · '+esc(r.listingTitle):''}</small></div>${actions(edit(r,'cr-interview-edit'),remove(r))}</div>
 <p>${[r.date,r.appointmentTime,r.status].filter(Boolean).map(esc).join(' · ')}</p>${note(r.notes)}</article>`;
}
function meetingsPage(){
 const list=meetings().filter(r=>!byRole||r.roleId===byRole).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 return pageHeader('面试记录','','▣',true,actions(a('记投递','cr-interview-new','data-entry="已投递"','btn btn-soft btn-small'),a('＋ 记面试','cr-interview-new','','btn btn-primary')))+
 (ed&&['interview','legacy'].includes(ed.mode)?editor():'')+
 (!roles().length?`<section class="panel career-panel55">${no('记新面试前，先建立一个目标岗位。')}${a('去添加岗位','cr-role-new')}</section>`:'')+
 `<section class="panel career-panel55">${sectionHead('面试记录','先选自己要找的方向，再记公司。')}
 ${roles().length?label('按目标岗位查看',jSelect('careerFilter55',[['','全部岗位'],...roles().map(r=>[r.id,r.title])],byRole)):''}
 ${list.map(meetingCard).join('')||no('还没有这个方向的面试记录。')}</section>`+
 (oldJobs().length?`<details class="panel career-panel55"><summary>原投递与面试 · ${oldJobs().length} 条</summary><p class="section-sub">旧的公司投递和面试记录都在这里，不会变成目标岗位。</p>${oldJobs().map(r=>`<article class="career-card55"><div class="career-card-head55"><div><h3>${esc(r.company||r.title)}</h3><small>${esc(r.title)} · ${esc(r.status)}${r.interviewDate?' · '+esc(r.interviewDate):''}</small></div>${actions(edit(r,'cr-legacy-edit'),remove(r))}</div>${note(r.notes)}${(r.interviewRounds||[]).filter(x=>!x.deleted).map(x=>`<p>${esc(x.date)} · ${esc(x.round)}${x.notes?' · '+esc(x.notes):''}</p>`).join('')}</article>`).join('')}</details>`:'');
}
const oldPage=renderPage;
renderPage=function(){return hub()?rolePage():here('resume')?resumesPage():here('interviews')?meetingsPage():oldPage();};
const oldNav=openPage;
openPage=function(m,s){ed=null;return oldNav(m,s)};
const oldAction=actionHandler;
actionHandler=function(cmd,el){
 if(cmd==='quick-job'||cmd==='quick-add'&&hub())cmd='cr-role-new';
 if(cmd==='quick-add'&&here('resume'))cmd='cr-cv-new';
 if(cmd==='quick-add'&&here('interviews'))cmd='cr-interview-new';
 if(cmd==='wf-job-edit'&&el.closest('[data-home-widget],.compact-home')){
  const r=oldJobs().find(x=>x.id===el.dataset.value);if(r){openPage('career','interviews');ed={mode:'legacy',record:r};renderApp();return;}
 }
 if(!cmd.startsWith('cr-'))return oldAction(cmd,el);
 if(cmd==='cr-cancel'){ed=null;return renderApp();}
 const map={'cr-role-new':['role','jobs'],'cr-role-edit':['role','jobs'],'cr-cv-new':['cv','resume'],'cr-cv-edit':['cv','resume'],'cr-interview-new':['interview','interviews'],'cr-interview-edit':['interview','interviews'],'cr-legacy-edit':['legacy','interviews']};
 if(!Object.hasOwn(map,cmd))return;
 const [mode,s]=map[cmd],r=allRecords().find(x=>x.id===el.dataset.id&&!x.deleted);
 if(cmd.endsWith('-edit')&&!r)return;
 if((mode==='interview'||mode==='cv')&&!activeRoles().length&&!known(r?.roleId)){viewState09['career:jobs']='positions';openPage('career','jobs');ed={mode:'role'};renderApp();return showToast('先添加一个目标岗位。');}
 if(s==='jobs')viewState09['career:jobs']='positions';
 if(!(mode==='cv'&&hub())&&(!here(s)||s==='jobs'&&!hub()))openPage('career',s);
 ed={mode,record:r,roleId:el.dataset.role||'',entry:el.dataset.entry||''};renderApp();
 document.getElementById('career-editor55')?.scrollIntoView({block:'nearest'});
};
document.addEventListener('change',e=>{if(e.target.name==='careerFilter55'){byRole=e.target.value;renderApp();}});
document.addEventListener('submit',e=>{
 const f=e.target;if(f.id!=='career-form55'||!ed)return;e.preventDefault();
 const fd=new FormData(f),t=(k,n)=>heText(fd,k,n),role=known(t('role',200)),old=ed.record,mode=ed.mode;
 const title=t('title',160),company=t('company',120),date=heDate(fd.get('date')),url=t('url',2000),when=t('time',5);
 if(mode==='role'&&(!title||roles().some(x=>x.id!==old?.id&&x.title.toLowerCase()===title.toLowerCase())))return heError(f,'请填写一个未重复的目标岗位。');
 if(mode==='cv'&&(!role||!title||!safe(url)))return heError(f,'请选择目标岗位，并填写名称和有效链接。');
 if(mode==='interview'&&(!role||!company||!date||when&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(when)))return heError(f,'请选择目标岗位，填写公司和面试日期。');
 if(mode==='legacy'&&!company)return heError(f,'请填写公司名称。');
 const core={...old,id:old?.id||uid(),module:'career',createdAt:old?.createdAt||iso(),updatedAt:iso(),notes:t('notes',3000)};
 const roleRef={roleId:role?.id||'',roleName:role?.title||''};
 const r=mode==='role'?{...core,sub:'jobs',kind:'target-role',title,status:t('status',15)==='暂停'?'暂停':'目标',category:'目标岗位',date:old?.date||today(),done:false}:mode==='cv'?{...core,...roleRef,sub:'resume',kind:'resume',title,url,category:'简历',status:'已关联',date:old?.date||today(),done:false}:mode==='legacy'?{...core,...roleRef,title:title||old.title,company,interviewDate:date||'',status:t('status',24)}:{...core,...roleRef,sub:'interviews',kind:'role-interview',title:company+' · '+role.title,company,listingTitle:title,date,appliedDate:t('status',24)==='已投递'?date:(old?.appliedDate||''),appointmentTime:when,status:t('status',24),category:'面试',done:['已面试','待反馈','Offer','未通过','已取消'].includes(t('status',24))};
 if(!heCommit(r,old))return heError(f,'没有保存成功，原记录没有改。');
 if(mode==='interview'&&byRole&&byRole!==r.roleId)byRole=r.roleId;
 ed=null;renderApp();showToast('已保存');
});
const renderBefore=renderApp;
renderApp=function(){renderBefore();if(hub()||here('resume')||here('interviews'))document.querySelector('.top-quick-add')?.classList.add('capture-hide-generic');};
if(location.hostname==='mochi-workbench-studio.william-smit-6410.chatgpt.site'){
 const s=document.createElement('script');s.src='./private-career-resumes.js?v=55';s.onload=()=>{seedPrivate();renderApp()};document.head.append(s);
}
renderApp();
})();
