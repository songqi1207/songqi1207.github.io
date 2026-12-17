'use strict';
(() => {
const inDance=()=>current.module==='health'&&current.sub==='dance'&&new URL(location.href).searchParams.get('danceView')!=='classic';
const page=document.getElementById('page');
if(!page||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
const q=(root,sel)=>root.querySelector(sel);
const dateText=value=>value?value.slice(0,4)+' 年 '+Number(value.slice(5,7))+' 月 '+Number(value.slice(8,10))+' 日':'选择日期';
const chevron='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.4"/></svg>';
const calendar='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="3.5" y="5" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6.8 3.5v3m6.4-3v3m-9.5 2.5h12.6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.3"/></svg>';
const dateTitles={reviewDate:'下次复习',date:'练习日期',purchaseDate:'购买日期',startedOn:'开用日期',finishedOn:'用完日期',start:'计划开始日期',end:'计划结束日期'};
const selectTitles={style:'舞种',source:'来源',category:'分类',mastery:'掌握程度',intensity:'练习强度',status:'状态'};
const nativeIds=new WeakMap();
let sequence=0,active=null;
const el=(tag,attrs={},value)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(value!==undefined)e.textContent=value;return e;};
const dBtn=(text,action,attrs={})=>el('button',{type:'button','data-dp':action,...attrs},text);
const dlg=el('dialog',{class:'dpc-dialog','aria-labelledby':'dpc-title'});
document.body.append(dlg);
function niceLabel(input,isDate){if(input.dataset.dpcLabel)return input.dataset.dpcLabel;return isDate?(input.dataset.dtxReview?'下次复习':dateTitles[input.name]||'日期'):(selectTitles[input.name]||'请选择');}
function textFor(input){return input.type==='date'?dateText(input.value):(input.selectedOptions[0]?.textContent||'请选择');}
function sync(trigger,input){
 const v=q(trigger,'.dpc-value');if(v)v.textContent=textFor(input);
 trigger.setAttribute('aria-label',niceLabel(input,input.type==='date')+'：'+textFor(input));
 trigger.disabled=input.disabled;
}
function decorate(input){
 if(nativeIds.has(input)||input.multiple||input.disabled)return;
 const isDate=input.type==='date', shell=el('span',{class:'dpc-field'}), trigger=el('button',{type:'button',class:'dpc-trigger','aria-haspopup':'dialog','aria-expanded':'false'});
 trigger.innerHTML=(isDate?calendar:'')+'<span class="dpc-value"></span>'+chevron;
 input.before(shell);shell.append(trigger,input);input.classList.add('dpc-native');input.tabIndex=-1;input.setAttribute('aria-hidden','true');
 const val=input.dataset.dtxReview||input.name||String(++sequence);
 nativeIds.set(input,{trigger,val});
 sync(trigger,input);
 trigger.addEventListener('click',e=>{e.preventDefault();open(input,trigger,isDate);});
 input.addEventListener('input',()=>sync(trigger,input));
 input.addEventListener('change',()=>sync(trigger,input));
 input.addEventListener('invalid',()=>trigger.focus());
}
function recordControls(){
 for(const card of page.querySelectorAll('.special-detail12,.record-card')){
  const bar=q(card,'.record-actions');if(!bar||bar.dataset.dpcPolished)continue;
  const extras=[...bar.querySelectorAll('button')].filter(b=>['archive-record','delete-record','toggle-done'].includes(b.dataset.action));
  if(!extras.length)continue;bar.dataset.dpcPolished='true';
  const detail=el('details',{class:'dpc-record-menu'});detail.append(el('summary',{},'更多操作'));
  const commands=el('div',{class:'dpc-menu-actions'});commands.append(...extras);
  detail.append(commands);bar.append(detail);
 }
}
function enhance(){
 const on=inDance();if(page.classList.contains('dpc-dance')!==on)page.classList.toggle('dpc-dance',on);
 for(const input of page.querySelectorAll('[data-life25-date], #suppHistoryDate12, #suppPlanForm12 input[type=date], #suppPlanForm12 select'))decorate(input);
 if(!on)return;
 for(const input of page.querySelectorAll('input[type=date], #specialForm12 select:not([multiple]), .dance-record-filters select:not([multiple])'))decorate(input);
 recordControls();
}
new MutationObserver(enhance).observe(page,{childList:true,subtree:true});
enhance();
document.addEventListener('mochi-life25-picker',e=>{for(const input of e.detail.querySelectorAll('[data-life25-date]'))decorate(input);});
const pad=n=>String(n).padStart(2,'0');
const dayStamp=(y,m,d)=>String(y)+'-'+pad(m+1)+'-'+pad(d);
const split=s=>s.split('-').map(Number);
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T00:00:00Z'));
function allowed(s,input){return validDate(s)&&(!input.min||s>=input.min)&&(!input.max||s<=input.max)&&s>='1900-01-01'&&s<='2100-12-31';}
function clampDay(s,input){return input.min&&s<input.min?input.min:input.max&&s>input.max?input.max:s;}
function seeMonth(s){const [y,m]=split(s);active.y=y;active.m=m-1;}
function open(input,trigger,isDate){
 if(active)return;
 const start=isDate?clampDay(input.value||heDay(),input):'';
 active={input,trigger,isDate,picked:input.value,focusDay:start,optional:!input.required};
 if(isDate)seeMonth(start);
 trigger.setAttribute('aria-expanded','true');renderPanel();dlg.showModal();
 if(isDate)q(dlg,'[data-dp="day"][tabindex="0"]')?.focus();else q(dlg,'[aria-pressed="true"]')?.focus();
}
function closePanel(value,commit=false){
 const a=active;if(!a)return;
 active=null;a.trigger.setAttribute('aria-expanded','false');if(dlg.open)dlg.close();
 if(commit&&(value!==a.input.value)){
  a.input.value=value;
  a.input.dispatchEvent(new Event('input',{bubbles:true}));
  a.input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 if(a.trigger.isConnected)a.trigger.focus({preventScroll:true});
 else if(a.input.dataset.dtxReview){
  const next=[...page.querySelectorAll('[data-dtx-review]')].find(n=>n.dataset.dtxReview===a.input.dataset.dtxReview);
  q(next?.parentElement||page,'.dpc-trigger')?.focus({preventScroll:true});
 }
}
function renderPanel(){
 const a=active;if(!a)return;
 const header=el('div',{class:'dpc-head'});header.append(el('h2',{id:'dpc-title'},niceLabel(a.input,a.isDate)),dBtn('关闭','close',{class:'dpc-quiet'}));
 dlg.replaceChildren(header);
 if(!a.isDate){
  const list=el('div',{class:'dpc-options',role:'group','aria-label':niceLabel(a.input,false)});
  for(const option of a.input.options){const b=dBtn(option.textContent,'option',{'data-value':option.value,'aria-pressed':String(option.value===a.picked)});b.disabled=option.disabled||option.parentElement?.disabled;list.append(b);}
  dlg.append(list);return;
 }
 const {y,m,input}=a,today=heDay();
 const nav=el('div',{class:'dpc-nav'}),prev=dBtn('‹','prev',{'aria-label':'上个月'}),next=dBtn('›','next',{'aria-label':'下个月'});
 const thisMonth=dayStamp(y,m,1).slice(0,7),first=new Date(y,m,1,12),last=new Date(y,m+1,0,12).getDate();
 prev.disabled=y===1900&&m===0||!!input.min&&thisMonth<=input.min.slice(0,7);next.disabled=y===2100&&m===11||!!input.max&&thisMonth>=input.max.slice(0,7);
 nav.append(prev,el('strong',{'aria-live':'polite'},y+' 年 '+(m+1)+' 月'),next);
 const grid=el('div',{class:'dpc-grid',role:'group','aria-label':'选择日期'});
 '一二三四五六日'.split('').forEach(day=>grid.append(el('span',{class:'dpc-week','aria-hidden':'true'},day)));
 for(let i=0;i<(first.getDay()+6)%7;i++)grid.append(el('span',{'aria-hidden':'true'}));
 const fallback=Array.from({length:last},(_,i)=>dayStamp(y,m,i+1)).find(s=>allowed(s,input));
 const tabbable=a.focusDay?.slice(0,7)===thisMonth&&allowed(a.focusDay,input)?a.focusDay:fallback;
 for(let d=1;d<=last;d++){
  const s=dayStamp(y,m,d), attrs={'data-day':s,'aria-label':dateText(s),'aria-pressed':String(a.picked===s),tabindex:tabbable===s?'0':'-1'};
  if(s===today)attrs['aria-current']='date';
  const b=dBtn(String(d),'day',attrs);b.disabled=!allowed(s,input);grid.append(b);
 }
 const foot=el('div',{class:'dpc-footer'}),helper=el('div',{class:'dpc-date-tools'});
 const todayBtn=dBtn('今天','today',{class:'dpc-quiet'});todayBtn.disabled=!allowed(today,input);helper.append(todayBtn);
 if(a.optional)helper.append(dBtn('清除','clear',{class:'dpc-quiet'}));
 const ok=dBtn('确定','confirm',{class:'btn btn-primary'});ok.disabled=!(a.picked?allowed(a.picked,input):a.optional);
 foot.append(helper,el('span',{class:'dpc-selection','aria-live':'polite'},a.picked?dateText(a.picked):'尚未选择'),ok);
 dlg.append(nav,grid,foot);
}
function shiftMonth(offset){
 const a=active,d=new Date(a.y,a.m+offset,1,12),s=clampDay(dayStamp(d.getFullYear(),d.getMonth(),1),a.input);
 seeMonth(s);a.focusDay=s;renderPanel();
 (q(dlg,'[data-dp="'+(offset<0?'prev':'next')+'"]:not([disabled])')||q(dlg,'[data-dp="day"][tabindex="0"]'))?.focus();
}
dlg.addEventListener('click',e=>{
 if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel();return;}
 const b=e.target.closest('button[data-dp]');if(!b||b.disabled||!active)return;
 const a=active,k=b.dataset.dp;
 if(k==='close')return closePanel();
 if(k==='option')return closePanel(b.dataset.value,true);
 if(k==='confirm')return closePanel(a.picked,true);
 if(k==='prev'||k==='next')return shiftMonth(k==='prev'?-1:1);
 if(k==='clear'){a.picked='';renderPanel();q(dlg,'[data-dp=confirm]')?.focus();return;}
 if(k==='day'||k==='today'){
  a.picked=k==='today'?heDay():b.dataset.day;a.focusDay=a.picked;seeMonth(a.picked);renderPanel();q(dlg,'[data-dp="day"][tabindex="0"]')?.focus();
 }
});
dlg.addEventListener('keydown',e=>{
 const a=active,b=e.target.closest('[data-dp="day"]'),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
 if(!a?.isDate||!b||!delta)return;
 const [y,m,d]=split(b.dataset.day),next=new Date(y,m-1,d+delta,12),s=dayStamp(next.getFullYear(),next.getMonth(),next.getDate());
 e.preventDefault();if(!allowed(s,a.input))return;
 a.focusDay=s;seeMonth(s);renderPanel();q(dlg,'[data-dp="day"][tabindex="0"]')?.focus();
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closePanel();});
})();
