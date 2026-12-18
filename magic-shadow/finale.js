/* Projected 3D conical particle tree, helix ribbons and a radial starburst.
   The final targets are sampled from the actual personalised glyphs. */
window.AtelierFinale=function(canvas,onWords){let ctx=canvas.getContext('2d'),w=0,h=0,d=1,particles=[],active=false,raf=0,t0=0,prev=0,stage=-1,words=false,recipient='',seed=0,sprites=[];
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-(1-clamp(t,0,1))**3;
function textPts(name){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='500 '+Math.min(w*.103,49)+'px Georgia, serif';g.fillText('圣诞快乐',w/2,h*.345,w*.82);g.font='500 '+Math.min(w*.082,40)+'px Georgia, serif';g.fillText(name,w/2,h*.41,w*.81);let a=g.getImageData(0,0,c.width,c.height).data,out=[];for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(a[(y*c.width+x)*4+3]>110)out.push([x,y]);return out}
function sprite(color){let c=document.createElement('canvas');c.width=c.height=32;let g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff8dc');r.addColorStop(.14,color);r.addColorStop(.34,'#e9ad5660');r.addColorStop(1,'#d6893000');g.fillStyle=r;g.fillRect(0,0,32,32);return c}
function tree(p,angle){if(p.star)return [p.tx,p.ty,1.15];let a=p.a+angle,rad=p.rad,depth=Math.sin(a)*rad,q=1+depth/(w*1.7);return[w/2+Math.cos(a)*rad*q,h*.225+(p.z*h*.39+depth*.095)*q,q]}
function init(){let r=canvas.getBoundingClientRect();w=r.width;h=r.height;d=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);seed=711225;sprites=[sprite('#ffd890'),sprite('#fff2bf')];const pts=textPts(recipient),N=matchMedia('(prefers-reduced-motion: reduce)').matches?900:2800;
particles=Array.from({length:N},(_,i)=>{let z=rnd(),a=rnd()*Math.PI*2,rad=(.025+.975*z)*Math.min(w*.365,h*.21)*(.77+.23*Math.cos(z*41));let ribbon=i>=130&&i<630;if(ribbon){z=(i-130)%250/249;a=z*Math.PI*12+(i<380?0:Math.PI);rad=(.025+.975*z)*Math.min(w*.37,h*.21)*1.04}let p=pts[Math.floor(rnd()*pts.length)]||[w/2,h*.42];let star=i<130,tx=0,ty=0;if(star){let edge=Math.floor(i/13)%10,t=(i%13)/13,A=-Math.PI/2+edge*Math.PI/5,B=A+Math.PI/5,R=edge%2?9:23,U=edge%2?23:9;tx=w/2+Math.cos(A)*R*(1-t)+Math.cos(B)*U*t;ty=h*.195+Math.sin(A)*R*(1-t)+Math.sin(B)*U*t}let b=rnd()*Math.PI*2,burst=(.3+.7*rnd())*Math.min(w*.58,h*.31);return{x:w*(.08+.84*rnd()),y:h*(.75+rnd()*.16),z,a,rad,star,tx,ty,ribbon,gx:p[0],gy:p[1],sx:w/2+Math.cos(b)*burst,sy:h*.42+Math.sin(b)*burst*.9,phase:rnd()*6.28,r:star||ribbon?1.2:.5+rnd()*.7,bright:star||ribbon||i%7===0}})}
function frame(now){if(!active)return;raf=requestAnimationFrame(frame);if(document.hidden||now-prev<29)return;prev=now;let t=(now-t0)/1000;let phase=t<3.2?0:t<6.5?1:t<8.25?2:t<10.6?3:4;let a=phase===0?ease(t/3.2):phase===2?ease((t-6.5)/1.75):phase===3?ease((t-8.25)/2.35):1;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 if(phase===1||phase===2){let glow=phase===1?.23:.60*Math.sin(Math.PI*clamp((t-6.5)/.8,0,1));ctx.globalAlpha=glow;ctx.drawImage(sprites[0],w/2-w*.40,h*.40-w*.40,w*.8,w*.8);ctx.globalAlpha=1}
 for(let p of particles){let x,y,alpha=.8,depth=1,angle=Math.min(t,6.5)*.72,position=tree(p,angle);
 if(phase===0){x=p.x+(position[0]-p.x)*a+Math.sin(t*2+p.phase)*18*(1-a);y=p.y+(position[1]-p.y)*a;depth=position[2]}
 else if(phase===1){x=position[0];y=position[1];depth=position[2]}
 else if(phase===2){let end=tree(p,6.5*.72);x=end[0]+(p.sx-end[0])*a;y=end[1]+(p.sy-end[1])*a;alpha=.8+.18*Math.sin(a*Math.PI)}
 else if(phase===3){x=p.sx+(p.gx-p.sx)*a;y=p.sy+(p.gy-p.sy)*a}
 else{x=p.gx+Math.sin(t+p.phase)*5;y=p.gy+Math.cos(t+p.phase)*3;alpha=Math.max(0,.62-(t-10.6)*.7);if(p.bright&&!p.ribbon){x=w/2+Math.cos(p.phase+t*.12)*w*.39;y=h*.39+Math.sin(p.phase+t*.12)*h*.20;alpha=.5}}
 let tw=.75+.25*Math.sin(t*2.8+p.phase),size=p.r*depth;
 if(p.bright&&alpha>.03){let q=(p.star?9:p.ribbon?6.2:5.5)*depth*(phase===2?1.3:1);ctx.globalAlpha=alpha*tw*(p.ribbon?1:.75);ctx.drawImage(sprites[p.star?1:0],x-q/2,y-q/2,q,q)}
 else if(alpha>.03){ctx.globalAlpha=alpha*tw*.72;ctx.fillStyle='#ffc975';ctx.fillRect(x,y,size,size)}
 }ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(t>=10.6&&!words){words=true;onWords()}if(phase!==stage){stage=phase;canvas.dataset.phase=String(phase)}
}
return{start(name){this.stop();recipient=name;active=true;words=false;stage=-1;init();t0=performance.now();if(matchMedia('(prefers-reduced-motion: reduce)').matches)t0-=10600;raf=requestAnimationFrame(frame)},stop(){active=false;cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h)},finish(){if(active)t0=performance.now()-10700},resize(){if(active)init()}}
};
