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
function firTier(top,base,width){let left=[[0,top],[-width*.19,top-(top-base)*.35],[-width*.37,top-(top-base)*.47],[-width*.26,top-(top-base)*.48],[-width*.67,top-(top-base)*.70],[-width*.52,top-(top-base)*.73],[-width,base+.05],[-width*.69,base],[-width*.34,base+.035],[0,base-.025]];return [...left,...left.slice(1,-1).reverse().map(([x,y])=>[-x,y])]}
const tree=[star(0,1.05,.24),firTier(.91,.24,.43),firTier(.59,-.12,.64),firTier(.30,-.56,.82),poly([-.13,-.93],[.13,-.93],[.13,-.48],[-.13,-.48])];
const deer=[ell(-.25,-.1,.64,.36),ell(.41,.27,.23,.45),ell(.59,.59,.26,.16),ell(.77,.54,.19,.11),bar(-.63,-.27,-.73,-.93,.13),bar(-.32,-.27,-.3,-.96,.13),bar(.12,-.22,.20,-.94,.13),bar(.33,-.18,.47,-.93,.13),bar(-.8,-.08,-1.0,.12,.16),bar(.47,.69,.38,1.14,.1),bar(.65,.68,.75,1.10,.1),bar(.41,.92,.19,1.05,.09),bar(.73,.94,.94,1.10,.09),bar(.39,1.02,.53,1.18,.08),bar(.75,1.02,.66,1.2,.08)];
const village=[...house(-.65,-.72,.65,.69),...house(.11,-.72,.69,.87),...house(.78,-.72,.48,.55),poly([-.95,-.76],[.99,-.76],[1.03,-.91],[-1.05,-.91]),poly([-.13,.13],[-.13,.71],[.02,.71],[.02,.25]),star(.43,1,.13),ell(-.64,.75,.16,.16)];
const themes=[tree,deer,village],gold=['#9a582c','#d5a469','#b77639','#edbe7b','#7b431e','#dda45d','#b97e47'];
function partsFor(shapes){return shapes.map((p,i)=>{const z=Math.sin(i*5.37+.7)*1.3,w=.11+(i%3)*.015,k=(z-LZ)/(WZ-LZ),a=p.map(([x,y])=>[x*k,y*k,z+w]),b=p.map(([x,y])=>[x*k,y*k,z-w]);return{idx:i,faces:[a,b.slice().reverse(),...a.map((_,j)=>[a[j],b[j],b[(j+1)%a.length],a[(j+1)%a.length]])]}})}
function make(canvas,onWin,onActivity){
 const ctx=canvas.getContext('2d'),dial=document.getElementById('dial');
 const forms=[...tree,...village.map(p=>p.map(([x,y])=>[x*.56+.05,y*.47-1.12])),...deer.map(p=>p.map(([x,y])=>[x*.34+.87,y*.34-.48]))];
 const parts=partsFor(forms);let yaw=-1.0,active=false,won=false,raf=0,anim=0,drag=null,last=0,progress=0;
 function paint(){raf=0;if(!active)return;let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.65),W=r.width,H=r.height;if(!W||!H)return;let ww=Math.round(W*d),hh=Math.round(H*d);if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);
 let scale=Math.min(W*.205,H*.087),wx=W*.5,wy=H*.353,c=Math.cos(yaw),s=Math.sin(yaw);
 let path=new Path2D;for(const {faces} of parts){for(let f of faces){let p=f.map(v=>{let x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c,q=(WZ-LZ)/(z-LZ);return[wx+x*q*scale,wy-v[1]*q*scale]});let area=0;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)p.reverse();p.forEach((v,i)=>i?path.lineTo(...v):path.moveTo(...v));path.closePath()}}
 ctx.save();let light=ctx.createRadialGradient(wx,wy,0,wx,wy,scale*1.85);light.addColorStop(0,'#ffe1a455');light.addColorStop(.75,'#ffba5124');light.addColorStop(1,'transparent');ctx.fillStyle=light;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='multiply';ctx.filter='blur('+ (3.5+Math.abs(yaw)*3.5)+'px)';ctx.fillStyle='#69442a80';ctx.fill(path);ctx.filter='blur('+(0.75+Math.abs(yaw)*.85)+'px)';ctx.fillStyle='#40291fb3';ctx.fill(path);ctx.restore();
 // Both the projected shadow and the brass pieces use the same world transform.
 // Camera projection of the rotating miniature through the photographed glass chamber.
 const bw=Math.max(W,H*941/1672),bh=bw*1672/941,ox=(W-bw)/2,oy=(H-bh)/2;
 const cx=ox+bw*.5,cy=oy+bh*.685,rr=bw*.106,hr=bh*.061,unit=Math.min(rr*.73,hr*.66);
 ctx.save();ctx.beginPath();ctx.rect(cx-rr,oy+bh*.630,rr*2,bh*.121);ctx.clip();
 const sceneFaces=[];for(const {faces,idx} of parts){for(let k=0;k<faces.length;k++){let vs=faces[k].map(v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]);sceneFaces.push({vs,k,idx,z:vs.reduce((sum,v)=>sum+v[2],0)/vs.length})}}
 sceneFaces.sort((a,b)=>b.z-a.z);let baseY=oy+bh*.744,baseR=rr*.88;
 ctx.fillStyle='#39210eaa';ctx.beginPath();ctx.ellipse(cx,baseY+2,baseR,rr*.13,0,0,TAU);ctx.fill();
 const rim=ctx.createLinearGradient(0,baseY-5,0,baseY+5);rim.addColorStop(0,'#fff0b1');rim.addColorStop(.38,'#be803e');rim.addColorStop(.6,'#4d2b13');rim.addColorStop(1,'#d7a85d');ctx.fillStyle=rim;ctx.beginPath();ctx.ellipse(cx,baseY,baseR,rr*.1,0,0,TAU);ctx.fill();
 for(const {vs,k,idx,z} of sceneFaces){const pts=vs.map(v=>{let q=1/(1+.105*v[2]);return[cx+v[0]*unit*q,cy-v[1]*unit*q+v[2]*rr*.065]});ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();const g=ctx.createLinearGradient(cx-rr,cy-hr,cx+rr,cy+hr);let bright=.5+.5*Math.cos(yaw*2+idx*.52+z);g.addColorStop(0,k<2?'#fff0b4':'#a76a33');g.addColorStop(.30,k<2?'#d9a758':'#6c401c');g.addColorStop(.62,k<2?(bright>.5?'#edc078':'#99622e'):'#a66d33');g.addColorStop(1,'#774514');ctx.fillStyle=g;ctx.fill();if(k<2){ctx.strokeStyle='#ffe4a25e';ctx.lineWidth=.38;ctx.stroke()}}
 // Fine moving fan blades and axle highlights convey optical rotation in the lamp.
 let fanY=oy+bh*.638,fanR=rr*.79;for(let j=0;j<8;j++){let a=yaw+j*TAU/8,b=a+.25;ctx.beginPath();ctx.moveTo(cx,fanY);ctx.lineTo(cx+Math.cos(a)*fanR,fanY+Math.sin(a)*rr*.19);ctx.lineTo(cx+Math.cos(b)*fanR*.92,fanY+Math.sin(b)*rr*.19+1.6);ctx.closePath();ctx.fillStyle=j%2?'#e0b373':'#98602b';ctx.fill();ctx.strokeStyle='#ffe2a35c';ctx.lineWidth=.45;ctx.stroke()}
 let gleam=ctx.createLinearGradient(cx-rr,0,cx+rr,0);gleam.addColorStop(0,'#fff6db00');gleam.addColorStop(.12,'#fff6db16');gleam.addColorStop(.17,'#fff6db00');gleam.addColorStop(.85,'#fff6db00');gleam.addColorStop(.91,'#fff6db25');gleam.addColorStop(1,'#fff6db00');ctx.fillStyle=gleam;ctx.fillRect(cx-rr,oy+bh*.63,rr*2,bh*.12);ctx.restore();
 canvas.dataset.rotation=yaw.toFixed(3);dial.dataset.rotation=yaw.toFixed(3);
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
 function set(p){progress=clamp(p,0,1);yaw=-1*(1-progress);schedule();if(progress>=.76&&!won){snap()}}
 function snap(){if(!active||won)return;won=true;cancelAnimationFrame(anim);let from=yaw,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?40:520;function frame(t){if(!active)return;let a=clamp((t-start)/duration,0,1);yaw=from*(1-(1-Math.pow(1-a,3)));schedule();if(a<1)anim=requestAnimationFrame(frame);else{yaw=0;schedule();onWin(0)}}anim=requestAnimationFrame(frame)}
 function reset(){stop();active=true;won=false;yaw=-1;progress=0;schedule()}
 function guide(){snap()}
 function stop(){active=false;cancelAnimationFrame(anim);cancelAnimationFrame(raf);raf=anim=0;drag=null}
 function down(e){if(!active||won||drag||e.button>0)return;cancelAnimationFrame(anim);drag={id:e.pointerId,x:e.clientX,velocity:0,when:performance.now(),start:e.clientX};e.currentTarget.setPointerCapture(e.pointerId);onActivity()}
 function move(e){if(!drag||drag.id!==e.pointerId||won)return;let t=performance.now(),dx=e.clientX-drag.x,dt=Math.max(12,t-drag.when);if(Math.abs(dx)<.3)return;drag.velocity=.5*drag.velocity+.5*Math.abs(dx)/dt;drag.x=e.clientX;drag.when=t; // rotate toward alignment in either direction, short 55-85px swipe
 set(progress+Math.abs(dx)/Math.max(70,canvas.clientWidth*.22))}
 function up(e){if(!drag||drag.id!==e.pointerId)return;let v=drag.velocity,dx=Math.abs(drag.x-drag.start);drag=null;if(won)return;if(dx<4&&e.currentTarget===dial){set(progress+.32);return}let start=performance.now(),from=progress,extra=Math.min(.27,v*.18);function coast(t){if(!active||won)return;let a=clamp((t-start)/280,0,1);set(from+extra*(1-(1-a)**2));if(a<1&&!won)anim=requestAnimationFrame(coast)}anim=requestAnimationFrame(coast)}
 for(const node of [canvas,dial]){node.addEventListener('pointerdown',down);node.addEventListener('pointermove',move);node.addEventListener('pointerup',up);node.addEventListener('pointercancel',()=>drag=null);node.addEventListener('lostpointercapture',()=>drag=null);node.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();onActivity();set(progress+.3)}})}
 new ResizeObserver(schedule).observe(canvas);return{reset,guide,stop}
}
window.ShadowAtelier={make};
})();
