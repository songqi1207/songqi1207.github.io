/* GPU-independent particle choreography: village lights rise, form a conical Christmas
   tree, disperse, then assemble glyphs sampled from the actual recipient's name. */
window.AtelierFinale=function(canvas,onWords){let ctx=canvas.getContext('2d'),w=0,h=0,d=1,particles=[],active=false,raf=0,t0=0,prev=0,stage=-1,words=false,recipient='',seed=0;
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-(1-clamp(t,0,1))**3;
function textPts(name){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';let f=Math.min(w*.103,49);g.font='500 '+f+'px Georgia, serif';g.fillText('圣诞快乐',w/2,h*.37,w*.82);let f2=Math.min(w*.082,40);g.font='500 '+f2+'px Georgia, serif';g.fillText(name,w/2,h*.437,w*.81);let a=g.getImageData(0,0,c.width,c.height).data,out=[];for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(a[(y*c.width+x)*4+3]>110)out.push([x,y]);return out}
function init(){let r=canvas.getBoundingClientRect();w=r.width;h=r.height;d=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);seed=711225;const pts=textPts(recipient),N=matchMedia('(prefers-reduced-motion: reduce)').matches?900:2500;particles=Array.from({length:N},(_,i)=>{let z=rnd(),a=rnd()*Math.PI*2,rad=(.04+.96*z)*Math.min(w*.335,h*.20),wave=0.87+.13*Math.cos(z*42);let tx=w/2+Math.cos(a)*rad*wave,ty=h*.23+z*h*.39+Math.sin(a)*rad*.12;let p=pts[Math.floor(rnd()*pts.length)]||[w/2,h*.42];let sparkle=i%8===0; if(i<145){let edge=Math.floor(i/14)%10,t=(i%14)/14,A=-Math.PI/2+edge*Math.PI/5,B=A+Math.PI/5,R=edge%2?9:24,U=edge%2?24:9;tx=w/2+Math.cos(A)*R*(1-t)+Math.cos(B)*U*t;ty=h*.20+Math.sin(A)*R*(1-t)+Math.sin(B)*U*t}return{x:rnd()*w,y:h*(.71+rnd()*.22),tx,ty,gx:p[0],gy:p[1],sx:w*(.05+rnd()*.9),sy:h*(.18+rnd()*.48),phase:rnd()*6.28,r:sparkle?1.6:.45+rnd()*.77,bright:sparkle}})}
function frame(now){if(!active)return;raf=requestAnimationFrame(frame);if(now-prev<28)return;prev=now;let t=(now-t0)/1000;let phase=t<3.2?0:t<6.5?1:t<8.25?2:t<10.6?3:4;let a=phase===0?ease(t/3.2):phase===2?ease((t-6.5)/1.75):phase===3?ease((t-8.25)/2.35):1;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 for(let p of particles){let x,y,alpha=.78;
 if(phase===0){x=p.x+(p.tx-p.x)*a+Math.sin(t*2+p.phase)*20*(1-a);y=p.y+(p.ty-p.y)*a}
 else if(phase===1){x=p.tx+Math.sin(t*.8+p.phase)*2;y=p.ty+Math.cos(t+p.phase)*1.4}
 else if(phase===2){x=p.tx+(p.sx-p.tx)*a;y=p.ty+(p.sy-p.ty)*a;alpha=.5+.5*(1-a)}
 else if(phase===3){x=p.sx+(p.gx-p.sx)*a;y=p.sy+(p.gy-p.sy)*a}
 else{x=p.gx+Math.sin(t+p.phase)*5;y=p.gy+Math.cos(t+p.phase)*3;alpha=Math.max(0,.62-(t-10.6)*.65);if(p.bright){x=w/2+Math.cos(p.phase+t*.12)*w*.39;y=h*.39+Math.sin(p.phase+t*.12)*h*.20;alpha=.5}}
 let tw=.62+.38*Math.sin(t*2.2+p.phase);ctx.fillStyle=p.bright?'rgba(255,243,190,'+alpha*tw+')':'rgba(255,192,85,'+alpha*tw*.73+')';ctx.fillRect(x,y,p.r,p.r);if(p.bright&&phase<3){ctx.fillStyle='rgba(255,206,112,'+alpha*.16+')';ctx.fillRect(x-2,y-2,5,5)}}
 ctx.globalCompositeOperation='source-over';
 if(t>=10.6&&!words){words=true;onWords()}if(phase!==stage){stage=phase;canvas.dataset.phase=String(phase)}
}
return{start(name){this.stop();recipient=name;active=true;words=false;stage=-1;init();t0=performance.now();if(matchMedia('(prefers-reduced-motion: reduce)').matches)t0-=10600;raf=requestAnimationFrame(frame)},stop(){active=false;cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h)},finish(){if(active)t0=performance.now()-10700},resize(){if(active)init()}}
};
