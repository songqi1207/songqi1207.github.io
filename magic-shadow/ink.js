
'use strict';
window.AtelierInk = function(canvas,msg,onWin){const context=canvas.getContext('2d',{alpha:false});
const W=164,H=106,N=W*H,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
canvas.width=W;canvas.height=H;
const show=context.createImageData(W,H),channels=Array.from({length:6},()=>new Float32Array(N));
let [r,b,g,u,v,hint]=channels, [nr,nb,ng,nu,nv]=Array.from({length:5},()=>new Float32Array(N));
const marks=new Set(), pointers=new Map();
let maxReveal=0,palette=0,last=0,energy=0,enabled=false,done=false,dropIndex=0;
const firstFrames=[[.26,.52,.2,1],[.6,.36,1,1],[.69,.66,2,.9],[.35,.64,0,.8]];const drops=[[.35,.46],[.48,.52],[.62,.42],[.54,.62],[.62,.64]];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));const lerp=(a,b,t)=>a+(b-a)*t;
for(let y=0;y<H;y++)for(let x=0;x<W;x++)hint[y*W+x]=Math.sin(x*.088+y*.029)*Math.sin(y*.21)*.63+Math.cos(x*.15-y*.096)*.31;
function touch(x,y){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=Math.floor(x/7)+i,cy=Math.floor(y/7)+j;if(cx>=3&&cx<=20&&cy>=3&&cy<=12)marks.add(cx+'|'+cy)}}
function bloom(x,y,dx,dy,p,m=1,trace=true){
 const R=clamp(8+m*5+Math.hypot(dx,dy)*.38,8,27);const col=[r,b,g][Math.round(p)];if(!col)return;
 for(let yy=Math.max(2,Math.floor(y-R));yy<=Math.min(H-3,Math.ceil(y+R));yy++){
  for(let xx=Math.max(2,Math.floor(x-R));xx<=Math.min(W-3,Math.ceil(x+R));xx++){
   const q=yy*W+xx,X=xx-x,Y=yy-y,L=Math.hypot(X,Y)/R;if(L>=1)continue;
   const s=(1-L)**2;const ang=Math.atan2(Y,X);const petals=.73+.20*Math.cos(4*ang+hint[q]*2.5)+.08*Math.sin(9*ang);
   col[q]=Math.min(3,col[q]+s*petals*1.46*m);
   const spin=(.18+.45*hint[q])*s;
   u[q]+=s*.6*dx-Y*spin;v[q]+=s*.6*dy+X*spin;
  }
 }
 if(trace)touch(x,y);
 energy=Math.max(energy,reduce?8:185);
}
function seed(){
 for(const a of [r,b,g,u,v,nr,nb,ng,nu,nv])a.fill(0);
 marks.clear();dropIndex=0;maxReveal=0;done=false;msg.setAttribute('aria-hidden','true');
 for(const [x,y,p,m] of firstFrames)bloom(W*x,H*y,2*(x-.5),6*(.47-y),Math.round(p),m,false);
 for(let j=0;j<20;j++){let t=j/19,a=t*Math.PI*2.4;let x=W*(.5+.36*Math.cos(a)*(.4+.5*t)),y=H*(.5+.37*Math.sin(a));bloom(x,y,-Math.sin(a)*5,Math.cos(a)*4,j%5===0?1:j%3===0?0:2,.75,false)}for(let i=0;i<15;i++)step();paint();
}
function advect(a,x,y,k,t,fade){
 const ix=Math.floor(x),iy=Math.floor(y),s=x-ix,o=y-iy,off=iy*W+ix;
 return (lerp(lerp(a[off],a[off+1],s),lerp(a[off+W],a[off+W+1],s),o)*(1-t)+t*(a[k-1]+a[k+1]+a[k-W]+a[k+W])*.25)*fade;
}
function step(){
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
 const k=j*W+i;
 const ex=clamp(i-.82*clamp(u[k],-13,13),1,W-2.01),ey=clamp(j-.82*clamp(v[k],-13,13),1,H-2.01);
 const pigment=r[k]+b[k]+g[k];
 nr[k]=advect(r,ex,ey,k,.14,.997);nb[k]=advect(b,ex,ey,k,.14,.997);ng[k]=advect(g,ex,ey,k,.14,.997);
 nu[k]=advect(u,ex,ey,k,.21,.913)+hint[k]*.04*pigment;
 nv[k]=advect(v,ex,ey,k,.21,.913)-hint[k]*.025*pigment;
 }
 [r,nr]=[nr,r];[b,nb]=[nb,b];[g,ng]=[ng,g];[u,nu]=[nu,u];[v,nv]=[nv,v];
}
function paint(){
 const pixels=show.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const k=y*W+x,C=k*4,c=r[k]+b[k]+g[k],vignette=Math.hypot((x-W/2)/W,(y-H/2)/H)*21+hint[k]*2;
 const R=255-vignette,G=242-vignette*1.4,B=216-vignette*1.7;
 const a=(1-Math.exp(-2.2*c))*Math.min(1,.92+(y/H)*.14), rim=Math.sqrt(Math.max(c,0))*hint[k]*10+Math.sin(x*1.7+y*2.4)*1.4; const d=Math.max(.001,c);
 pixels[C]=R*(1-a)+a*(156*r[k]+106*b[k]+235*g[k])/d+rim;
 pixels[C+1]=G*(1-a)+a*(103*r[k]+124*b[k]+181*g[k])/d+rim;
 pixels[C+2]=B*(1-a)+a*(51*r[k]+112*b[k]+72*g[k])/d+rim;
 pixels[C+3]=255;
 }
 context.putImageData(show,0,0);
 maxReveal=Math.max(maxReveal,Math.min(1,marks.size/49));
 const faded=clamp((maxReveal-.1)/.7,0,1);
 msg.style.opacity=faded;msg.style.transform='translateY('+(1-faded)*12+'px)';
 
 if(maxReveal>=1&&!done){done=true;msg.setAttribute('aria-hidden','false');onWin()}
}
function run(ts){requestAnimationFrame(run);if(document.hidden||!enabled||energy<1||ts-last<29)return;last=ts;energy--;step();paint()}
const point=e=>{const q=canvas.getBoundingClientRect();return {x:clamp((e.clientX-q.left)*W/q.width,2,W-3),y:clamp((e.clientY-q.top)*H/q.height,2,H-3)}};
canvas.addEventListener('pointerdown',e=>{if(!enabled||e.button>0)return;const p=point(e);pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);bloom(p.x,p.y,0,0,palette,1.2);if(reduce)paint()});
canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!enabled||!p)return;const n=point(e),dx=n.x-p.x,dy=n.y-p.y,D=Math.hypot(dx,dy),segments=Math.min(15,Math.ceil(D/4));if(D<.35)return;
 for(let i=1;i<=segments;i++){const t=i/segments;bloom(lerp(p.x,n.x,t),lerp(p.y,n.y,t),clamp(dx,-17,17),clamp(dy,-17,17),palette,.61);}
 pointers.set(e.pointerId,n);if(reduce)paint()
});
for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,event=>pointers.delete(event.pointerId));
requestAnimationFrame(run);
return {start(){enabled=true;seed()},stop(){enabled=false;pointers.clear()},assist(){if(!enabled||done)return;for(let i=0;i<3;i++){const [x,y]=drops[dropIndex++%drops.length];for(let j=-2;j<=2;j++)bloom(W*x+j*3,H*y+j*1.5,(j+1)*2,(2-j)*2,j%2?0:2,.86)}step();paint();},finish(){if(!enabled||done)return;for(let x=4;x<20;x++)for(let y=4;y<12;y++)marks.add(x+'|'+y);paint()}};
};

