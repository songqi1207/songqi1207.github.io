'use strict';
(() => {
let editing=null, showPurchased=false;
const items=()=>recordsFor('finance','shopping');
const currentShop=()=>current.module==='finance'&&current.sub==='shopping';
const button=(title,a,id='',primary=false)=>heBtn(title,a,id,primary?'btn btn-primary':'btn btn-soft btn-small');
function itemRow(r){
 const id=esc(r.id);
 const quantity=r.shoppingQuantity??r.quantity??'';
 return `<article class="capture-shop-row"><label class="capture-shop-check"><input class="check" type="checkbox" data-action="capture-buy" data-value="${id}" ${r.done?'checked':''}><span>${esc(r.title)}</span></label>
 <div class="capture-shop-edit">${quantity!==''?`<span class="pill">${esc(quantity)}</span>`:''}${button('编辑','capture-item-edit',r.id)}<button type="button" class="text-link" data-action="capture-item-delete" data-value="${id}" aria-label="删除：${esc(r.title)}">删除</button></div>
 ${r.notes?`<p>${esc(r.notes)}</p>`:''}
 ${r.done&&typeof window.mochiUseRow25==='function'?window.mochiUseRow25(r):''}
 ${editing===r.id?itemEditor(r):''}</article>`;
}
function itemEditor(r){
 return `<form id="capture-shopping-edit" class="he-form capture-shop-form">
 ${heInput(['title','商品名称','text'],r)}
 <label class="he-field"><span>数量（选填）</span><input type="text" class="field" name="quantity" value="${esc(r.shoppingQuantity??r.quantity??'')}" placeholder="例如 2 盒" maxlength="30"></label>
 ${heInput(['date','日期（可调整）','date'],r)}
 ${heInput(['notes','备注（选填）','textarea'],r)}
 <p class="he-error he-wide" role="alert"></p><div class="he-actions he-wide"><button class="btn btn-primary" type="submit">保存商品</button>${button('取消','capture-item-cancel')}</div>
 </form>`;
}
function shopping(){
 const rs=items(),pending=rs.filter(r=>!r.done),purchased=rs.filter(r=>r.done);
 return pageHeader('购物清单','','◇',true)+`<section class="panel route-shopping10">
 ${sectionHead('待购买 · '+pending.length+' 件','')}
 <form id="capture-shopping-add" class="quick-inline">
 <input required maxlength="120" class="field" name="title" aria-label="商品名称" placeholder="想买什么？" autocomplete="off"><button class="btn btn-primary" type="submit">添加商品</button><p class="he-error" role="alert"></p>
 </form>
 <div class="capture-shop-list">${pending.map(itemRow).join('')||'<p class="he-empty">没有待买的商品。</p>'}</div>
 <details class="capture-purchased" ${showPurchased?'open':''}><summary>已购买与使用 · ${purchased.length} 件</summary><div class="capture-shop-list">${purchased.map(itemRow).join('')||'<p class="he-empty">还没有已购物品。</p>'}</div><button class="btn btn-soft small-life-add" data-action="life-use-backfill">补记已购</button></details>
 </section>`;
}
const pageBefore=renderPage;
renderPage=function(){return currentShop()?shopping():pageBefore()};
const openBefore=openPage;
openPage=function(m,s){if(currentShop()&&!(m==='finance'&&s==='shopping')){editing=null;showPurchased=false;}return openBefore(m,s)};
const actionBefore=actionHandler;
actionHandler=function(a,el){
 const id=el.dataset.value;
 if(!currentShop()||!['capture-buy','capture-item-edit','capture-item-cancel','capture-item-delete'].includes(a))return actionBefore(a,el);
 if(a==='capture-item-cancel'){editing=null;return renderApp();}
 const r=items().find(r=>r.id===id);if(!r)return;
 if(a==='capture-item-delete'){
  showPurchased=!!document.querySelector('.capture-purchased[open]');if(editing===r.id)editing=null;
  return deleteRecord(r.id);
 }
 if(a==='capture-item-edit'){
  editing=r.id;showPurchased=r.done||!!document.querySelector('.capture-purchased[open]');renderApp();
  document.querySelector('#capture-shopping-edit [name=title]')?.focus({preventScroll:true});return;
 }
 showPurchased=!r.done||!!document.querySelector('.capture-purchased[open]');
 if(!heCommit({...r,done:!r.done,status:r.done?'待购买':'已购买',...(r.done?{}:{purchaseDate:r.purchaseDate||heDay()}),updatedAt:new Date().toISOString()},r)){el.checked=r.done;return showToast('未保存，商品状态没有修改');}
 if(editing===r.id)editing=null;
 renderApp();
};
document.addEventListener('submit',e=>{
 const f=e.target;if(!currentShop()||!['capture-shopping-add','capture-shopping-edit'].includes(f.id))return;e.preventDefault();
 const data=new FormData(f),title=heText(data,'title',120),edit=f.id==='capture-shopping-edit';
 if(!title){heError(f,'请输入商品名称。');return f.elements.title.focus();}
 const old=edit?items().find(r=>r.id===editing):null;if(edit&&!old)return heError(f,'找不到这条商品记录。');
 const now=new Date().toISOString();
 const r=old?{...old,title,shoppingQuantity:heText(data,'quantity',30),date:heDate(data.get('date'))||old.date||heDay(),notes:heText(data,'notes',5000),updatedAt:now}:
  {id:uid(),module:'finance',sub:'shopping',kind:'shopping',category:'购物清单',title,date:heDay(),status:'待购买',done:false,createdAt:now,updatedAt:now};
 if(!heCommit(r,old))return heError(f,'没能保存，请检查本机存储后再试。');
 showPurchased=!!document.querySelector('.capture-purchased[open]');editing=null;renderApp();
 if(!edit)document.querySelector('#capture-shopping-add [name=title]')?.focus({preventScroll:true});showToast(edit?'商品已更新':'已添加商品');
});
window.mochiKeepPurchased25=()=>{showPurchased=true;};
function openShopping(){if(location.hash==='#shopping')openPage('finance','shopping');}
window.addEventListener('hashchange',openShopping);openShopping();
const renderBefore=renderApp;
renderApp=function(){
 renderBefore();
 const top=document.querySelector('.top-quick-add');
 if(top)top.classList.toggle('capture-hide-generic',currentShop()||current.module==='life'&&current.sub==='house'||current.module==='health'&&current.sub==='dance');
 if(currentShop()){const title=document.querySelector('#page .page-head .page-title');if(title)title.textContent='购物清单';}
 if(current.module==='life'&&current.sub==='house'){const title=document.querySelector('#page .page-head .page-title');if(title)title.textContent='家庭事务';}
};
renderApp();
})();
