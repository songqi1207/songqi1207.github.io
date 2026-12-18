/* Adapted from Dot's curiosity-shadow experiment: back-project a target silhouette
   into closed solids at different depths, rotate in object space, cast every face
   onto the wall plane. No prerecorded shadow sprite. */
(()=>{'use strict';
const TAU=Math.PI*2,LZ=-9,WZ=2.65,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ell=(x,y,rx,ry,n=30)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i/n*TAU),y+ry*Math.sin(i/n*TAU)]);
const poly=(...p)=>p;
const bar=(x,y,X,Y,w)=>{const a=Math.atan2(Y-y,X-x),dx=Math.sin(a)*w/2,dy=Math.cos(a)*w/2;return [[x-dx,y+dy],[X-dx,Y+dy],[X+dx,Y-dy],[x+dx,y-dy]]};
const star=(x,y,r)=>Array.from({length:10},(_,i)=>{let a=Math.PI/2+i*Math.PI/5,t=i%2?r*.43:r;return[x+Math.cos(a)*t,y+Math.sin(a)*t]});
const house=(x,y,w,h)=>[poly([x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]),poly([x-w*.65,y+h-.06],[x,y+h+.42],[x+w*.65,y+h-.06])];
const tree=[star(0,1.05,.24),poly([-.43,.22],[0,.92],[.43,.22]),poly([-.64,-.12],[0,.59],[.64,-.12]),poly([-.82,-.56],[0,.30],[.82,-.56]),poly([-.13,-.93],[.13,-.93],[.13,-.48],[-.13,-.48])];
const deer=[ell(-.25,-.1,.64,.36),ell(.41,.27,.23,.45),ell(.59,.59,.26,.16),ell(.77,.54,.19,.11),bar(-.63,-.27,-.73,-.93,.13),bar(-.32,-.27,-.3,-.96,.13),bar(.12,-.22,.20,-.94,.13),bar(.33,-.18,.47,-.93,.13),bar(-.8,-.08,-1.0,.12,.16),bar(.47,.69,.38,1.14,.1),bar(.65,.68,.75,1.10,.1),bar(.41,.92,.19,1.05,.09),bar(.73,.94,.94,1.10,.09),bar(.39,1.02,.53,1.18,.08),bar(.75,1.02,.66,1.2,.08)];
const village=[...house(-.65,-.72,.65,.69),...house(.11,-.72,.69,.87),...house(.78,-.72,.48,.55),poly([-.95,-.76],[.99,-.76],[1.03,-.91],[-1.05,-.91]),poly([-.13,.13],[-.13,.71],[.02,.71],[.02,.25]),star(.43,1,.13),ell(-.64,.75,.16,.16)];
const themes=[tree,deer,village],gold=['#9a582c','#d5a469','#b77639','#edbe7b','#7b431e','#dda45d','#b97e47'];
function partsFor(shapes){return shapes.map((p,i)=>{const z=Math.sin(i*5.37+.7)*1.3,w=.11+(i%3)*.015,k=(z-LZ)/(WZ-LZ),a=p.map(([x,y])=>[x*k,y*k,z+w]),b=p.map(([x,y])=>[x*k,y*k,z-w]);return{idx:i,faces:[a,b.slice().reverse(),...a.map((_,j)=>[a[j],b[j],b[(j+1)%a.length],a[(j+1)%a.length]])]}})}
function make(canvas,onWin,onActivity){let ctx=canvas.getContext('2d'),parts=[],yaw=0,pitch=0,won=false,drag=null,settle=0,raf=0,tween=0,active=false,theme=0;
function shape(pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function spin(v){let c=Math.cos(yaw),s=Math.sin(yaw),t=Math.cos(pitch),u=Math.sin(pitch),x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c;return[x,v[1]*t-z*u,v[1]*u+z*t]}
function paint(){raf=0;if(!active)return;let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.7),W=r.width,H=r.height;if(!W||!H)return;if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);
let scale=Math.min(W*.255,H*.14),wx=W*.55,wy=H*.43,ox=W*.57,oy=H*.73,os=scale*.53;
const faces=parts.flatMap(({faces,idx})=>faces.map((vertices,k)=>{const xyz=vertices.map(spin);return{xyz,k,idx,z:xyz.reduce((a,v)=>a+v[2],0)/xyz.length}}));
let path=new Path2D;for(let f of faces){let p=f.xyz.map(v=>{let q=(WZ-LZ)/(v[2]-LZ);return[wx+v[0]*q*scale,wy-v[1]*q*scale]});let area=0;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)p.reverse();p.forEach((v,i)=>i?path.lineTo(...v):path.moveTo(...v));path.closePath()}
ctx.save();ctx.globalCompositeOperation='multiply';ctx.filter='blur(4px)';ctx.fillStyle='#512b38a8';ctx.fill(path);ctx.filter='blur(.65px)';ctx.fillStyle='#442b359e';ctx.fill(path);ctx.restore();
let g=ctx.createRadialGradient(ox,oy+scale*.80,0,ox,oy+scale*.8,scale*.85);g.addColorStop(0,'#1e0c07a4');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(ox,oy+scale*.73,scale*.78,scale*.16,0,0,TAU);ctx.fill();
const base=ctx.createLinearGradient(0,oy+scale*.49,0,oy+scale*.78);base.addColorStop(0,'#e8ba72');base.addColorStop(.35,'#916041');base.addColorStop(1,'#4e2f22');ctx.fillStyle=base;ctx.beginPath();ctx.ellipse(ox,oy+scale*.65,scale*.58,scale*.12,0,0,TAU);ctx.fill();ctx.fillStyle='#d7a269';ctx.beginPath();ctx.ellipse(ox,oy+scale*.62,scale*.57,scale*.075,0,0,TAU);ctx.fill();
faces.sort((a,b)=>b.z-a.z);ctx.save();ctx.shadowColor='#31120877';ctx.shadowBlur=1.8;for(const {xyz,k,idx} of faces){const p=xyz.map(v=>{let q=1/(1+.18*v[2]);return[ox+v[0]*os*q+v[2]*5,oy-v[1]*os*q+v[2]*3.8]});shape(p);let g=ctx.createLinearGradient(ox-scale*.4,oy-scale*.5,ox+scale*.4,oy+scale*.4);g.addColorStop(0,'#fff0b0');g.addColorStop(.29,k<2?gold[idx%gold.length]:'#815032');g.addColorStop(.57,k<2?'#d5a16d':'#623719');g.addColorStop(1,'#5f321c');ctx.fillStyle=g;ctx.fill();if(k<2){ctx.strokeStyle='#f7ca83a0';ctx.lineWidth=.65;ctx.stroke()}}ctx.restore()}
function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
function angles(y,x){yaw=clamp(y,-1.42,1.42);pitch=clamp(x,-.65,.65);let q=Math.hypot(yaw,pitch*1.26);if(q<.145&&!won&&!settle)settle=setTimeout(()=>{settle=0;if(active&&!won&&Math.hypot(yaw,pitch*1.26)<.145){won=true;yaw=pitch=0;schedule();onWin(theme)}},220);else if(q>=.145&&settle){clearTimeout(settle);settle=0}schedule()}
function reset(i){stop();theme=i;parts=partsFor(themes[i]);active=true;won=false;angles([-.82,.92,-.71][i],[.20,-.22,.28][i])}
function guide(){if(won||!active)return;cancelAnimationFrame(tween);let y=yaw,x=pitch,start=performance.now();function tick(t){let a=clamp((t-start)/520,0,1),k=a*a*(3-2*a);angles(y*(1-k),x*(1-k));if(a<1)tween=requestAnimationFrame(tick)}tween=requestAnimationFrame(tick)}
function stop(){active=false;clearTimeout(settle);settle=0;cancelAnimationFrame(tween);tween=0;cancelAnimationFrame(raf);raf=0;drag=null}
canvas.addEventListener('pointerdown',e=>{if(!active||won||drag||e.button>0)return;cancelAnimationFrame(tween);drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);onActivity()});
canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId||won)return;let r=canvas.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width,dy=(e.clientY-drag.y)/r.height;drag.x=e.clientX;drag.y=e.clientY;angles(yaw+dx*3.8,pitch+dy*2.6)});
for(let k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(drag?.id===e.pointerId)drag=null});
canvas.addEventListener('keydown',e=>{let dir={ArrowLeft:[-.11,0],ArrowRight:[.11,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(dir){e.preventDefault();onActivity();angles(yaw+dir[0],pitch+dir[1])}});
new ResizeObserver(schedule).observe(canvas);return{reset,guide,stop}}
window.ShadowAtelier={make};
})();
