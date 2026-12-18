'use strict';
const $=s=>document.querySelector(s), box=$('#frame'), snow=$('#snow'), ctx=snow.getContext('2d');
const state={tx:0,ty:0,x:0,y:0,flat:false,tilt:false};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x)=>Math.max(-1,Math.min(1,x));
let pointer=null,origin=null,neutral=null,hasTilt=false,moved=false,manualUntil=0,entered=performance.now();
let seed=721;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const flakes=Array.from({length:31},()=>[rand(),rand(),rand()]);
function point(e){const r=box.getBoundingClientRect();state.tx=clamp((e.clientX-r.left-r.width/2)/(r.width*.4));state.ty=clamp((e.clientY-r.top-r.height/2)/(r.height*.4));}
box.addEventListener('pointerdown',e=>{if(state.flat&&!box.hasAttribute('data-custom-flat'))return;manualUntil=performance.now()+2400;pointer=e.pointerId;origin=[e.clientX,e.clientY,state.tx,state.ty];box.setPointerCapture(pointer);if(e.pointerType==='mouse')point(e);});
box.addEventListener('pointermove',e=>{if(state.flat&&!box.hasAttribute('data-custom-flat'))return;if(pointer!==null)manualUntil=performance.now()+2400;if(e.pointerType==='mouse'){point(e);return;}if(e.pointerId!==pointer||!origin)return;const r=box.getBoundingClientRect();state.tx=clamp(origin[2]+(e.clientX-origin[0])/(r.width*.36));state.ty=clamp(origin[3]+(e.clientY-origin[1])/(r.height*.43));});
for(const event of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(event,()=>{pointer=null;origin=null;});
box.addEventListener('keydown',e=>{
 const dir={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(!dir)return;e.preventDefault();state.tx=clamp(state.tx+dir[0]);state.ty=clamp(state.ty+dir[1]);
});
function setFlat(v){state.flat=v;box.toggleAttribute('data-flat',v);$('#depth').setAttribute('aria-pressed',String(!v));$('#flat').setAttribute('aria-pressed',String(v));$('#mode').textContent=v?'DEPTH OFF':'DEPTH ON';}
$('#depth').onclick=()=>setFlat(false);
$('#flat').onclick=()=>setFlat(true);
$('#reset').onclick=()=>{state.tx=state.ty=0;neutral=null;};
const motionHint=$('#motion-hint'), enableButton=$('#tilt');
const D=window.DeviceOrientationEvent,needsPermission=D&&typeof D.requestPermission==='function';
function setMotionHint(text){if(motionHint)motionHint.textContent=text}
function enableOrientation(){neutral=null;hasTilt=false;state.tilt=true;enableButton.setAttribute('aria-pressed','true');}
if(D&&!needsPermission)enableOrientation();
if(needsPermission){enableButton.hidden=false;enableButton.classList.add('permission-needed');enableButton.textContent='启用倾斜感应';}
else enableButton.hidden=true;
setTimeout(()=>{if(!hasTilt&&!needsPermission&&!state.flat)setMotionHint('轻轻摇晃手机 · 或左右拖动照片')},4000);
enableButton.onclick=async()=>{try{if(needsPermission&&await D.requestPermission()!=='granted')throw Error('denied');enableOrientation();enableButton.hidden=true;setMotionHint('轻轻摇晃你的手机')}catch{enableButton.hidden=true;setMotionHint('轻轻摇晃手机 · 或左右拖动照片')}};
window.addEventListener('deviceorientation',e=>{if(!state.tilt||e.gamma==null||e.beta==null)return;hasTilt=true;if(!neutral)neutral=[e.gamma,e.beta];const dx=e.gamma-neutral[0],dy=e.beta-neutral[1];if(Math.hypot(dx,dy)>4&&!moved){moved=true;window.dispatchEvent(new Event('parcel-photo-motion'))}if(pointer===null&&performance.now()>manualUntil){state.tx=clamp(dx/15);state.ty=clamp(dy/20);}});
function resize(){const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);snow.width=Math.floor(r.width*d);snow.height=Math.floor(r.height*d);}
new ResizeObserver(resize).observe(box);resize();
function draw(t){
 if(!hasTilt&&!calm&&(!state.flat||box.hasAttribute('data-custom-flat'))&&pointer===null&&performance.now()>manualUntil){const elapsed=(t-entered)/1000;state.tx=Math.sin(elapsed*1.15)*.35;state.ty=Math.sin(elapsed*.85)*.18;}
 const q=calm?1:.12;state.x+=(state.tx-state.x)*q;state.y+=(state.ty-state.y)*q;
 box.style.setProperty('--bx',(-state.x*1.25)+'%');box.style.setProperty('--by',(-state.y*.75)+'%');box.style.setProperty('--fx',(state.x*3.7)+'%');box.style.setProperty('--fy',(state.y*2.35)+'%');
 box.style.setProperty('--roll',(state.x*3.5)+'deg');box.style.setProperty('--pitch',(state.y*7)+'deg');box.style.setProperty('--yaw',(state.x*9)+'deg');
 box.style.setProperty('--glint',(state.x*24)+'%');
 const w=snow.width,h=snow.height;ctx.clearRect(0,0,w,h);
 if(!calm&&!state.flat){for(const [x,y,b] of flakes){
  const xx=(x+state.x*.11*b+.5*Math.sin(t/4700+x*8)*.03+1)%1, yy=(y+t*(.000027+.00007*b)+state.y*.07+1)%1;
  ctx.fillStyle='rgba(246,242,223,'+(.15+b*.62)+')';ctx.beginPath();ctx.arc(xx*w,yy*h,.45+b*b*2.4,0,Math.PI*2);ctx.fill();
 }}
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
