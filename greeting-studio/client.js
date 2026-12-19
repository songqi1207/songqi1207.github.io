(function(){
'use strict';
const q=new URLSearchParams(location.search);
const templates={
 'secret-parcel':{title:'圣诞夜的秘密包裹',path:'../secret-parcel/',desc:'解丝带 · 撕纸 · 栗子邮差',image:'../secret-parcel/atelier.webp',media:true,signature:true},
 'winter-snowglobe':{title:'冬日水晶球',path:'../winter-snowglobe/',desc:'摇晃雪景 · 寻宝 · 记忆来信',image:'thumb-winter.webp',media:true},
 'starry-christmas':{title:'圣诞星际邮局',path:'../starry-christmas/',desc:'极光 · 星座 · 星铃 · 星空信件',image:'thumb-star.webp',media:true,signature:true},
 'magic-shadow':{title:'圣诞夜的魔法灯影馆',path:'../magic-shadow/',desc:'真实灯影 · 铜片 · 流金 · 手写来信',image:'../magic-shadow/atelier.webp',media:true,signature:true},
 'frost-branch-letter':{title:'霜枝来信',path:'../frost-branch-letter/',desc:'擦霜 · 循暖光 / 循星枝 · 纸景来信',image:'../frost-branch-letter/window.webp',media:true,signature:true}
};
const base=String(window.GREETING_API_BASE||'').replace(/\/$/,'');
async function request(path,options={}){if(!base)throw Error('短链接服务尚未上线，请稍后再试');let r;try{r=await fetch(base+path,{...options,cache:'no-store'})}catch{throw Error('无法连接制卡服务，请检查网络后重试')}let body;try{body=await r.json()}catch{throw Error('制卡服务返回异常')}if(!r.ok)throw Error(body.error||'操作失败');return body}
function load(template){const id=q.get('id');if(!id)return Promise.resolve(null);if(!/^[A-Za-z0-9_-]{16}$/.test(id))return Promise.reject(Error('贺卡链接无效'));return request('/cards/'+id).then(card=>{if(card.template!==template)throw Error('链接与贺卡模板不匹配');return card.config})}
function error(message){document.body.replaceChildren();const main=document.createElement('main');main.style.cssText='position:fixed;inset:0;display:grid;place-content:center;text-align:center;padding:30px;color:#493127;background:#fff5e4;font:16px/1.7 system-ui';const h=document.createElement('h2');h.textContent='暂时打不开这张贺卡';const p=document.createElement('p');p.textContent=message;const b=document.createElement('button');b.textContent='重新尝试';b.onclick=()=>location.reload();b.style.cssText='margin:12px auto;border:0;border-radius:24px;background:#9b2b40;color:white;padding:12px 24px;font:inherit';main.append(h,p,b);document.body.append(main)}
window.GreetingCards={base,templates,request,load,error,share(template,id){return new URL(templates[template].path+'?id='+id,location.href).href}};
})();

