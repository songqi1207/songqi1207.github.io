'use strict';
const $=id=>document.getElementById(id), stage=$('stage'),canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false}),hint=$('hint'),range=$('scrub'),go=$('go'),someone=$('someone'),end=$('end'),music=$('music'),rm=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2, cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),mix=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=cl(t);return t*t*(3-2*t)}, lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>a.map(x=>x/(Math.hypot(...a)||1));
let seed=4829; const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const c=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')', colors=(a,b,t)=>c(...lerp(a,b,cl(t)));
let W=380,H=490,dpr=1,phase='street',amount=0,pointer=null,start=0,anim=0,lightName='',muted=false,ac=null,notes=new Set(),dots=[],sources=[],luma=[];
someone.value=(new URLSearchParams(location.search).get('to')||'').slice(0,12);
const houses=[], trees=[], geometry=[], floor=[], snow=[], background=[], decorative=[];
const Q=(p,style,out=geometry)=>out.push({p,style});
function quad(a,b,d,e,style,out){Q([a,b,d,e],style,out)}
const sideCold=[[46,54,75],[65,68,89],[63,62,85],[52,64,85]];
const sideWarm=[[137,81,76],[145,107,88],[117,82,91],[112,122,107]];
const wall=(idx,d)=>({a:sideCold[idx].map(v=>v*d),b:sideWarm[idx].map(v=>v*d)});
const snowface=(d=1)=>({a:[124,144,174].map(v=>v*d),b:[174,173,190].map(v=>v*d)});
const roof=d=>({a:[51,61,84].map(v=>v*d),b:[81,71,88].map(v=>v*d)});
const outlines={a:[86,101,128],b:[154,127,123]};
function cabin(x,z,w,depth,h,r,idx,facade){
const a=x-w/2,b=x+w/2,f=z-depth/2,g=z+depth/2,rb=Math.min(w,depth)*.32, ridge=h+r;houses.push({x,z,h:r+h});
const v=[[a,0,f],[b,0,f],[b,0,g],[a,0,g],[a,h,f],[b,h,f],[b,h,g],[a,h,g]], shade=[.79,.68,.71,.77];
for(let j=0;j<4;j++){const k=(j+1)%4;quad(v[j],v[k],v[k+4],v[j+4],wall(idx,shade[j]));}
const ra=a-.24,rr=b+.24,rf=f-.28,rg=g+.28,h2=h+.13, rt=[x,ridge,rf], ru=[x,ridge,rg];
Q([[a,h,f],[b,h,f],[x,ridge,f]],wall(idx,.8));Q([[a,h,g],[b,h,g],[x,ridge,g]],wall(idx,.68));
quad([ra,h2,rf],[ra,h2,rg],ru,rt,snowface(.82));quad(rt,ru,[rr,h2,rg],[rr,h2,rf],snowface());
for(let s of [-1,1]){const xx=s<0?ra:rr;
quad([xx,h2-.23,rf],[xx,h2-.23,rg],[xx,h2,rg],[xx,h2,rf],roof(1));
for(let j=0;j<4;j++){const tt=.3+j*.16,y=h2+(ridge-h2)*tt,px=mix(xx,x,tt);
quad([px,y+.025,rf],[px,y+.025,rg],[px+s*.042,y-.023,rg],[px+s*.042,y-.023,rf],snowface(s<0?.76:.9));}}
const cz=z+depth*.19,cx=x+(x>0?.38:-.38),dh=ridge+1.06;
quad([cx-.18,ridge-.42,cz-.2],[cx+.18,ridge-.42,cz-.2],[cx+.18,dh,cz-.2],[cx-.18,dh,cz-.2],roof(.79));
quad([cx+.18,ridge-.42,cz-.2],[cx+.18,ridge-.42,cz+.2],[cx+.18,dh,cz+.2],[cx+.18,dh,cz-.2],roof(1.12));
quad([cx-.25,dh,cz-.25],[cx+.25,dh,cz-.25],[cx+.25,dh,cz+.25],[cx-.25,dh,cz+.25],snowface());
const xw=x<0?b+.022:a-.022, zf=f-.022, levels=1+(h>3.1?1:0);
function windowRect(coord,u,y,side,wi,he){
 const q=(r,t)=>side?[coord,t,r]:[r,t,coord];
 const off=side?(x<0?.016:-.016):-.016;
 const q2=(r,t)=>side?[coord+off,t,r]:[r,t,coord+off];
 const l=u-wi/2,rr=u+wi/2,dd=y-he/2,ee=y+he/2;
 quad(q(l-.09,dd-.1),q(rr+.09,dd-.1),q(rr+.09,ee+.1),q(l-.09,ee+.1),{a:[41,50,72],b:[67,48,61]});
 const id=sources.length; sources.push(q2(u,y));
 quad(q2(l,dd),q2(rr,dd),q2(rr,ee),q2(l,ee),{window:id});
 for(let t of [-1,1]){const p=mix(l,rr,t===1?.02:.98);decorative.push({p:q2(p,ee),p2:q2(p,dd),color:'rgba(100,61,62,.64)'});}
 decorative.push({p:q2(u,ee),p2:q2(u,dd),color:'rgba(90,55,61,.62)'},{p:q2(l,y),p2:q2(rr,y),color:'rgba(90,55,61,.58)'});
}
for(let i=0;i<levels;i++){const yy=1.3+i*1.48;for(let j of [.27,.68])windowRect(xw,mix(f,g,j),yy,true,.57,.78);windowRect(zf,x-w*.21,yy,false,.58,.8);if(i>0)windowRect(zf,x+w*.2,yy,false,.56,.74)}
const door=x+w*.23;quad([door-.33,.03,zf],[door+.33,.03,zf],[door+.33,1.41,zf],[door-.33,1.41,zf],roof(.76));Q([[door-.39,1.44,zf-.25],[door+.39,1.44,zf-.25],[door+.48,1.57,zf],[door-.48,1.57,zf]],snowface(.85));
}
for(let j=0;j<10;j++){const z=j*5.05+1.7;for(let s of [-1,1]){const w=2.65+rand()*.9,d=2.9+rand()*1.02,h=2.7+rand()*2.25;cabin(s*(4.2+rand()*.45+w/2),z+(s===1?.76:0),w,d,h,.71+rand()*.9,(j+(s===1?2:0))%4,s);if(j>1)cabin(s*(10.7+rand()*3),z-1.5,2.9,3.9,3+rand()*2.6,1+j%2*.6,(j+1)%4,s);}}
for(let j=-1;j<16;j++){const z=j*4.5;for(let s of [-1,1]){quad([s*3.85,.07,z],[s*4.18,.08,z],[s*4.18,.08,z+4.5],[s*3.85,.07,z+4.5],snowface(.72),floor);for(let i=0;i<8;i++){const x=s*(3.16+rand()*.44),t=z+rand()*4.5;quad([x,.061,t],[x+.17,.061,t+.04],[x+.12,.061,t+.18],[x-.11,.061,t+.11],{a:[113,126,151],b:[137,129,141]},floor);}}}
for(let j=0;j<7;j++){for(let s of [-1,1]){const z=2+j*7.55+(s===1?1.6:0),x=3.57*s;trees.push({x,z,lamp:true});}}
for(let j=0;j<158;j++){let z=-8+rand()*119,x=(12+rand()*37)*(rand()<.5?-1:1);trees.push({x,z,h:2.4+rand()*5.4});}
const treeZ=53.4,treeH=8.55;trees.push({x:0,z:treeZ,h:treeH,main:true});
for(let i=0;i<12;i++){const a=i/12*TAU,rad=1.7+rand()*1.5,x=Math.cos(a)*rad,z=treeZ+Math.sin(a)*rad,ww=.37+rand()*.31,y=.24+rand()*.67;const colors=[[141,63,87],[209,142,89],[81,126,119],[172,94,112]], col=colors[i%4], gift=(v)=>({a:[79,86,111].map(q=>q*v),b:col.map(q=>q*v)});quad([x,0,z],[x+ww,0,z],[x+ww,y,z],[x,y,z],gift(.85));quad([x,y,z],[x+ww,y,z],[x+ww,y,z+ww],[x,y,z+ww],gift(1.16));quad([x+ww,0,z],[x+ww,0,z+ww],[x+ww,y,z+ww],[x+ww,y,z],gift(.7));quad([x+.45*ww,.004,z-.003],[x+.57*ww,.004,z-.003],[x+.57*ww,y,z-.003],[x+.45*ww,y,z-.003],{a:[127,142,161],b:[235,193,129]});}
for(let i=0;i<180;i++)snow.push([rand(),rand(),.35+rand()*1.45,rand(),rand()]);
for(let i=0;i<111;i++)background.push([rand(),rand()*.54,.33+rand()*1.08,rand()]);
const spline=(p0,p1,p2,p3,t)=>p1.map((p,i)=>.5*((2*p)+(-p0[i]+p2[i])*t+(2*p0[i]-5*p+4*p2[i]-p3[i])*t*t+(-p0[i]+3*p-3*p2[i]+p3[i])*t*t*t));
const shots=[
 [0,[0,2.44,-5.75],[0,3.52,29],0],
 [.10,[0,2.8,1],[.25,3.41,29],0],
 [.29,[-.15,4.9,22],[.2,4.2,50],-.012],
 [.47,[1.5,8.5,40.2],[0,4.6,treeZ],-.025],
 [.60,[10.9,10.85,46.6],[0,4.56,treeZ],.038],
 [.70,[10.6,12.45,61.4],[-.25,4.85,52.4],.038],
 [.80,[1.8,17,67.7],[0,4.4,41.6],-.031],
 [1,[0,22.4,72.8],[0,4.3,40],0]
];
function pose(t){let i=0;while(i<shots.length-2&&t>shots[i+1][0])i++;const j=i+1,k=shots.length-1,a=shots[i],b=shots[j],u=cl((t-a[0])/(b[0]-a[0])),inter=n=>spline(shots[Math.max(0,i-1)][n],a[n],b[n],shots[Math.min(k,j+1)][n],u);return [inter(1),inter(2),mix(a[3],b[3],smooth(u))]}
function camera(t,override){
 const [pos,target,roll]=override||pose(t),fw=unit(sub(target,pos)),right=unit(cross([0,1,0],fw)),up=unit(cross(fw,right)),cr=Math.cos(roll),sr=Math.sin(roll),ru=right.map((v,i)=>v*cr+up[i]*sr),uu=up.map((v,i)=>v*cr-right[i]*sr);
 const len=W*(W/H>.88?1.32:1.24);
 return {pos,cam(p){const d=sub(p,pos);return [dot(d,ru),dot(d,uu),dot(d,fw)]},project(v){return [W*.5+v[0]*len/v[2],H*.462-v[1]*len/v[2],v[2]]},len}
}
function glow(x,y,r,inner,outer){if(r<.2||!Number.isFinite(x+y+r)||r>H*2)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function strokeline(xa,ya,xb,yb,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(xa,ya);ctx.lineTo(xb,yb);ctx.stroke()}
function ball(x,y,r,f){if(r<=0||!Number.isFinite(x+y+r))return;ctx.beginPath();ctx.fillStyle=f;ctx.arc(x,y,r,0,TAU);ctx.fill()}
function polygon(p,f){ctx.beginPath();ctx.moveTo(...p[0].slice(0,2));for(let i=1;i<p.length;i++)ctx.lineTo(...p[i].slice(0,2));ctx.closePath();ctx.fillStyle=f;ctx.fill()}
function clipped(p,view){const src=p.map(view.cam),out=[],near=.55;for(let i=0;i<src.length;i++){const a=src[i],b=src[(i+1)%src.length],av=a[2]>=near,bv=b[2]>=near;if(av)out.push(a);if(av!==bv)out.push(lerp(a,b,(near-a[2])/(b[2]-a[2])))}return out.map(view.project)}
function peek(p,v){const d=v.cam(p);return d[2]>.65?v.project(d):null}
function sky(warm,t){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,warm?'#1e1834':'#101a2e');g.addColorStop(.38,warm?'#483047':'#2f3c55');g.addColorStop(.68,warm?'#7c5366':'#52627b');g.addColorStop(1,warm?'#1e1b2d':'#19263a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const xx=W*(.73-.30*t), yy=H*(.18-.08*t);
 glow(xx,yy,W*.28,warm?'#ffe2af37':'#c8d7fa24','#fff0bc00');ball(xx,yy,Math.max(9,W*.036),warm?'#f8dfb5':'#e4e4ee');ball(xx+W*.021,yy-W*.013,W*.031,warm?'#2c203c':'#1f2a3e');
 for(const [x,y,r,v] of background){ball(((x+t*.17)%1)*W,y*H,r,'rgba(255,231,207,'+(.13+v*.66)+')')}
}
const pineBranches=[],pineOrnaments=[];{
 let noise=37155;const n=()=>((noise=(Math.imul(1664525,noise)+1013904223)>>>0)/4294967296);
 for(let tier=0;tier<15;tier++){
  const fy=1.03+tier*.454, max=2.82*Math.pow(cl(1-fy/8.67),.9),count=8+(tier<9?4:2), offset=n()*TAU;
  for(let k=0;k<count;k++){
   const a=k/count*TAU+offset+n()*.21,len=max*(.75+n()*.36), y=fy+n()*.31, angle=a+(n()-.5)*.15, sag=.16+n()*.28, sx=Math.cos(angle),sz=Math.sin(angle);
   const anchor=[sx*.055,y+.31,treeZ+sz*.055], tip=[sx*len,y-sag,treeZ+sz*len], sprays=[];
   for(let i=1;i<=6;i++){
    const u=i/7,sign=i%2?1:-1, spread=len*(.25+.08*n())*(1-u*.55)*sign, xx=sx*len*u,zz=sz*len*u;
    const ax=xx-sz*spread,az=zz+sx*spread;
    sprays.push({start:[xx,y+.28*(1-u)-sag*u,treeZ+zz],end:[ax+sx*len*.115,y+.07-sag*u+(n()-.6)*.33,treeZ+az+sz*len*.115],weight:(.17+n()*.10)*(1-u*.6)});
   }
   pineBranches.push({anchor,tip,sprays,snow:n()>.30,shade:n()});
   if(k%2===0)pineOrnaments.push({p:[sx*len*.865,y-sag-.13,treeZ+sz*len*.865],type:n()>.79?'red':'light',r:.032+n()*.031,i:k+tier*6});
  }
 }
}
function finePine(v,warm,ms,p,q){
 const ww=v.len*2.9/p[2], d=p[2];if(ww<5)return;
 const bloom=warm?'rgba(255,182,91,.18)':'rgba(154,174,213,.14)';
 strokeline(p[0],p[1],q[0],q[1],warm?'#60424c':'#384659',cl(ww*.066,1,8));
 const branches=[];
 for(const b of pineBranches){
  const a=peek(b.anchor,v),z=peek(b.tip,v);if(a&&z)branches.push({depth:(a[2]+z[2])/2,a,z,b});
 }
 branches.sort((a,b)=>b.depth-a.depth);windWire(v,true,ms);
 function spray(a,z,r,shade,snow){
  const [ax,ay]=a,[tx,ty]=z,dx=tx-ax,dy=ty-ay,l=Math.max(1,Math.hypot(dx,dy)),ux=-dy/l,uy=dx/l;
  if(l<2)return;
  const grad=ctx.createLinearGradient(ax,ay-r,tx,ty+r);
  grad.addColorStop(0,warm?'#0b2729':'#192d41');grad.addColorStop(.48,warm?colors([23,52,46],[48,82,61],shade):colors([32,50,69],[59,84,104],shade));grad.addColorStop(1,warm?'#38574b':'#425972');
  ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(ax,ay);
  for(let j=1;j<=6;j++){const u=j/7,f=(.85-(u-.35)**2)*r,alt=j%2?1:.61;ctx.lineTo(ax+dx*u+ux*f*alt,ay+dy*u+uy*f*alt);}
  ctx.lineTo(tx,ty);
  for(let j=6;j>=1;j--){const u=j/7,f=(.85-(u-.35)**2)*r,alt=j%2?.61:1;ctx.lineTo(ax+dx*u-ux*f*alt,ay+dy*u-uy*f*alt);}
  ctx.closePath();ctx.fill();
  if(snow&&l>3){
   const snowGlow=ctx.createLinearGradient(ax,ay,tx,ty);
   snowGlow.addColorStop(0,'#d5e1ed17');snowGlow.addColorStop(.54,warm?'#e7e5ee89':'#dfedff8e');snowGlow.addColorStop(1,warm?'#ffecc996':'#dce9fa8c');
   ctx.strokeStyle=snowGlow;ctx.lineWidth=cl(r*.30,.67,3.9);ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(mix(ax,tx,.26),mix(ay,ty,.26)-r*.34);
   ctx.quadraticCurveTo(mix(ax,tx,.6),mix(ay,ty,.6)-r*.58,tx-.025*dx,ty-.08*r);ctx.stroke();
  }
 }
 for(const {depth,a,z,b} of branches){
   const r=cl(v.len*.228/depth,.64,11.4);
   spray(a,z,r,b.shade,b.snow);
   if(ww>22)for(const s of b.sprays){const sa=peek(s.start,v),sz=peek(s.end,v);if(sa&&sz)spray(sa,sz,Math.max(.48,r*s.weight*2.15),b.shade,b.snow&&s.weight>.16);}
 }
 const lights=pineOrnaments.map(o=>[peek(o.p,v),o]).filter(x=>x[0]).sort((a,b)=>b[0][2]-a[0][2]);
 for(const [[x,y,z],o] of lights){const r=cl(v.len*o.r/z,.45,2.2),front=z<d+.6;if(!front&&ww<32)continue;
  if(o.type==='red'){if(!warm)continue;const rr=r*2.18;ball(x,y,rr,'#6a283d');ball(x+.14*rr,y+.12*rr,.8*rr,'#a84257');ball(x-.29*rr,y-.37*rr,.31*rr,'#f5bdac');strokeline(x,y-rr,x,y-rr*1.43,'#ae8b63',.53);}
  else {const a=.72+.18*Math.sin(ms*.0022+o.i*2);if(warm&&front)glow(x,y,r*5.4,'rgba(255,173,93,'+a*.39+')','#ffad5800');ball(x,y,r,warm?(o.i%11===0?'#ffb6ac':'#fff0bc'):'#a6b8cc');}
 }
 windWire(v,false,ms);
 const [x,y]=q,r=cl(ww*.09,3,14);
 if(warm&&(phase!=='wrap'||wrapDoneAt)){glow(x,y,r*9,'rgba(255,195,115,.34)','#df844400');glow(x,y,r*4,'#ffda7da1','#ffb45600');}
 else glow(x,y,r*4,bloom,'#c1d6ff00');
 const points=[];for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,l=j%2?r*.37:r;points.push([x+Math.cos(a)*l,y+Math.sin(a)*l]);}
 polygon(points,warm&&(phase!=='wrap'||wrapDoneAt)?'#fff2c4':'#c3d1e4');
}

function pine(item,view,warm,t,ms){
 const p=peek([item.x,0,item.z],view),q=peek([item.x,item.h||4,item.z],view);if(!p||!q)return;const [x,y,d]=p,[tx,ty]=q,b=y-ty;if(b<3||x< -b||x>W+b)return;if(item.main){finePine(view,warm,ms,p,q);return;}
 if(item.lamp){const tip=peek([item.x,2.7,item.z],view);if(!tip)return;strokeline(x,y,tip[0],tip[1],warm?'#584450':'#37435c',cl(view.len*.087/d,.8,10));const r=cl(view.len*.125/d,.65,8);if(warm)glow(tip[0],tip[1],r*9,'#ffbf74a1','#fd946000');ball(tip[0],tip[1],r,warm?'#ffe0a5':'#9fadc5');return}
 const ww=cl(view.len*(item.main?3.03:1.15)/d,1,W*.9);
 strokeline(x,y,tx,ty+b*.61,warm?'#594456':'#34425b',Math.max(1,ww*.094));
 for(let k=6;k>=0;k--){const a=k/7,lx=mix(tx,x,a),ly=ty+b*a,w=ww*(.12+.88*a),bottom=ly+b*.29;
 const cg=ctx.createLinearGradient(lx-w,ly,lx+w,bottom);cg.addColorStop(0,warm?(item.main?'#24433e':'#343d52'):'#33495b');cg.addColorStop(.53,warm?(item.main?'#31524a':'#414e5e'):'#485a72');cg.addColorStop(1,warm?'#182735':'#25354e');ctx.beginPath();ctx.moveTo(lx,ly-b*.085);ctx.quadraticCurveTo(lx+w*.34,bottom-b*.095,lx+w,bottom-b*.045);ctx.quadraticCurveTo(lx+w*.46,bottom+b*.05,lx,bottom+b*.058);ctx.quadraticCurveTo(lx-w*.44,bottom+b*.044,lx-w,bottom-b*.045);ctx.quadraticCurveTo(lx-w*.31,bottom-b*.098,lx,ly-b*.085);ctx.fillStyle=cg;ctx.fill();
 if(item.main){ctx.strokeStyle=warm?'#c5b4ba54':'#dae9fc5c';ctx.lineWidth=Math.max(1,ww*.010);ctx.stroke();let lx2=lx,ly2=ly+b*.12;ctx.beginPath();ctx.moveTo(lx2-w*.79,ly2+b*.073);ctx.quadraticCurveTo(lx2-w*.05,ly2+b*.225,lx2+w*.77,ly2+b*.058);ctx.lineWidth=Math.max(.65,ww*.009);ctx.strokeStyle=warm?'#f2bc7767':'#9caabc59';ctx.stroke();
 for(let j=0;j<6+k*2;j++){const u=j/(5+k*2),xx=lx2+mix(-.79,.77,u)*w,yy=ly2+b*(.073+Math.sin(u*Math.PI)*.07-.015*u),r=cl(ww*.015,.42,3),tw=.67+.33*Math.sin(j*2+k+ms*.003);if(warm)glow(xx,yy,r*5,'rgba(255,173,83,'+tw*.62+')','#ffb46600');ball(xx,yy,r,warm?(j%5?'#ffdfa7':'#ffa5ab'):'#bcc8db');}}
 }
 if(item.main){if(warm)glow(tx,ty,ww*.42,'#ffd886b8','#ffaf6200');const r=Math.max(4,ww*.12),points=[];for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,l=j%2?r*.39:r;points.push([tx+Math.cos(a)*l,ty+Math.sin(a)*l]);}polygon(points,warm?'#fff1b8':'#c5d2e5');}
}
let draws=0;
function renderWorld(t,warm,ms,override){const v=camera(t,override);draws++;
 sky(warm,t);
 const ground=[[-140,-.18,-35],[140,-.18,-35],[140,-.18,140],[-140,-.18,140]];const base=clipped(ground,v);
 const gg=ctx.createLinearGradient(0,H*.23,0,H);gg.addColorStop(0,warm?'#6d536d':'#63718b');gg.addColorStop(1,warm?'#36354f':'#394b66');if(base.length>2)polygon(base,gg);
 const road=[[-3.73,.04,-14],[3.73,.04,-14],[3.73,.04,71],[-3.73,.04,71]],rd=clipped(road,v);
 const rg=ctx.createLinearGradient(0,H*.24,0,H);rg.addColorStop(0,warm?'#745b71':'#62708a');rg.addColorStop(1,warm?'#514656':'#45546e');if(rd.length>2)polygon(rd,rg);
 for(const f of floor){const p=clipped(f.p,v);if(p.length>2)polygon(p,colors(f.style.a,f.style.b,warm?1:0));}
 const list=[];
 for(const f of geometry){const mid=f.p.reduce((a,b)=>a.map((n,i)=>n+b[i]/f.p.length),[0,0,0]),d=v.cam(mid)[2];if(d<-3)continue;const p=clipped(f.p,v);if(p.length>2&&!p.every(q=>q[0]<-2)&&!p.every(q=>q[0]>W+2)&&!p.every(q=>q[1]<-2)&&!p.every(q=>q[1]>H+2))list.push({d,f,p});}
 for(const p of trees){const d=v.cam([p.x,0,p.z])[2];if(d>.9)list.push({d,tree:p});}
 for(const w of decorative){const p=peek(w.p,v),q=peek(w.p2,v);if(p&&q)list.push({d:(p[2]+q[2])/2-.045,w,p,q});}
 list.sort((a,b)=>b.d-a.d);
 for(const item of list){if(item.tree){pine(item.tree,v,warm,t,ms);continue}if(item.w){const {p,q,w}=item;strokeline(p[0],p[1],q[0],q[1],warm?w.color:'#657087',cl(v.len*.026/item.d,.45,4));continue}
 const f=item.f.style;if(f.window!==undefined){const l=peek(sources[f.window],v),burn=warm?(.82+.18*Math.sin(f.window*1.03)):0; if(l&&warm)glow(l[0],l[1],cl(v.len*.77/l[2],2,58),'rgba(255,176,96,'+burn*.45+')','#ff975900');polygon(item.p,colors([86,104,133],[255,210+f.window%5*5,124+f.window%7*6],burn));}else{const fog=cl(item.d/187,0,.33);const col=lerp(warm?f.b:f.a,warm?[130,107,133]:[111,128,153],fog);polygon(item.p,c(...col));}}
 return v;
}
function flakes(ms,t){for(const [x,y,r,a,b] of snow){const xx=((x+.02+ms*.000019*(a-.37)+t*.23)%1+1)%1,yy=(y+ms*.000027*(a+.35))%1,sz=r*(1+b*.63),op=.20+b*.48;if(t<.72&&t>.04&&r>1.25)strokeline(xx*W,yy*H,xx*W-2.6*r,yy*H-6.5*r,'rgba(248,230,224,'+op*.62+')',sz*.63);else ball(xx*W,yy*H,sz,'rgba(255,239,228,'+op+')')}}
function initSound(){if(muted)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac||=new A();ac.resume().catch(()=>{})}catch{}}
let master=null;
function tone(freq,volume=.13){if(muted||!ac)return;const t=ac.currentTime;if(!master){master=ac.createGain();master.connect(ac.destination)}master.gain.value=1;
for(const [i,k] of [1,2.01,3.01].entries()){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq*k;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume/(1+i*2.8),t+.019);g.gain.exponentialRampToValueAtTime(.0001,t+1.6-i*.3);o.connect(g).connect(master);o.start(t);o.stop(t+1.65-i*.3)}}
function textSeed(name){
 const mask=document.createElement('canvas');mask.width=525;mask.height=118;const m=mask.getContext('2d',{willReadFrequently:true});m.fillStyle='#fff';m.textAlign='center';m.textBaseline='middle';let font=88;do{m.font='700 '+font+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';font-=2}while(m.measureText(name).width>489&&font>20);m.fillText(name,262.5,60);
 const data=m.getImageData(0,0,525,118).data, out=[];
 const step=font>53?5:4;
 for(let y=11;y<108;y+=step)for(let x=15;x<510;x+=step){if(data[(y*525+x)*4+3]>115){const idx=(out.length*17+9)%sources.length;out.push({x:(x+rand()*1.9)/525,y:(y+rand()*1.6)/118,dy:rand(),scale:.47+rand()*.8,hue:rand(),src:sources[idx]})}}
 if(out.length>940){const stride=out.length/940;return Array.from({length:940},(_,i)=>out[Math.floor(stride*i)])}return out;
}
function nameLights(v,t,ms){
 if(t<.692)return;
 const time=cl((t-.692)/.26),tone=smooth((t-.74)/.2);
 const gradient=ctx.createLinearGradient(0,H*.13,0,H*.62);gradient.addColorStop(0,'#1b122f00');gradient.addColorStop(.43,'rgba(28,19,46,'+tone*.86+')');gradient.addColorStop(.72,'rgba(28,19,46,'+tone*.67+')');gradient.addColorStop(1,'#1b122f00');ctx.fillStyle=gradient;ctx.fillRect(0,H*.13,W,H*.49);
 const hw=W*.88,hh=hw*118/525,top=H*.272-hh/2;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const a of dots){const target=[(W-hw)/2+a.x*hw,top+a.y*hh], from=peek(a.src,v),p=from? [cl(from[0],-W*.18,W*1.18),cl(from[1],H*.21,H*1.2)] : [a.src[0]<0?W*.07:W*.93,H*(.67+a.dy*.16)];const u=smooth((time-a.dy*.24)/(.72+a.dy*.03));if(u<=0)continue;
 const x=mix(p[0],target[0],u)+Math.sin(u*Math.PI)*(a.dy-.5)*W*.52,y=mix(p[1],target[1],u)-Math.sin(u*Math.PI)*H*(.11+a.dy*.21),r=Math.max(.72,hw/525*2.07)*a.scale,k=(.78+Math.sin(ms*.002+a.dy*90)*.2)*cl(time*4);
 if(r>1.22&&a.hue>.91)glow(x,y,r*5,'rgba(255,176,112,'+k*.65+')','#ffa17800');
 if(u<.89&&a.hue<.23)strokeline(x,y,x+(p[0]-target[0])*.06,y+5,'rgba(255,195,129,'+k*.32+')',Math.max(.55,r*.55));
 ball(x,y,r,'rgba(255,'+(a.hue<.29?'191,120,':'229,168,')+k+')');}
 ctx.restore();
}
function flightLight(v,t,ms){
 if(t>.79||t<.015)return;
 const loc=t<.40?[Math.sin(t*28)*.64,2.8+t*5,mix(2,treeZ-2,cl(t/.40))]:[Math.cos(mix(-Math.PI/2,Math.PI*.68,cl((t-.4)/.39)))*5.7,7.6+Math.sin(t*17)*1.4,treeZ+Math.sin(mix(-Math.PI/2,Math.PI*.68,cl((t-.4)/.39)))*6.24];
 const at=peek(loc,v);if(!at)return;const [x,y,d]=at,r=cl(v.len*.18/d,1.8,8);ctx.save();ctx.globalCompositeOperation='screen';glow(x,y,r*7,'#ffdf9894','#e99a4a00');ball(x,y,r*.65,'#fff0c6');for(let i=0;i<21;i++){const f=i/20,a=i*1.7+t*5,dx=Math.cos(a)*r*f*4,dy=Math.sin(a)*r*f*3+r*f*2;ball(x+dx,y+dy,r*(1-f)*.55,'rgba(255,211,159,'+(.78*(1-f))+')')}ctx.restore();
}
const brushCache={};let wake=[],hot=null,hotId=0,litCells=new Set(),travel=0,brushRaf=0,exposure=0,finishedStroke=false,flightFade=0,focusEpoch=performance.now(),focusStart=0,openingFrame=0,focusXY=[.22,.47];
const brushCanvas=()=>document.createElement('canvas');
function allocate(){
 for(const id of ['cold','warm','mask','mix','focus','aperture']){
  const layer=brushCache[id]||(brushCache[id]=brushCanvas());layer.width=canvas.width;layer.height=canvas.height;
 }
 const m=brushCache.mask.getContext('2d');m.setTransform(dpr,0,0,dpr,0,0);
 renderWorld(0,false,0);brushCache.cold.getContext('2d').drawImage(canvas,0,0);
 renderWorld(0,true,0);brushCache.warm.getContext('2d').drawImage(canvas,0,0);
 buildFocus();
 for(const p of wake)paint(p);
}
function buildFocus(){
 const view=camera(0),lamp=peek([-3.57,2.7,9.55],view);
 const x=lamp?cl(lamp[0],W*.13,W*.45):W*.24,y=lamp?cl(lamp[1],H*.33,H*.61):H*.47,R=W*.36;
 focusXY=[x/W,y/H];
 const f=brushCache.focus.getContext('2d'),m=brushCache.aperture.getContext('2d');
 f.setTransform(dpr,0,0,dpr,0,0);m.setTransform(dpr,0,0,dpr,0,0);
 f.clearRect(0,0,W,H);m.clearRect(0,0,W,H);
 f.filter='blur(2px)';f.drawImage(brushCache.cold,-3,-3,W+6,H+6);f.filter='none';
 f.fillStyle='#090b221f';f.fillRect(0,0,W,H);
 const shade=f.createRadialGradient(x,y,R*.28,x,y,W*.94);
 shade.addColorStop(0,'#0b0d2000');shade.addColorStop(.59,'#0a0b233a');shade.addColorStop(1,'#08091988');
 f.fillStyle=shade;f.fillRect(0,0,W,H);
 m.drawImage(brushCache.cold,0,0,W,H);
 const warmth=m.createRadialGradient(x,y,0,x,y,R*.92);
 warmth.addColorStop(0,'#ffd9a00f');warmth.addColorStop(.27,'#ffb96f44');warmth.addColorStop(.62,'#fba27120');warmth.addColorStop(1,'#ffb38200');
 m.fillStyle=warmth;m.fillRect(x-R,y-R,R*2,R*2);
 m.globalCompositeOperation='destination-in';
 const aperture=m.createRadialGradient(x,y,R*.07,x,y,R);
 aperture.addColorStop(0,'#fff');aperture.addColorStop(.43,'#ffffffe6');aperture.addColorStop(.77,'#ffffff64');aperture.addColorStop(1,'#ffffff00');
 m.fillStyle=aperture;m.fillRect(0,0,W,H);m.globalCompositeOperation='source-over';
 f.drawImage(brushCache.aperture,0,0,W,H);
}
function opening(ms){
 if(phase!=='street')return false;
 if(focusStart&& (rm.matches||ms-focusStart>=245))return false;
 const a=focusStart?1-smooth((ms-focusStart)/245):1;
 const k=rm.matches?1:smooth((ms-focusEpoch+50)/760);
 const x=focusXY[0]*W,y=focusXY[1]*H;
 ctx.save();ctx.globalAlpha=a*(.74+.26*k);
 ctx.drawImage(brushCache.focus,0,0,W,H);
 ctx.globalCompositeOperation='screen';
 glow(x,y,W*(.09+.115*k),'rgba(255,187,111,'+(.09+.42*k)+')','#f9894800');
 glow(x,y,W*(.031+.024*k),'rgba(255,199,137,'+(.20+.54*k)+')','#ff8f4300');
 ball(x,y,.65+1.73*k,'rgba(255,222,166,'+(.38+.59*k)+')');
 if(k>.33){const r=(k-.33)*W*.017;
 strokeline(x-r,y,x+r,y,'rgba(255,213,147,'+.38*k+')',.62);
 strokeline(x,y-r*.73,x,y+r*.73,'rgba(255,223,161,'+.42*k+')',.57);}
 ctx.restore();
 return !rm.matches&&(focusStart?ms-focusStart<245:k<1);
}
function openingTick(){cancelAnimationFrame(openingFrame); const tick=ms=>{if(phase==='street'){frame(ms);if((!focusStart&&ms-focusEpoch<780)||(focusStart&&ms-focusStart<245))openingFrame=requestAnimationFrame(tick);}};if(!rm.matches)openingFrame=requestAnimationFrame(tick);}
function transferFocus(){if(!focusStart){focusStart=performance.now();openingTick();}}
function paint(p){
 const m=brushCache.mask.getContext('2d'),x=p[0]*W,y=p[1]*H,R=Math.min(W,H)*.28;
 m.save();m.translate(x,y);m.scale(1,1.21);
 const g=m.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.34,'rgba(255,255,255,.40)');g.addColorStop(.68,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');
 m.fillStyle=g;m.fillRect(-R,-R,R*2,R*2);m.restore();
}
function spot(p){
 if(wake.length>=360)return;
 wake.push(p);paint(p);
}
function seedTouch(p){hot=p;spot(p);markCell(p);}
function markCell(p){const ix=Math.min(4,Math.floor(p[0]*5)),iy=Math.min(5,Math.floor(p[1]*6));litCells.add(ix+':'+iy);}
function brush(e){
 const r=stage.getBoundingClientRect(),p=[cl((e.clientX-r.left)/r.width),cl((e.clientY-r.top)/r.height)],before=hot;
 if(!before){seedTouch(p);return}
 const d=Math.hypot((p[0]-before[0])*W,(p[1]-before[1])*H);
 if(d>.4){
  travel+=d/Math.min(W,H);
  const n=Math.min(48,Math.ceil(d/Math.max(4,Math.min(W,H)*.024)));
  for(let i=1;i<=n;i++){const q=lerp(before,p,i/n);spot(q);markCell(q);}
 }
 hot=p;finishedStroke=travel>=.61&&litCells.size>=3;
 const value=Math.min(100,Math.round(Math.min(travel/.61,litCells.size/3)*100));
 range.value=value;range.setAttribute('aria-valuetext',value+'% 已点亮');
 const marker=finishedStroke?'ready':'brushing';
 if(stage.dataset.brush!==marker){
   stage.dataset.brush=marker;
   hint.textContent=finishedStroke?'松手，跟着光飞。':'暖光跟着手走。';
 }
}
function dirGlow(ms,fade){
 if(!hot||fade>=1)return;
 const [px,py]=hot,x=px*W,y=py*H,R=W*.265,a=fade===0?1:1-fade;
 ctx.save();ctx.globalCompositeOperation='screen';
 const g=ctx.createRadialGradient(x,y,0,x,y,R);
 g.addColorStop(0,'rgba(255,201,128,'+a*.39+')');g.addColorStop(.42,'rgba(255,171,109,'+a*.13+')');g.addColorStop(1,'rgba(255,121,94,0)');
 ctx.fillStyle=g;ctx.fillRect(x-R,y-R,R*2,R*2);
 for(let j=0;j<12;j++){
  const q=j*2.399, d=(.14+(j%7)*.064)*R, wave=rm.matches?0:Math.sin(ms*.0027+j)*3.5;
  ball(x+Math.cos(q)*d+wave,y+Math.sin(q)*d-wave,(j%4===0?1.45:.65),'rgba(255,223,159,'+a*(j%3===0?.84:.48)+')');
 }
 ctx.restore();
}
function cachedStreet(ms,full=0){
 const v=brushCache.mix.getContext('2d');
 v.clearRect(0,0,canvas.width,canvas.height);
 v.drawImage(brushCache.warm,0,0);
 v.globalCompositeOperation='destination-in';
 v.drawImage(brushCache.mask,0,0);
 v.globalCompositeOperation='source-over';
 ctx.drawImage(brushCache.cold,0,0,W,H);
 if(full>0){ctx.globalAlpha=full;ctx.drawImage(brushCache.warm,0,0,W,H);ctx.globalAlpha=1}
 ctx.drawImage(brushCache.mix,0,0,W,H);
 opening(ms);
 dirGlow(ms,full);
}
function requestBrush(){
 if(brushRaf)return;
 brushRaf=requestAnimationFrame(ms=>{brushRaf=0;if(phase==='street')frame(ms);});
}

function frame(ms,progress){const t=progress===undefined?0:cl(progress);if(phase==='street'||phase==='lane'||(phase==='flight'&&ms-start<flightFade)){
 const fade=phase==='street'?exposure:1;cachedStreet(ms,fade);if(phase==='flight')releaseGlow(ms);
 }else{const v=renderWorld(t,true,ms);flightLight(v,t,ms);nameLights(v,t,ms)}flakes(ms,t);}
const cabinTarget=sources.find(p=>p[0]<-4&&p[0]>-5.5&&p[1]>1&&p[1]<1.9&&p[2]>44&&p[2]<48)||[-4.17,1.65,44.4];
const actionRead=$('readletter'), sampleOptions=$('letteroptions');
let landingRaf=0,windowXY=0;
function drawLanding(u,ms){
 const from=pose(1), s=smooth(u), xyz=cabinTarget;
 const aim=lerp(from[1],xyz,s);
 const endPos=[Math.min(0,xyz[0]+1.98),xyz[1]+.33,xyz[2]-1.44];
 const pos=lerp(from[0],endPos,s);pos[1]+=Math.sin(s*Math.PI)*2.7;
 const v=renderWorld(1,true,ms,[pos,aim,.012*Math.sin(s*Math.PI)]);
 const q=peek(xyz,v);
 if(q&&s>.53)glow(q[0],q[1],W*.55*s,'rgba(255,176,103,'+((s-.53)*.75)+')','#ff944d00');
 flakes(ms,0);
}
function moveWindow(forward,after){
 cancelAnimationFrame(landingRaf);
 if(rm.matches){windowXY=forward?1:0;drawLanding(windowXY,performance.now());after();return;}
 const base=performance.now(),duration=forward?1380:1080;
 function paint(ms){const t=cl((ms-base)/duration);windowXY=forward?t:1-t;drawLanding(windowXY,ms);if(t<1)landingRaf=requestAnimationFrame(paint);else after();}
 landingRaf=requestAnimationFrame(paint);
}
function enterWindow(){
 if(phase!=='final'||!window.mochiWarmWindow)return;
 phase='landing';stage.dataset.phase=phase;end.hidden=true;actionRead.hidden=true;go.hidden=true;hint.textContent='窗里还留着一盏灯。';
 moveWindow(true,()=>{
 phase='letter';stage.dataset.phase=phase;
 window.mochiWarmWindow.open({name:someone.value.trim(),photos:Array.from($('letterphotos').files).slice(0,2),voice:$('lettervoice').files[0]||null,notes:$('letterwords').value.trim().split(/\n\s*\n/).filter(Boolean).slice(0,3),onDone:()=>{
  phase='pullback';stage.dataset.phase=phase;hint.textContent='把暖光留在这条街上。';
  moveWindow(false,()=>{finish(false);hint.textContent='雪还在下。';actionRead.focus({preventScroll:true});});
 }});
 });
}
actionRead.addEventListener('click',enterWindow);
// Quiet street interlude: choose a window. A separate gesture launches the light.
const lane=$('lane'),slots=$('street-windows'),peekPanel=$('window-peek'),kite=$('paper-lantern'),nudge=$('lift-nudge'),liftLine=$('lift-line'),liftPoints=$('lift-points');
const cameo=[
 ['烤饼干的小屋','一只手把星形饼干推到窗边，连灯也替你点好了。','<path d="m28 8 4 12 13 1-10 8 4 13-11-8-11 8 3-13-10-8 13-1Z" fill="#d38b55" stroke="#ffe0a1" stroke-width="1.7"/><path d="m27 14 2 8 8 1-6 5 2 8-6-5-6 5 2-8-6-5 8-1Z" fill="none" stroke="#f8c496" stroke-dasharray="1 2"/>'],
 ['守窗的小猫','猫在玻璃上印了个爪印，转身碰响窗里的小铃。','<path d="M15 29 14 13l9 8q5-3 10 0l9-8-1 16q3 13-13 15-16-2-13-15Z" fill="#a36a68" stroke="#ffceab" stroke-width="1.45"/><path d="m23 29 2 1m7-1-2 1m-3 4 1 1 1-1m-9-1-5-1m21 1 5-1" fill="none" stroke="#fff4d4" stroke-width="1.3" stroke-linecap="round"/>'],
 ['寄信人的窗','窗台压着一枚红邮戳。有人说，跟着光就能找到信。','<path d="M10 18h36v22H10z" rx="3" fill="#dca786" stroke="#ffe0b2" stroke-width="1.4"/><path d="m11 19 17 13 17-13M11 39l10-12m24 12L35 27" fill="none" stroke="#ba775e" stroke-width="1.1"/><circle cx="28" cy="31" r="4.1" fill="#a63d57"/>']
];
const lattice='<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M7 24V11a8 8 0 0 1 16 0v13m-19 2h22M15 4v20M7 15h16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
let releaseFrom=null, grabbed=null, drag0=null, readyLift=false, trail=[], touchedWindows=new Set(), lanebuttons=[];
function xyFrom(p){kite.style.setProperty('--lx',p[0]+'%');kite.style.setProperty('--ly',p[1]+'%');}
function resetTrail(){trail=[];liftLine.removeAttribute('d');liftPoints.replaceChildren();delete kite.dataset.drag;}
function updateLanePositions(){
 const v=camera(0), anchors=[[.15,.48],[.84,.48],[.32,.51]], used=[];
 for(let i=0;i<lanebuttons.length;i++){
   const goal=anchors[i];
   let best=sources.map(s=>peek(s,v)).filter(q=>q&&q[0]>.085*W&&q[0]<.92*W&&q[1]>.30*H&&q[1]<.68*H).filter(q=>!used.some(u=>Math.hypot(q[0]-u[0],q[1]-u[1])<Math.min(W,H)*.16)).sort((a,b)=>Math.hypot(a[0]/W-goal[0],a[1]/H-goal[1])-Math.hypot(b[0]/W-goal[0],b[1]/H-goal[1]))[0];
   best=best||[goal[0]*W,goal[1]*H];used.push(best);
   lanebuttons[i].style.setProperty('--x',best[0]/W*100+'%');lanebuttons[i].style.setProperty('--y',best[1]/H*100+'%');
 }
}
function knock(i,focus=false){
 if(phase!=='lane')return; initSound();tone([659.25,783.99,523.25][i],.037);
 const [label,copy,art]=cameo[i];$('window-title').textContent=label;$('window-line').textContent=copy;$('window-art').innerHTML='<svg viewBox="0 0 56 54">'+art+'</svg>';
 const first=touchedWindows.size===0;touchedWindows.add(i);lanebuttons[i].setAttribute('aria-pressed','true');peekPanel.hidden=false;peekPanel.style.animation='none';void peekPanel.offsetHeight;peekPanel.style.animation='';
 if(first){kite.hidden=false;nudge.hidden=false;xyFrom([50,74]);}
 go.textContent='放飞星灯';hint.textContent='再看看别的窗，或把星灯往上托。';if(focus)kite.focus({preventScroll:true});
}
function stopLane(){
 lane.hidden=true;peekPanel.hidden=true;kite.hidden=true;nudge.hidden=true;grabbed=null;readyLift=false;drag0=null;resetTrail();touchedWindows.clear();slots.replaceChildren();lanebuttons=[];
}
function enterLane(keyboard=false){
 if(phase!=='street')return;
 initSound();phase='lane';stage.dataset.phase='lane';sampleOptions.open=false;range.disabled=true;range.value=100;lane.hidden=false;
 if(lanebuttons.length===0)cameo.forEach(([label],i)=>{const b=document.createElement('button');b.type='button';b.className='lit-window';b.setAttribute('aria-label','轻敲'+label);b.setAttribute('aria-pressed','false');b.innerHTML=lattice;b.addEventListener('click',e=>knock(i,e.detail===0));slots.append(b);lanebuttons.push(b)});
 updateLanePositions();go.hidden=false;go.textContent='敲一扇窗';hint.textContent='街亮了。选一扇窗，轻轻敲一下。';frame(performance.now());if(keyboard)lanebuttons[0]?.focus({preventScroll:true});
}
function loft(keyboard=false){
 if(phase!=='lane'||!touchedWindows.size)return;
 releaseFrom=trail.at(-1)||[50,74];stopLane();launchFlight(keyboard);
}
const kitePoint=e=>{const b=stage.getBoundingClientRect();return [cl((e.clientX-b.left)/b.width*100,8,92),cl((e.clientY-b.top)/b.height*100,8,87)]};
kite.addEventListener('pointerdown',e=>{if(phase!=='lane'||grabbed!==null||e.button>0)return;grabbed=e.pointerId;kite.setPointerCapture(grabbed);drag0=kitePoint(e);trail=[[50,74]];kite.dataset.drag='on';nudge.hidden=true;});
kite.addEventListener('pointermove',e=>{if(e.pointerId!==grabbed)return;const p=kitePoint(e);xyFrom(p);trail.push(p);if(trail.length>38)trail.shift();liftLine.setAttribute('d',trail.map((q,i)=>(i?'L':'M')+q.join(' ')).join(' '));
 if(trail.length%3===0){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]+2.4);c.setAttribute('r','.52');c.setAttribute('fill','#ffe2a6');liftPoints.append(c);if(liftPoints.children.length>21)liftPoints.firstElementChild.remove();}
 readyLift=p[1]<51&&drag0[1]-p[1]>13;kite.dataset.drag=readyLift?'ready':'on';hint.textContent=readyLift?'松手，让星灯领路。':'往上托一点。';});
kite.addEventListener('pointerup',e=>{if(e.pointerId!==grabbed)return;const p=kitePoint(e);const canRelease=readyLift||(drag0&&p[1]<51&&drag0[1]-p[1]>13);grabbed=null;if(canRelease){trail.push(p);loft();return}resetTrail();xyFrom([50,74]);nudge.hidden=false;hint.textContent='往上托过屋檐再松手。'});
kite.addEventListener('pointercancel',e=>{if(e.pointerId===grabbed){grabbed=null;readyLift=false;resetTrail();xyFrom([50,74]);nudge.hidden=false;}});
kite.addEventListener('click',e=>{if(e.detail===0)loft(true);});
function releaseGlow(ms){
 if(!releaseFrom||!flightFade)return;
 const u=cl((ms-start)/flightFade),p=lerp(releaseFrom,[51,36],smooth(u)),x=p[0]*W/100,y=p[1]*H/100;
 glow(x,y,W*.13,'rgba(255,166,83,'+(1-u*.64)+')','#ff9f5100');
 ball(x,y,3.2*(1-u*.46),'#ffe6a6');
 for(let i=0;i<13;i++){const v=i/13,g=lerp(releaseFrom,p,v);ball(g[0]*W/100+Math.sin(i*2)*u*5,g[1]*H/100,1.03+v,'rgba(255,211,154,'+v*.66+')');}
}

// The reel is wound by the reader, in world space, before the camera continues.
const wrapLayer=$('tree-work'),wrapNudge=$('wrap-nudge'),wrapLabel=$('work-label'),wrapStop=.58;
let turns=0,coilSide=1,wireHold=null,wirePrev=null,wireMotion=0,wireFrame=0,wrapSeen=false,wrapDoneAt=0,resumeTimer=0,activeFlightTick=null,flightByKeys=false,wrapCues=0;
function helix(t){
 const zAngle=.30+coilSide*t*7.0*Math.PI;
 const h=1.06+6.68*t,R=3.04*Math.pow(1-h/8.85,.90);
 return [Math.cos(zAngle)*R,h,treeZ+Math.sin(zAngle)*R];
}
function windWire(v,back,ms){
 if(!wrapSeen||turns<=.002)return;const axis=v.cam([0,0,treeZ])[2];
 const bright=warmWire(ms);
 for(let i=0;i<94;i++){
  const k=i/94;if(k>=turns)break;
  const j=Math.min(turns,(i+1)/94),p=peek(helix(k),v),q=peek(helix(j),v);if(!p||!q)continue;
  const far=(p[2]+q[2])/2>axis+.17;if(far!==back)continue;
  const w=cl(v.len*.018/p[2],.78,2.1);
  strokeline(p[0],p[1],q[0],q[1],far?'#b87f4e71':'#ffd793b9',w);
  if(i%3===0){
    const r=cl(v.len*.037/p[2],1.0,3.6), op=.73+.27*Math.sin(ms*.003+i);
    glow(p[0],p[1],r*(far?4:6),'rgba(255,167,76,'+(far?.24:.64)*op*bright+')','#f0aa5300');
    ball(p[0],p[1],r,far?'#eec478ad':(i%9===0?'#ffc8ad':'#fff4bb'));
  }
 }
}
function warmWire(ms){return wrapDoneAt?1+Math.max(0,1-(ms-wrapDoneAt)/950)*.2:1}
function treeBurst(v,ms){
 if(!wrapDoneAt||ms-wrapDoneAt>1350||rm.matches)return;
 const t=cl((ms-wrapDoneAt)/1350),p=peek([0,treeH,treeZ],v);if(!p)return;
 for(let i=0;i<26;i++){const a=i*2.399,d=(24+i%7*6)*smooth(t),x=p[0]+Math.cos(a)*d,y=p[1]+Math.sin(a)*d*.7-t*12;
  ball(x,y,1.4-(i%4)*.2,'rgba(255,225,170,'+Math.pow(1-t,.8)*(.5+i%3*.16)+')');
 }
}
function showWire(ms=performance.now()){
 if(phase!=='wrap')return;const v=renderWorld(wrapStop,true,ms);
 treeBurst(v,ms);flakes(ms,0);const p=peek(helix(turns),v);
 if(p){wrapLayer.style.setProperty('--wx',cl(p[0]/W*100,10,90)+'%');wrapLayer.style.setProperty('--wy',cl(p[1]/H*100,9,84)+'%');}
}
function requestWire(){if(wireFrame)return;wireFrame=requestAnimationFrame(ms=>{wireFrame=0;showWire(ms);if(wrapDoneAt&&phase==='wrap'&&ms-wrapDoneAt<1250)requestWire();});}
function enterWrap(){
 wrapSeen=true;phase='wrap';stage.dataset.phase='wrap';wrapLayer.hidden=false;wrapNudge.hidden=false;wrapNudge.disabled=false;go.textContent='跳过绕灯';
 hint.textContent='沿树往上拖，松手时已绕好的灯会留下。';wrapLabel.textContent='把灯串沿枝叶往上绕';showWire();if(flightByKeys)wrapNudge.focus({preventScroll:true});
}
function resumeWrap(){
 if(phase!=='wrap')return;clearTimeout(resumeTimer);wireHold=null;wrapLayer.hidden=true;wrapNudge.hidden=true;go.textContent='直接看祝福';
 if(rm.matches||!activeFlightTick){finish(flightByKeys);return}
 phase='flight';stage.dataset.phase='flight';hint.textContent='星灯继续领路。';
 start=performance.now()-7950*wrapStop-flightFade;
 anim=requestAnimationFrame(activeFlightTick);
}
function finishedWinding(){
 if(wrapDoneAt)return;turns=1;wrapDoneAt=performance.now();
 wrapLabel.textContent='树顶也亮了';hint.textContent='星光亮到树顶了。';wrapNudge.disabled=true;go.textContent='继续飞';
 initSound();tone(1046.5,.065);tone(1567.98,.034);requestWire();
 resumeTimer=setTimeout(resumeWrap,rm.matches?1300:1350);
}
function wind(diff){
 if(phase!=='wrap'||wrapDoneAt)return;
 turns=cl(turns+diff);
 if(turns>=(wrapCues+1)*.28&&wrapCues<3){const s=[523.25,659.25,783.99];initSound();tone(s[wrapCues++],.033);}
 requestWire();
}
wrapLayer.addEventListener('pointerdown',e=>{
 if(phase!=='wrap'||wireHold!==null||wrapDoneAt||e.button>0)return;
 wireHold=e.pointerId;wirePrev=[e.clientX,e.clientY];wrapLayer.setPointerCapture(e.pointerId);
});
wrapLayer.addEventListener('pointermove',e=>{
 if(e.pointerId!==wireHold)return;
 const dx=e.clientX-wirePrev[0],dy=wirePrev[1]-e.clientY;wirePrev=[e.clientX,e.clientY];
 if(turns<.025&&Math.abs(dx)>3)coilSide=dx>=0?1:-1;
 wireMotion+=Math.hypot(dx,dy);
 wind((Math.max(0,dy)*.96+Math.abs(dx)*.31)/(H*.88));
 wrapLabel.textContent=turns>=.995?'松手，让星光点亮树顶':'暖光沿着枝叶往上走';
});
wrapLayer.addEventListener('pointerup',e=>{if(e.pointerId!==wireHold)return;const dx=e.clientX-wirePrev[0],dy=wirePrev[1]-e.clientY;wind((Math.max(0,dy)*.96+Math.abs(dx)*.31)/(H*.88));wireHold=null;if(turns>=.995)finishedWinding();else hint.textContent='灯串已经挂住，可以接着往上绕。';});
wrapLayer.addEventListener('pointercancel',e=>{if(e.pointerId===wireHold)wireHold=null;});
wrapNudge.addEventListener('click',()=>{wind(.25);if(turns>=.995)finishedWinding();});
function clearWrap(){
 clearTimeout(resumeTimer);cancelAnimationFrame(wireFrame);wireFrame=0;turns=0;coilSide=1;wireHold=null;wireMotion=0;wrapSeen=false;wrapDoneAt=0;wrapCues=0;activeFlightTick=null;
 wrapLayer.hidden=true;wrapNudge.hidden=true;
}

function resize(){const r=canvas.getBoundingClientRect();W=Math.max(150,r.width);H=Math.max(150,r.height);dpr=Math.min(1.7,devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);allocate();if(phase==='lane')updateLanePositions();if(phase==='wrap')showWire();else if(['landing','letter','pullback'].includes(phase))drawLanding(windowXY,performance.now());else frame(performance.now(),phase==='final'?1:phase==='flight'?cl((performance.now()-start-flightFade)/7950):0);}
function reveal(t){phase=t?'final':'street';stage.dataset.phase=phase;end.hidden=!t;actionRead.hidden=!t;range.disabled=t;go.hidden=false;go.textContent=t?'再飞一次':'点亮雪街';hint.textContent=t?'灯光把祝福送到了。':'手指划过雪街，把窗灯点亮。';}
function finish(keyboard){reveal(true);frame(performance.now(),1);if(keyboard)go.focus({preventScroll:true})}
function launchFlight(keyboard=false){if(phase!=='lane')return;initSound();notes.clear();amount=100;range.value=100;range.disabled=true;go.hidden=false;go.textContent='直接到树边';phase='flight';sampleOptions.open=false;stage.dataset.phase=phase;hint.textContent='窗灯带路。';const n=someone.value.trim();lightName=n||'给此刻的你';$('signature').textContent='送给 '+lightName;dots=textSeed(lightName);flightByKeys=keyboard;if(rm.matches){enterWrap();return}flightFade=releaseFrom?700:0;start=performance.now();
 const queue=[[.015,523.25],[.15,659.25],[.29,783.99],[.44,1046.5],[.59,783.99],[.76,1046.5],[.84,1318.51],[.92,1567.98]];
 function tick(ms){if(phase!=='flight')return;const t=cl((ms-start-flightFade)/7950);if(t>=wrapStop&&!wrapSeen){enterWrap();return}for(let i=0;i<queue.length;i++)if(t>=queue[i][0]&&!notes.has(i)){notes.add(i);tone(queue[i][1],i>4?.067:.049);}frame(ms,t);if(t<1)anim=requestAnimationFrame(tick);else finish(keyboard);}
 activeFlightTick=tick;anim=requestAnimationFrame(tick);
}
function reset(){clearWrap();stopLane();releaseFrom=null;window.mochiWarmWindow?.reset();cancelAnimationFrame(landingRaf);cancelAnimationFrame(anim);cancelAnimationFrame(brushRaf);brushRaf=0;focusEpoch=performance.now();focusStart=0;pointer=null;hot=null;wake=[];travel=0;finishedStroke=false;litCells.clear();exposure=0;stage.removeAttribute('data-brush');const m=brushCache.mask.getContext('2d');m.clearRect(0,0,W,H);range.value=0;range.setAttribute('aria-valuetext','0% 已点亮');reveal(false);notes.clear();frame(performance.now(),0);openingTick();}
stage.addEventListener('pointerdown',e=>{if(phase==='street'&&pointer===null&&e.button<=0&&e.target!==range){pointer=e.pointerId;stage.setPointerCapture(pointer);transferFocus();hot=null;brush(e);stage.dataset.brush=finishedStroke?'ready':'brushing';requestBrush();}});
stage.addEventListener('pointermove',e=>{if(pointer===e.pointerId){brush(e);requestBrush();}});
stage.addEventListener('pointerup',e=>{if(pointer!==e.pointerId)return;brush(e);pointer=null;if(finishedStroke)enterLane(false);else{hot=null;requestBrush();stage.dataset.brush='paused';hint.textContent='窗灯还亮着。再往前划一点。';}});
stage.addEventListener('pointercancel',e=>{if(pointer===e.pointerId){pointer=null;hot=null;requestBrush();}});
range.addEventListener('input',()=>{if(phase!=='street')return;transferFocus();const n=+range.value;exposure=n/100;range.setAttribute('aria-valuetext',n+'% 已点亮');if(n===100)enterLane(true);else requestBrush();});
go.addEventListener('click',e=>{if(phase==='street')enterLane(e.detail===0);else if(phase==='lane'){if(touchedWindows.size)loft(e.detail===0);else knock(0,e.detail===0);}else if(phase==='wrap')resumeWrap();else if(phase==='flight'){cancelAnimationFrame(anim);if(!wrapSeen)enterWrap();else finish(e.detail===0);}else reset();});
music.addEventListener('click',()=>{muted=!muted;music.setAttribute('aria-pressed',String(!muted));music.textContent=muted?'声音关':'声音开';if(master&&ac)master.gain.setTargetAtTime(muted?0:1,ac.currentTime,.04);if(!muted)initSound();});
new ResizeObserver(resize).observe(stage);resize();openingTick();
