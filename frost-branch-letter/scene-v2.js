/* One illustrated world, gesture-driven optics and particle choreography. */
window.FrostScene=(()=>{
'use strict';
const $=id=>document.getElementById(id),card=$('card'),tree=$('treeStage'),magic=$('magicStage'),tc=tree.getContext('2d'),mc=magic.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const img=new Image();img.src='tree.webp';let cleared=null, w=1,h=1,dpr=1, sway=0, target=0, picked=false, mode='', lit=[], blooms=[], particles=[], trail=[], pointer=null, guideMap={}, frame=0, finalStart=0, name='', finalTargets=[], last=0;
function size(){w=card.clientWidth;h=card.clientHeight;dpr=Math.min(1.65,devicePixelRatio||1);for(let [c,g] of [[tree,tc],[magic,mc]]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0)}}
new ResizeObserver(size).observe(card);size();
function bounds(){let hh=Math.min(h*.79,w*1400/788),ww=hh*788/1400;return{x:(w-ww)/2,y:h*.12+(h*.80-hh)/2,w:ww,h:hh}}
function xy(a,b){let q=bounds();return{x:q.x+a*q.w,y:q.y+b*q.h}}
function pickPos(){return xy(.829,.641)}
function branchPos(){return xy(.735,.57)}
function treeNodes(){return [[.23,.46],[.64,.31],[.76,.52]].map(p=>xy(...p))}
function wisps(){let t=performance.now()*.001;return [[.22,.64],[.36,.52],[.60,.40],[.80,.52],[.69,.67]].map(([x,y],i)=>({x:x*w+Math.sin(t*1.1+i*2.1)*6,y:y*h+Math.cos(t*.9+i*2)*8}))}
function stars(){return [[.77,.59],[.89,.43],[.73,.28],[.50,.20]].map(([x,y])=>({x:x*w,y:y*h}))}
function nodes(){return mode==='trace'?treeNodes():mode==='wisps'?wisps():stars()}
function reset(m=''){mode=m;lit=[];trail=[];pointer=null;particles=[];finalStart=0}
function showTree(v=true){tree.hidden=!v;target=0;sway=0;blooms=[]; if(v){picked=false;drawTree()}}
function removeBerry(){picked=true;drawTree()}
function loadCleared(){if(cleared||!img.complete||!img.naturalWidth)return;let c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;let g=c.getContext('2d');g.drawImage(img,0,0);/* Select the red pigment inside the tiny fruit region; preserve surrounding branch pixels. */
let x=Math.round(c.width*.792),y=Math.round(c.height*.618),bw=Math.round(c.width*.077),bh=Math.round(c.height*.049);let a=g.getImageData(x,y,bw,bh),v=a.data;
for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){let k=(j*bw+i)*4,r=v[k],gr=v[k+1],b=v[k+2];if(r>gr*1.19&&r>b*1.10&&r-gr>17){let alpha=Math.min(1,(r-gr-17)/22);v[k]=r*(1-alpha)+232*alpha;v[k+1]=gr*(1-alpha)+225*alpha;v[k+2]=b*(1-alpha)+216*alpha}}
g.putImageData(a,x,y);cleared=c}
img.onload=()=>{loadCleared();drawTree()};
function drawTree(){if(tree.hidden||!img.complete||!img.naturalWidth)return;let q=bounds(),source=picked?(cleared||img):img;tc.clearRect(0,0,w,h);tc.save();tc.beginPath();tc.rect(q.x,q.y,q.w,q.h);tc.clip();
let rows=50,sh=source.height/rows,dh=q.h/rows;for(let i=0;i<rows;i++){let t=(i+.5)/rows,offset=sway*Math.exp(-Math.pow((t-.61)/.19,2))*Math.sin(t*Math.PI);tc.drawImage(source,0,i*sh,source.width,sh+1,q.x+offset,q.y+i*dh,q.w,dh+1)}tc.restore();
tc.save();tc.globalCompositeOperation='destination-in';let gx=tc.createLinearGradient(q.x,0,q.x+q.w,0);gx.addColorStop(0,'#fff0');gx.addColorStop(.075,'#fff');gx.addColorStop(.925,'#fff');gx.addColorStop(1,'#fff0');tc.fillStyle=gx;tc.fillRect(0,0,w,h);let gy=tc.createLinearGradient(0,q.y,0,q.y+q.h);gy.addColorStop(0,'#fff0');gy.addColorStop(.07,'#fff');gy.addColorStop(.93,'#fff');gy.addColorStop(1,'#fff0');tc.fillStyle=gy;tc.fillRect(0,0,w,h);tc.restore()}
function burst(x,y,count=32,color='gold'){for(let i=0;i<count;i++){let a=Math.random()*Math.PI*2,s=.3+Math.random()*3.5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:.7+Math.random()*.9,size:.7+Math.random()*2.5,color})}}
function setMode(m){reset(m)}
function hit(x,y){pointer={x,y};trail.push({x,y,life:1});if(trail.length>40)trail.shift();let list=nodes(),i=list.findIndex((p,i)=>!lit.includes(i)&&Math.hypot(x-p.x,y-p.y)<Math.max(34,w*.105));if(i>=0){lit.push(i);if(mode==='trace')blooms.push(i);if(mode==='wisps')for(let j=0;j<9;j++){let p=list[i];particles.push({x:p.x,y:p.y,vx:0,vy:0,life:1.2,size:1.4+Math.random()*2,seek:true,color:'gold'})}else burst(list[i].x,list[i].y,28);return{added:true,done:lit.length===list.length,count:lit.length}}return{added:false,done:lit.length===list.length,count:lit.length}}
function autoHit(){let i=nodes().findIndex((_,i)=>!lit.includes(i));if(i<0)return {done:true};let p=nodes()[i];return hit(p.x,p.y)}
function glow(g,x,y,r,c='255,218,140'){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'rgba('+c+',.85)');a.addColorStop(.18,'rgba('+c+',.38)');a.addColorStop(1,'rgba('+c+',0)');g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function facet(g,x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.31,-r*.22);g.lineTo(0,r*.55);g.lineTo(-r*.31,-r*.22);g.closePath();let a=g.createLinearGradient(-r*.3,0,r*.3,0);a.addColorStop(0,'#faf7e7');a.addColorStop(.45,'#ddd4be');a.addColorStop(.5,'#fffefa');a.addColorStop(1,'#a5b3b6');g.fillStyle=a;g.fill();g.strokeStyle='#fff';g.lineWidth=.6;g.stroke();g.restore()}
function drawNodes(t){let g=mc;if(!tree.hidden)for(const i of blooms){let p=treeNodes()[i];glow(g,p.x,p.y,26,'255,217,139');for(let j=0;j<6;j++)facet(g,p.x,p.y,9+j%2*3,j*Math.PI/3+.2)}if(!['trace','wisps','star-trace'].includes(mode))return;let ns=nodes();for(let i=0;i<ns.length;i++){let p=ns[i],on=lit.includes(i),pulse=.5+.5*Math.sin(t*.004+i);
if(on&&mode==='wisps')continue;if(on){glow(g,p.x,p.y,34,'255,215,125');for(let j=0;j<6;j++)facet(g,p.x,p.y,11+j%2*3,j*Math.PI/3+.2);continue}
g.save();g.strokeStyle='rgba(166,111,46,'+(.48+pulse*.36)+')';g.lineWidth=1.2;g.beginPath();g.arc(p.x,p.y,10+pulse*6,0,Math.PI*2);g.stroke();g.restore();glow(g,p.x,p.y,24);g.fillStyle='#fff9d8';g.beginPath();g.arc(p.x,p.y,3.2,0,Math.PI*2);g.fill();}
if(lit.length>1&&mode!=='wisps'){g.save();g.strokeStyle='#e4bb68';g.shadowColor='#ffe8ad';g.shadowBlur=12;g.lineWidth=1.4;g.beginPath();lit.forEach((i,j)=>{let p=ns[i];j?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.stroke();g.restore()}}
function startFinal(n){mode='final';name=n;finalStart=performance.now();finalTargets=[];let c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h*.38);let g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let size=w*.15;g.font='700 '+size+'px sans-serif';g.fillText('圣诞快乐',w/2,c.height*.30);g.font='700 '+Math.min(w*.13,(w-36)/Math.max(2,[...n].length))+'px sans-serif';g.fillText(n,w/2,c.height*.71);let a=g.getImageData(0,0,c.width,c.height).data;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(a[(y*c.width+x)*4+3]>100)finalTargets.push({x,y:y+h*.20});}
const fpts=Array.from({length:1950},(_,i)=>({u:Math.random(),v:Math.random(),p:Math.random(),k:Math.random()}));
function finalDraw(t){if(mode!=='final')return;let e=(t-finalStart)/1000, g=mc, treeT=Math.min(1,e/2.3),m=Math.min(1,Math.max(0,(e-3.2)/1.55));for(let i=0;i<fpts.length;i++){let p=fpts[i],y=h*.22+p.v*h*.45,rad=(p.v+.02)*(w*.39)*(i%3===0?.70:1),a=p.u*Math.PI*2+p.v*27+t*.0007*(1-m),x=w*.5+Math.cos(a)*rad,z=Math.sin(a);let ox=w*.5+Math.cos(p.u*6.28)*w*.65,oy=h*.80+p.p*h*.28;x=ox+(x-ox)*treeT;y=oy+(y-oy)*treeT;if(m>0&&finalTargets.length){let q=finalTargets[i%finalTargets.length];x+=(q.x-x)*m;y+=(q.y-y)*m}g.globalAlpha=(.35+p.k*.65)*Math.min(1,treeT+.2);g.fillStyle=i%16===0&&m<.3?'#e25b48':i%3===0?'#ffd181':'#fff8dc';g.beginPath();g.arc(x,y,(.85+p.k*1.4)*(1+z*.14*(1-m)),0,Math.PI*2);g.fill()}g.globalAlpha=1;if(e<3.2)glow(g,w*.5,h*.22,33);}
function tick(t){requestAnimationFrame(tick);if(document.hidden)return;let dt=Math.min(2,(t-last)/16.67||1);last=t;if(!tree.hidden){sway+=(target-sway)*.11;if(Math.abs(sway-target)>.08||frame++%24===0)drawTree()}
mc.clearRect(0,0,w,h);drawNodes(t);if(trail.length){mc.save();mc.lineCap='round';for(let i=1;i<trail.length;i++){let p=trail[i],l=trail[i-1];mc.globalAlpha=p.life*.64;mc.lineWidth=2.3;mc.strokeStyle='#c59a54';mc.beginPath();mc.moveTo(l.x,l.y);mc.lineTo(p.x,p.y);mc.stroke();p.life-=.025*dt}mc.restore();trail=trail.filter(p=>p.life>0)}
for(let p of particles){p.life-=.019*dt;if(p.seek){p.vx+=(w*.5-p.x)*.006*dt;p.vy+=(h*.79-p.y)*.006*dt;p.vx*=.92;p.vy*=.92;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.022*dt;if(p.life<=0)continue;mc.globalAlpha=Math.min(1,p.life);facet(mc,p.x,p.y,p.size*2,t*.001+p.x);mc.globalAlpha=1}particles=particles.filter(p=>p.life>0);finalDraw(t)}
requestAnimationFrame(tick);
function remember(i){let p=treeNodes()[i];if(!p)return;if(!blooms.includes(i))blooms.push(i);burst(p.x,p.y,28)}
return {remember,size,showTree,removeBerry,treeNodes,wisps,stars,branchPos,pickPos,setMode,hit,autoHit,burst,reset,startFinal,sway(v){target=v;drawTree()},snapshot(){return tree.toDataURL('image/png')},get mode(){return mode}};
})();
