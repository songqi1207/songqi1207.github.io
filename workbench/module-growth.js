'use strict';
(() => {
const dated=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const rules={
 sport:['运动','当天完成爬坡、健身或练舞 +5；每天最多一次。'],
 english:['英语','完成当天的雅思主任务 +5；每天最多一次。'],
 finance:['财务','每月按实际存下的金额计，每满 ¥100 加 1 分。']
};
const perLevel=20;
function signals(){
 const sport=recordsFor('health').filter(r=>r.done&&(r.sub==='fitness'&&['workout','checkin'].includes(r.kind)||r.sub==='dance'&&['practice','checkin','conditioning'].includes(r.kind))).map(r=>[r.date,'record:'+r.id]);
 for(const [day,done] of Object.entries(state.dailyIncline||{}))if(done===true)sport.push([day,'incline:'+day]);
 for(const [day,sets] of Object.entries(state.danceFundamentals?.days||{}))if(Object.values(sets||{}).some(group=>Object.values(group||{}).some(n=>Number(n)>0)))sport.push([day,'dance:'+day]);
 const english=(window.mochiEnglishCompletionDays?.()||[]).map(day=>[day,'study:'+day]);
 return {sport,english};
}
function freshGrowth(){
 const day=heDay(),s=signals();
 return {started:day,previousXp:Math.max(0,Number(state.petXp)||0),baseline:{sport:s.sport.filter(x=>x[0]===day).map(x=>x[1]),english:s.english.filter(x=>x[0]===day).map(x=>x[1])},savings:{}};
}
function scores(){
 const data=state.moduleGrowth49,s=signals(),day=heDay();
 if(!dated(data?.started))return {sport:0,english:0,finance:0};
 const points=k=>{
  const old=new Set(data.baseline?.[k]||[]);
  return new Set(s[k].filter(([d,key])=>dated(d)&&d>=data.started&&d<=day&&(d!==data.started||!old.has(key))).map(x=>x[0])).size*5;
 };
 const month=day.slice(0,7);
 const finance=Object.entries(data.savings||{}).filter(([m,amount])=>/^\d{4}-\d{2}$/.test(m)&&m>=data.started.slice(0,7)&&m<=month&&Number.isFinite(amount)&&amount>=0).reduce((sum,[,amount])=>sum+Math.floor(amount/100),0);
 return {sport:points('sport'),english:points('english'),finance};
}
function paintXp(){state.petXp=Object.values(scores()).reduce((a,b)=>a+b,0);}
const originalSave=saveState;
saveState=function(){
 if(!dated(state.moduleGrowth49?.started))state.moduleGrowth49=freshGrowth();
 paintXp();return originalSave();
};
const beforeGrowthApp=renderApp;
renderApp=function(){paintXp();return beforeGrowthApp();};
const beforeGrowthPet=renderPet;
renderPet=function(){
 const s=scores(),month=heDay().slice(0,7),currentSavings=state.moduleGrowth49?.savings?.[month];
 const view='<section class="module-growth49" aria-label="模块成长"><h3>模块成长</h3><div class="growth-grid49">'+Object.entries(rules).map(([k,[name,rule]])=>'<div class="growth-item49"><strong>'+name+'</strong><small>Lv.'+(Math.floor(s[k]/perLevel)+1)+' · '+s[k]+' 分</small><progress aria-label="'+name+'升级进度" value="'+s[k]%perLevel+'" max="'+perLevel+'"></progress><p>'+rule+'</p></div>').join('')+'</div><details><summary>登记本月实际存下的钱</summary><form id="savingsForm49"><label for="savingsInput49">'+esc(month)+' 月净存金额（元）</label><div><input class="field" id="savingsInput49" name="amount" type="number" inputmode="decimal" min="0" max="100000000" step="0.01" required value="'+(Number.isFinite(currentSavings)?currentSavings:'')+'" placeholder="例如 500"><button type="submit" class="btn btn-soft btn-small">'+(Number.isFinite(currentSavings)?'保存修改':'保存')+'</button>'+(Number.isFinite(currentSavings)?'<button type="button" data-action="remove-savings49" class="text-link">删除</button>':'')+'</div><p>填这个月实际存下的总额；改金额会重算，不会重复加分。</p></form></details></section>';
 return beforeGrowthPet().replace('</section><div class="grid two"',view+'</section><div class="grid two"');
};
const previousGrowthAction=actionHandler;
actionHandler=function(action,el){
 if(action==='remove-savings49'){
  const bucket=state.moduleGrowth49,month=heDay().slice(0,7),prev=bucket?.savings||{};
  if(!Object.hasOwn(prev,month))return;
  const next={...prev};delete next[month];bucket.savings=next;
  if(!saveState()){bucket.savings=prev;paintXp();return showToast('未保存，记录仍保留');}
  renderApp();showToast('本月存款记录已删除，财务积分已重算');return;
 }
 if(action==='pet-feed'||action==='pet-play'){
  state.petMood=action==='pet-feed'?'满足':'开心';saveState();renderApp();
  showToast(action==='pet-feed'?'麻薯吃饱啦':'麻薯玩得很开心');
  return;
 }
 return previousGrowthAction(action,el);
};
document.addEventListener('submit',e=>{
 const f=e.target;if(f?.id!=='savingsForm49')return;e.preventDefault();
 const amount=Number(new FormData(f).get('amount'));
 if(!Number.isFinite(amount)||amount<0||amount>100000000)return;
 const bucket=state.moduleGrowth49,old=bucket.savings,month=heDay().slice(0,7);
 bucket.savings={...old,[month]:Math.round(amount*100)/100};
 if(!saveState()){bucket.savings=old;paintXp();return showToast('没能保存月存金额');}
 renderApp();showToast('本月存款和财务积分已更新');
});
if(!dated(state.moduleGrowth49?.started))saveState();
renderApp();
})();
