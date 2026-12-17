'use strict';
(() => {
const root=document.documentElement;
const mobile=matchMedia('(max-width:760px)');
const keyboardInput='textarea,input:is(:not([type]),[type=text],[type=search],[type=email],[type=tel],[type=url],[type=number],[type=password]),[contenteditable=true]';
const vv=window.visualViewport;
let raf=0, timers=[], fullHeight=vv?.height||window.innerHeight, width=window.innerWidth;
let keyboardSeen=false;
function focused(){
 const e=document.activeElement;
 return mobile.matches&&e instanceof HTMLElement&&e.matches(keyboardInput)&&!e.readOnly&&!e.disabled&&e.getAttribute('contenteditable')!=='false'?e:null;
}
function keepVisible(){
 raf=0;
 const e=focused();
 const top=vv?.offsetTop||0, height=vv?.height||window.innerHeight;
 const inset=Math.max(0,Math.round(window.innerHeight-height-top));
 if(window.innerWidth!==width){width=window.innerWidth;fullHeight=height;keyboardSeen=false;}
 const shrank=fullHeight-height>72||inset>72;
 if(shrank) keyboardSeen=true;
 // Show both bars again when a keyboard that was visible closes, even if the input retains focus.
 const editing=!!e&&(!keyboardSeen||shrank);
 root.classList.toggle('mochi-editing',editing);
 if(!editing){
  root.style.removeProperty('--mochi-keyboard-inset');
  if(!e&&!shrank){fullHeight=height;keyboardSeen=false;}
  return;
 }
 root.style.setProperty('--mochi-keyboard-inset',inset+'px');
 const dialog=e.closest('dialog[open]');
 const bounds=dialog?.getBoundingClientRect();
 const upper=Math.max(top+(bounds?16:26),(bounds?.top??top)+12);
 const lower=Math.min(top+height-30,(bounds?.bottom??top+height)-12);
 const rect=e.getBoundingClientRect();
 const group=(e.closest('label,.form-group')||e).getBoundingClientRect();
 const start=group.height<=lower-upper-12?Math.min(group.top,rect.top):rect.top;
 if(lower<=upper)return;
 // Move only as much as needed; pinning every lower field to the top creates a large empty tail.
 const fits=rect.bottom-start<=lower-upper;
 const delta=start<upper?start-upper:rect.bottom>lower?(fits?rect.bottom-lower:Math.max(0,start-upper)):0;
 if(Math.abs(delta)>1)(dialog||window).scrollBy({top:delta,behavior:'instant'});
}
function schedule(){if(!raf)raf=requestAnimationFrame(keepVisible);}
function onFocus(){
 timers.forEach(clearTimeout);
 if(!root.classList.contains('mochi-editing')&&fullHeight-(vv?.height||window.innerHeight)<72)keyboardSeen=false;
 schedule();
 timers=[120,300,560].map(wait=>setTimeout(schedule,wait));
}
document.addEventListener('focusin',onFocus);
document.addEventListener('focusout',schedule);
window.addEventListener('resize',schedule,{passive:true});
vv?.addEventListener('resize',schedule,{passive:true});
vv?.addEventListener('scroll',schedule,{passive:true});
})();
