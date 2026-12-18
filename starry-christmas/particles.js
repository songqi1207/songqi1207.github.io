'use strict';
(()=>{const $=s=>document.querySelector(s),stage=$('#particleStage'),cpu=$('#c'),gpu=$('#g'),ctx=cpu.getContext('2d'),mode=$('#mode');let active=false,name='亲爱的你',shape='tree';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,COUNT=calm?650:3400,N=calm?2048:16384;
let W=1,H=1,dpr=1,T=0,form=0,wants=0,prev=0,points=[],ps=[],GPU=null,held=null;
const pointer={x:0,y:0,dx:0,dy:0,power:0};
const mask=document.createElement('canvas'),mc=mask.getContext('2d',{willReadFrequently:true});
const colors=['101,219,206','175,130,228','244,172,117','255,233,177','228,205,250'];
const sprites=colors.map(c=>{const can=document.createElement('canvas');can.width=can.height=28;const x=can.getContext('2d'),g=x.createRadialGradient(14,14,0,14,14,14);g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.27,'rgba('+c+',.6)');g.addColorStop(.64,'rgba('+c+',.10)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,28,28);return can;});
function fresh(n){return Array.from({length:n},(_,i)=>{const a=(i%4)*Math.PI/2+Math.random()*5.9,r=.08+Math.pow(Math.random(),.75)*.88;return {x:W*(.5+Math.cos(a)*r*.47),y:H*(.48+Math.sin(a)*r*.37),vx:Math.sin(a)*.4,vy:-Math.cos(a)*.4,s:Math.random(),q:Math.random()};});}
function textMask(){mask.width=Math.max(180,Math.round(W));mask.height=Math.max(200,Math.round(H));let w=mask.width,h=mask.height;const arr=[];if(shape==='tree'){for(let i=0;i<2200;i++){let y=Math.random(),a=Math.random()*Math.PI*2,r=(.02+.34*y)*(.55+.45*Math.random());arr.push([W*(.5+Math.cos(a)*r),H*(.20+.52*y+Math.sin(a)*r*.12)]);}for(let i=0;i<500;i++){let y=i/500,a=y*31;arr.push([W*(.5+Math.cos(a)*(.02+.34*y)),H*(.20+.52*y)]);}for(let i=0;i<160;i++){let a=i*Math.PI/80,r=i%2?7:19;arr.push([W*.5+Math.cos(a)*r,H*.17+Math.sin(a)*r]);}}else{mc.fillStyle='#fff';mc.textAlign='center';mc.textBaseline='middle';let size=Math.min(w*.19,86);mc.font='600 '+size+'px sans-serif';mc.fillText('圣诞快乐',w*.5,h*.43);size=Math.min(w*.135,w*.78/Math.max(1,Array.from(name).length),65);mc.font='500 '+size+'px sans-serif';mc.fillText(name,w*.5,h*.56);const d=mc.getImageData(0,0,w,h).data;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>120)arr.push([x,y]);}for(let i=arr.length-1;i>0;i--){let j=Math.random()*(i+1)|0;[arr[i],arr[j]]=[arr[j],arr[i]];}points=arr.length?arr:[[W/2,H/2]];}
function size(){const {width,height}=stage.getBoundingClientRect();W=Math.max(1,width);H=Math.max(1,height);dpr=Math.min(devicePixelRatio||1,1.65);cpu.width=gpu.width=Math.round(W*dpr);cpu.height=gpu.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ps=fresh(COUNT);textMask();GPU?.seed();}
new ResizeObserver(()=>{if(active)size()}).observe(stage);
function move(e){const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const cap=n=>Math.max(-24,Math.min(24,n));pointer.dx=cap(x-pointer.x);pointer.dy=cap(y-pointer.y);pointer.x=x;pointer.y=y;pointer.power=1;}
stage.addEventListener('pointerdown',e=>{if(held!==null)return;held=e.pointerId;stage.setPointerCapture(held);move(e);});stage.addEventListener('pointermove',e=>{if(e.pointerId===held)move(e);});for(const k of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(k,e=>{if(e.pointerId===held)held=null;});
function draw(dt){ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';const range=Math.min(W,H)*.29;
 for(let i=0;i<ps.length;i++){const p=ps[i],z=points[i%points.length],x=p.x-W*.5,y=p.y-H*.5,k=Math.hypot(x,y)+1,pull=form*(i%10<9?1:.1);
 let ax=(-y/k*.067+Math.cos(p.y*.019+T*.68)*.047)*(1-pull)+(z[0]-p.x)*.020*pull,ay=(x/k*.069+Math.sin(p.x*.014-T*.31)*.047)*(1-pull)+(z[1]-p.y)*.020*pull;
 const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy),q=Math.max(0,1-d/range)**2*pointer.power;ax+=q*(-dy/(d+18)*2.3+pointer.dx*.047);ay+=q*(dx/(d+18)*2.3+pointer.dy*.047);
 p.vx=(p.vx+ax*dt)*Math.pow(.84,dt);p.vy=(p.vy+ay*dt)*Math.pow(.84,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.x< -15)p.x=W+14;if(p.x>W+15)p.x=-14;if(p.y< -15)p.y=H+14;if(p.y>H+15)p.y=-14;
 const s=p.s>.98?11:p.s>.88?6.5:2+p.s*3.2;ctx.globalAlpha=.45+Math.sin(T*(1+p.q*6)+p.q*51)*.24+q*.22+form*.14;
 ctx.drawImage(sprites[i%5],p.x-s/2,p.y-s/2,s,s);
 }ctx.globalAlpha=1;
}
const layout=`struct P { at:vec2<f32>, v:vec2<f32>, q:vec2<f32>, dst:vec2<f32> };
struct U { view:vec4<f32>, finger:vec4<f32>, delta:vec4<f32> };
@group(0) @binding(1) var<uniform> u:U;`;
const sim=layout+`@group(0) @binding(0) var<storage,read_write> s:array<P>;
@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id:vec3<u32>){
 let i=id.x;if(i>=arrayLength(&s)){return;}var p=s[i];let centre=p.at-u.view.xy*.5;
 let orbit=vec2<f32>(-centre.y,centre.x)/(length(centre)+1.);
 var f=orbit*.068+vec2<f32>(cos(p.at.y*.019+u.view.z*.68),sin(p.at.x*.014-u.view.z*.31))*.047;
 let pull=u.finger.w*select(.1,1.,i%10u<9u);f=mix(f,(p.dst-p.at)*.020,pull);
 let delta=p.at-u.finger.xy;let d=length(delta);let q=max(0.,1.-d/(min(u.view.x,u.view.y)*.29));
 f+=q*q*u.finger.z*(vec2<f32>(-delta.y,delta.x)/(d+18.)*2.3+u.delta.xy*.047);
 p.v=(p.v+f*u.view.w)*pow(.84,u.view.w);p.at+=p.v*u.view.w;
 if(p.at.x< -15.){p.at.x=u.view.x+14.;}if(p.at.x>u.view.x+15.){p.at.x=-14.;}
 if(p.at.y< -15.){p.at.y=u.view.y+14.;}if(p.at.y>u.view.y+15.){p.at.y=-14.;}
 s[i]=p;
}`;
const picture=layout+`@group(0) @binding(0) var<storage,read> s:array<P>;
struct O { @builtin(position) pos:vec4<f32>, @location(0) uv:vec2<f32>, @location(1) color:vec3<f32>, @location(2) a:f32 };
const Q=array<vec2<f32>,6>(vec2<f32>(-1.,-1.),vec2<f32>(1.,-1.),vec2<f32>(-1.,1.),vec2<f32>(-1.,1.),vec2<f32>(1.,-1.),vec2<f32>(1.,1.));
const C=array<vec3<f32>,5>(vec3<f32>(.40,.86,.81),vec3<f32>(.68,.51,.89),vec3<f32>(.96,.67,.46),vec3<f32>(1.,.91,.69),vec3<f32>(.89,.80,.98));
@vertex fn vert(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let p=s[i];let uv=Q[v];let r=select(.75+p.q.y*1.55,select(3.2,5.8,p.q.y>.984),p.q.y>.94);
 let xy=(p.at+uv*r)/u.view.xy;var o:O;o.pos=vec4<f32>(xy*vec2<f32>(2.,-2.)+vec2<f32>(-1.,1.),0.,1.);o.uv=uv;o.color=C[i%5u];o.a=(.36+.21*sin(u.view.z*(p.q.x*5.+1.)+p.q.x*51.))*(.74+u.finger.w*.26);return o;}
@fragment fn frag(o:O)->@location(0) vec4<f32>{let r=length(o.uv);return vec4<f32>(o.color,exp(-6.*r*r)*(1.-smoothstep(.62,1.,r))*o.a);}`;
const update=`struct P { at:vec2<f32>, v:vec2<f32>, q:vec2<f32>, dst:vec2<f32> };@group(0) @binding(0) var<storage,read_write> s:array<P>;@group(0) @binding(1) var<storage,read> z:array<vec2<f32>>;@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id:vec3<u32>){let i=id.x;if(i<arrayLength(&s)){s[i].dst=z[i];}}`;
const fallback=()=>{GPU=null;cpu.hidden=false;gpu.hidden=true;mode.textContent='Canvas';};
async function startGPU(){if(!navigator.gpu)return;
 try{
 const a=await navigator.gpu.requestAdapter({powerPreference:'low-power'});if(!a)return;const d=await a.requestDevice(),cx=gpu.getContext('webgpu');if(!cx)return;
 const fmt=navigator.gpu.getPreferredCanvasFormat();cx.configure({device:d,format:fmt,alphaMode:'premultiplied'});
 const shader=x=>d.createShaderModule({code:x}),sm=shader(sim),pm=shader(picture),tm=shader(update);
 const reports=await Promise.all([sm.getCompilationInfo(),pm.getCompilationInfo(),tm.getCompilationInfo()]);if(reports.some(r=>r.messages.some(m=>m.type==='error'))){console.warn('Star shader validation',reports.flatMap(r=>[...r.messages].map(m=>m.message)).join('; '));throw Error('shader validation')};
 const p=await d.createComputePipelineAsync({layout:'auto',compute:{module:sm,entryPoint:'step'}});
 const cp=await d.createComputePipelineAsync({layout:'auto',compute:{module:tm,entryPoint:'step'}});
 const rp=await d.createRenderPipelineAsync({layout:'auto',vertex:{module:pm,entryPoint:'vert'},fragment:{module:pm,entryPoint:'frag',targets:[{format:fmt,blend:{color:{srcFactor:'src-alpha',dstFactor:'one'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}]},primitive:{topology:'triangle-list'}});
 const buf=d.createBuffer({size:N*32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),uniform=d.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),dest=d.createBuffer({size:N*8,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
 const bind=(p,other)=>d.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}},{binding:1,resource:{buffer:other}}]});
 const b=bind(p,uniform), rb=bind(rp,uniform), cb=bind(cp,dest), f=new Float32Array(12);
 function compute(enc,pipe,bindings){const c=enc.beginComputePass();c.setPipeline(pipe);c.setBindGroup(0,bindings);c.dispatchWorkgroups(N/64);c.end();}
 GPU={seed(){const data=new Float32Array(N*8);fresh(N).forEach((p,i)=>data.set([p.x,p.y,p.vx,p.vy,p.q,p.s,...points[i%points.length]],i*8));d.queue.writeBuffer(buf,0,data);},
 target(){const z=new Float32Array(N*2);for(let i=0;i<N;i++)z.set(points[i%points.length],i*2);d.queue.writeBuffer(dest,0,z);const e=d.createCommandEncoder();compute(e,cp,cb);d.queue.submit([e.finish()]);},
 draw(dt){f.set([W,H,T,dt,pointer.x,pointer.y,pointer.power,form,pointer.dx,pointer.dy,0,0]);d.queue.writeBuffer(uniform,0,f);const e=d.createCommandEncoder();compute(e,p,b);
 const r=e.beginRenderPass({colorAttachments:[{view:cx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]});r.setPipeline(rp);r.setBindGroup(0,rb);r.draw(6,N);r.end();d.queue.submit([e.finish()]);}};
 GPU.seed();d.lost.then(info=>{console.warn('GPU device lost',info.message);fallback()});d.addEventListener('uncapturederror',e=>{console.warn('GPU error',e.error?.message);fallback()},{once:true});cpu.hidden=true;gpu.hidden=false;mode.textContent='WebGPU Compute · '+N.toLocaleString()+' 粒子';
 }catch(e){console.warn('星尘 GPU 降级',e.message);fallback();}
}
function frame(now){if(!active||document.hidden){prev=0;requestAnimationFrame(frame);return;}const dt=prev?Math.min(2,(now-prev)/16.67):1;prev=now;T+=dt*.022;form+=(wants-form)*(1-Math.pow(.958,dt));pointer.power*=Math.pow(held===null?.915:.965,dt);pointer.dx*=.81;pointer.dy*=.81;if(GPU){try{GPU.draw(dt);}catch{fallback();}}else draw(dt);requestAnimationFrame(frame);}
window.StarParticles={start(recipient){active=true;name=recipient;shape='tree';size();wants=1;form=0;stage.hidden=false;size();if(!GPU)startGPU();},scatter(){wants=0;pointer.x=W*.5;pointer.y=H*.5;pointer.power=1;pointer.dx=22;pointer.dy=-18;},greet(){shape='greeting';textMask();GPU?.target();wants=1;},stop(){active=false;stage.hidden=true;}};requestAnimationFrame(frame);})();

