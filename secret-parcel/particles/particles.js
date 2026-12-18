'use strict';
const $=s=>document.querySelector(s),stage=$('#stage'),cpu=$('#c'),gpu=$('#g'),ctx=cpu.getContext('2d'),cue=$('#cue'),mode=$('#mode'),field=$('#name');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,COUNT=calm?1300:4800,N=calm?2048:16384;
let W=1,H=1,dpr=1,T=0,form=0,wants=1,prev=0,points=[],ps=[],GPU=null,held=null;
let geometry=[],lastProjection=0;
let phase='tree',phaseAge=0,lastScene=0,burst=0,treeTint=1,completed=false;
const pointer={x:0,y:0,dx:0,dy:0,power:0};
const mask=document.createElement('canvas'),mc=mask.getContext('2d',{willReadFrequently:true});
const colors=['101,219,206','175,130,228','244,172,117','255,233,177','228,205,250'];
const treeColors=['44,174,124','92,233,168','255,199,99','255,236,166','157,231,188'];
function makeSprites(palette){return palette.map(c=>{const can=document.createElement('canvas');can.width=can.height=28;const x=can.getContext('2d'),g=x.createRadialGradient(14,14,0,14,14,14);g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.27,'rgba('+c+',.6)');g.addColorStop(.64,'rgba('+c+',.10)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,28,28);return can})}
const sprites=makeSprites(colors),treeSprites=makeSprites(treeColors);
function fresh(n){return Array.from({length:n},(_,i)=>{const a=(i%4)*Math.PI/2+Math.random()*5.9,r=.08+Math.pow(Math.random(),.75)*.88;return {x:W*(.5+Math.cos(a)*r*.47),y:H*(.48+Math.sin(a)*r*.37),vx:Math.sin(a)*.4,vy:-Math.cos(a)*.4,s:Math.random(),q:Math.random()};});}
function textMask(){
 const name=Array.from(field.value.trim()||'给你').slice(0,24).join('');
 mask.width=Math.max(180,Math.round(Math.min(W,540)));mask.height=Math.max(180,Math.round(Math.min(H,760)));
 const w=mask.width,h=mask.height;const chars=Array.from(name),lines=['圣诞快乐',...(chars.length>12?[chars.slice(0,12).join(''),chars.slice(12).join('')]:[name])];
 const centerY=h*.48,spacing=Math.min(w*.24,h*.16),arr=[];
 mc.textAlign='center';mc.textBaseline='middle';mc.fillStyle='#fff';
 lines.forEach((line,i)=>{let sz=Math.min(w*(i===0?.225:.20),h*.14,105);const font=()=> '700 '+sz+'px "Songti SC","Noto Serif CJK SC",SimSun,serif';mc.font=font();const measured=mc.measureText(line).width;if(measured>w*.83)sz*=w*.83/measured;mc.font=font();mc.fillText(line,w*.5,centerY+(i-(lines.length-1)/2)*spacing)});
 const d=mc.getImageData(0,0,w,h).data;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>120)arr.push([(x+Math.random()*1.5)*W/w,(y+Math.random()*1.5)*H/h]);
 for(let i=arr.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[arr[i],arr[j]]=[arr[j],arr[i]];}points=arr.length?arr:[[W/2,H/2]];return '圣诞快乐 · '+name;
}
// A tiered evergreen silhouette with three-dimensional-looking spiral garland,
 // star and small ornaments. Targets remain particles throughout the sequence.
function treeMask(){
 let seed=51937;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const cx=W*.5,h=Math.min(H*.57,W*1.20),base=H*.73,top=base-h,r=Math.min(W*.36,h*.40);
 const at=(x,y,z=0)=>[x,top+y*h,z],groups=[[],[],[],[],[]];
 const edge=t=>{const tier=Math.min(4,Math.floor(t*5)),local=t*5-tier;return r*(.19+.18*tier)*(.32+.68*local)};
 function foliage(group,n){for(let i=0;i<n;i++){let t=Math.pow(random(),.79),wide=edge(t),x=(random()*2-1)*wide;const ridge=Math.abs(x)/Math.max(1,wide);if(group===1)x=(random()<.5?-1:1)*wide*(.61+.39*random());if(group===4)x*=.78;const z=(random()<.5?-1:1)*Math.sqrt(Math.max(0,wide*wide-x*x))*(.35+random()*.65);groups[group].push(at(x,t+(.007*(random()-.5)),z));}}
 foliage(0,1100);foliage(1,1100);foliage(4,1100);
 // Gold garland wraps the tree in several ascending arcs, with a delicate trail.
 for(let i=0;i<1100;i++){let t=.10+.86*random(),angle=t*Math.PI*8.6,wide=r*(.08+.90*t),x=Math.cos(angle)*wide,y=t+Math.sin(angle)*.038;groups[2].push(at(x+(random()-.5)*3.8,t+(random()-.5)*.012,Math.sin(angle)*wide));}
 // A five-point star, filled with warm-gold particles, and scattered round baubles.
 const starY=top-h*.052,starR=Math.min(W*.066,h*.075),vertices=Array.from({length:10},(_,i)=>{let a=i*Math.PI/5-Math.PI/2,d=starR*(i%2?.45:1);return [Math.cos(a)*d,Math.sin(a)*d]});
 for(let i=0;i<380;i++){let k=Math.floor(random()*10),a=vertices[k],b=vertices[(k+1)%10],u=random(),v=random();if(u+v>1){u=1-u;v=1-v}groups[3].push([a[0]*u+b[0]*v,starY+a[1]*u+b[1]*v,0,1]);}
 const bulbs=Array.from({length:24},()=>{let t=.14+random()*.79;const a=random()*Math.PI*2;return at(Math.cos(a)*edge(t)*.86,t,Math.sin(a)*edge(t)*.86)});
 for(let i=0;i<560;i++){let q=bulbs[i%bulbs.length],a=random()*Math.PI*2,rr=Math.sqrt(random())*3.8;groups[3].push([q[0]+Math.cos(a)*rr,q[1]+Math.sin(a)*rr,q[2]])}
 // A short trunk is part of the same gold particle field.
 for(let i=0;i<160;i++)groups[3].push([(random()-.5)*r*.16,base+random()*h*.075,0,1]);
 const arr=[];for(let i=0;i<1100;i++)for(const g of groups)arr.push(g[i%g.length]);geometry=arr;stage.style.setProperty('--star-y',starY+'px');projectTree(phaseAge);
}
function projectTree(age){const a=calm?0:age*.00033,cs=Math.cos(a),sn=Math.sin(a);points=geometry.map(([x,y,z,fixed])=>{const depth=fixed?0:(z*cs-x*sn),xx=fixed?x:x*cs+z*sn,scale=1+depth/Math.max(W,1)*.22;return [W*.5+xx*scale,y+depth*.075]})}
function selectTargets(){if(phase==='greeting'||phase==='done')textMask();else treeMask()}
function go(next){
 phase=next;phaseAge=0;stage.dataset.phase=phase;
 if(next==='tree'){wants=1;treeMask();GPU?.target();cue.textContent='圣诞星光正在点亮';}
 if(next==='scatter'){wants=0;burst=1;signal('chime');cue.textContent='星光飞向夜空';}
 if(next==='greeting'){wants=1;textMask();GPU?.target();cue.textContent='星光汇成圣诞祝福';signal('chime');}
 if(next==='done'){wants=1;cue.textContent='圣诞快乐，'+field.value;stage.setAttribute('aria-label',cue.textContent);if(!completed){completed=true;signal('complete')}}
}
function tickScene(now){const dt=lastScene?Math.min(120,Math.max(0,now-lastScene)):0;lastScene=now;phaseAge+=dt;
 // Time is spent on each complete visual, rather than skipping a scene while the page is hidden.
 if(phase==='tree'&&phaseAge>= (calm?1900:5700))go('scatter');
 else if(phase==='scatter'&&phaseAge>=(calm?850:2300))go('greeting');
 else if(phase==='greeting'&&phaseAge>=(calm?2200:6500))go('done');
 if(phase==='tree'&&phaseAge-lastProjection>=90){lastProjection=phaseAge;projectTree(phaseAge);GPU?.target()}
 burst=phase==='scatter'?Math.max(0,1-phaseAge/1800):0;
 const target=phase==='tree'?1:0;treeTint+=(target-treeTint)*Math.min(1,dt*.0024);
}
function size(){const {width,height}=stage.getBoundingClientRect();W=Math.max(1,width);H=Math.max(1,height);dpr=Math.min(devicePixelRatio||1,1.65);cpu.width=gpu.width=Math.round(W*dpr);cpu.height=gpu.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ps=fresh(COUNT);selectTargets();GPU?.seed();}
new ResizeObserver(size).observe(stage);size();
function move(e){const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const cap=n=>Math.max(-24,Math.min(24,n));pointer.dx=cap(x-pointer.x);pointer.dy=cap(y-pointer.y);pointer.x=x;pointer.y=y;pointer.power=1;}
stage.addEventListener('pointerdown',e=>{if(held!==null)return;held=e.pointerId;stage.setPointerCapture(held);move(e);});stage.addEventListener('pointermove',e=>{if(e.pointerId===held)move(e);});for(const k of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(k,e=>{if(e.pointerId===held)held=null;});
stage.classList.add('forming');stage.dataset.phase='tree';
$('#controls').addEventListener('submit',e=>{e.preventDefault()});
$('#scatter').onclick=()=>{};
onCommand('assist',()=>{}); // The finale advances automatically.
function draw(dt){ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';const range=Math.min(W,H)*.29;
 for(let i=0;i<ps.length;i++){const p=ps[i],z=points[i%points.length],x=p.x-W*.5,y=p.y-H*.5,k=Math.hypot(x,y)+1,pull=form*(i%10<9?1:.1);
 let ax=(x/k*.21-y/k*.12)*burst+(-y/k*.067+Math.cos(p.y*.019+T*.68)*.047)*(1-pull)+(z[0]-p.x)*.008*pull,ay=(y/k*.21+x/k*.12)*burst+(x/k*.069+Math.sin(p.x*.014-T*.31)*.047)*(1-pull)+(z[1]-p.y)*.008*pull;
 const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy),q=Math.max(0,1-d/range)**2*pointer.power;ax+=q*(-dy/(d+18)*2.3+pointer.dx*.047);ay+=q*(dx/(d+18)*2.3+pointer.dy*.047);
 p.vx=(p.vx+ax*dt)*Math.pow(.945,dt);p.vy=(p.vy+ay*dt)*Math.pow(.945,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.x< -15)p.x=W+14;if(p.x>W+15)p.x=-14;if(p.y< -15)p.y=H+14;if(p.y>H+15)p.y=-14;
 const s=p.s>.98?11:p.s>.88?6.5:2+p.s*3.2;ctx.globalAlpha=.45+Math.sin(T*(1+p.q*6)+p.q*51)*.24+q*.22+form*.14;
 const alpha=ctx.globalAlpha;if(treeTint>.03){ctx.globalAlpha=alpha*treeTint;ctx.drawImage(treeSprites[i%5],p.x-s/2,p.y-s/2,s,s)}if(treeTint<.97){ctx.globalAlpha=alpha*(1-treeTint);ctx.drawImage(sprites[i%5],p.x-s/2,p.y-s/2,s,s)}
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
 let pull=u.finger.w*select(.1,1.,i%10u<9u);f=mix(f,(p.dst-p.at)*.008,pull)+(centre*.21+vec2<f32>(-centre.y,centre.x)*.12)/(length(centre)+1.)*u.delta.w;
 let delta=p.at-u.finger.xy;let d=length(delta);let q=max(0.,1.-d/(min(u.view.x,u.view.y)*.29));
 f+=q*q*u.finger.z*(vec2<f32>(-delta.y,delta.x)/(d+18.)*2.3+u.delta.xy*.047);
 p.v=(p.v+f*u.view.w)*pow(.945,u.view.w);p.at+=p.v*u.view.w;
 if(p.at.x< -15.){p.at.x=u.view.x+14.;}if(p.at.x>u.view.x+15.){p.at.x=-14.;}
 if(p.at.y< -15.){p.at.y=u.view.y+14.;}if(p.at.y>u.view.y+15.){p.at.y=-14.;}
 s[i]=p;
}`;
const picture=layout+`@group(0) @binding(0) var<storage,read> s:array<P>;
struct O { @builtin(position) pos:vec4<f32>, @location(0) uv:vec2<f32>, @location(1) color:vec3<f32>, @location(2) a:f32 };
const Q=array<vec2<f32>,6>(vec2<f32>(-1.,-1.),vec2<f32>(1.,-1.),vec2<f32>(-1.,1.),vec2<f32>(-1.,1.),vec2<f32>(1.,-1.),vec2<f32>(1.,1.));
const G=array<vec3<f32>,5>(vec3<f32>(.17,.68,.49),vec3<f32>(.36,.91,.66),vec3<f32>(1.,.78,.39),vec3<f32>(1.,.925,.65),vec3<f32>(.62,.906,.735));
const C=array<vec3<f32>,5>(vec3<f32>(.40,.86,.81),vec3<f32>(.68,.51,.89),vec3<f32>(.96,.67,.46),vec3<f32>(1.,.91,.69),vec3<f32>(.89,.80,.98));
@vertex fn vert(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let p=s[i];let uv=Q[v];let r=select(.75+p.q.y*1.55,select(3.2,5.8,p.q.y>.984),p.q.y>.94);
 let xy=(p.at+uv*r)/u.view.xy;var o:O;o.pos=vec4<f32>(xy*vec2<f32>(2.,-2.)+vec2<f32>(-1.,1.),0.,1.);o.uv=uv;o.color=mix(C[i%5u],G[i%5u],u.delta.z);o.a=(.36+.21*sin(u.view.z*(p.q.x*5.+1.)+p.q.x*51.))*(.74+u.finger.w*.26);return o;}
@fragment fn frag(o:O)->@location(0) vec4<f32>{let r=length(o.uv);return vec4<f32>(o.color,exp(-6.*r*r)*(1.-smoothstep(.62,1.,r))*o.a);}`;
const update=`struct P { at:vec2<f32>, v:vec2<f32>, q:vec2<f32>, dst:vec2<f32> };@group(0) @binding(0) var<storage,read_write> s:array<P>;@group(0) @binding(1) var<storage,read> z:array<vec2<f32>>;@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id:vec3<u32>){let i=id.x;if(i<arrayLength(&s)){s[i].dst=z[i];}}`;
const fallback=()=>{GPU=null;cpu.hidden=false;gpu.hidden=true;mode.textContent='Canvas 2D 兼容模式';};
async function startGPU(){if(!navigator.gpu)return;
 try{
 const a=await navigator.gpu.requestAdapter({powerPreference:'low-power'});if(!a)return;const d=await a.requestDevice(),cx=gpu.getContext('webgpu');if(!cx)return;
 const fmt=navigator.gpu.getPreferredCanvasFormat();cx.configure({device:d,format:fmt,alphaMode:'premultiplied'});
 const shader=x=>d.createShaderModule({code:x}),sm=shader(sim),pm=shader(picture),tm=shader(update);
 const reports=await Promise.all([sm.getCompilationInfo(),pm.getCompilationInfo(),tm.getCompilationInfo()]);if(reports.some(r=>r.messages.some(m=>m.type==='error')))throw Error('shader validation');
 const p=await d.createComputePipelineAsync({layout:'auto',compute:{module:sm,entryPoint:'step'}});
 const cp=await d.createComputePipelineAsync({layout:'auto',compute:{module:tm,entryPoint:'step'}});
 const rp=await d.createRenderPipelineAsync({layout:'auto',vertex:{module:pm,entryPoint:'vert'},fragment:{module:pm,entryPoint:'frag',targets:[{format:fmt,blend:{color:{srcFactor:'src-alpha',dstFactor:'one'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}]},primitive:{topology:'triangle-list'}});
 const buf=d.createBuffer({size:N*32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),uniform=d.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),dest=d.createBuffer({size:N*8,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
 const bind=(p,other)=>d.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}},{binding:1,resource:{buffer:other}}]});
 const b=bind(p,uniform), rb=bind(rp,uniform), cb=bind(cp,dest), f=new Float32Array(12);
 function compute(enc,pipe,bindings){const c=enc.beginComputePass();c.setPipeline(pipe);c.setBindGroup(0,bindings);c.dispatchWorkgroups(N/64);c.end();}
 GPU={seed(){const data=new Float32Array(N*8);fresh(N).forEach((p,i)=>data.set([p.x,p.y,p.vx,p.vy,p.q,p.s,...points[i%points.length]],i*8));d.queue.writeBuffer(buf,0,data);},
 target(){const z=new Float32Array(N*2);for(let i=0;i<N;i++)z.set(points[i%points.length],i*2);d.queue.writeBuffer(dest,0,z);const e=d.createCommandEncoder();compute(e,cp,cb);d.queue.submit([e.finish()]);},
 draw(dt){f.set([W,H,T,dt,pointer.x,pointer.y,pointer.power,form,pointer.dx,pointer.dy,treeTint,burst]);d.queue.writeBuffer(uniform,0,f);const e=d.createCommandEncoder();compute(e,p,b);
 const r=e.beginRenderPass({colorAttachments:[{view:cx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]});r.setPipeline(rp);r.setBindGroup(0,rb);r.draw(6,N);r.end();d.queue.submit([e.finish()]);}};
 GPU.seed();d.lost.then(fallback);d.addEventListener('uncapturederror',fallback,{once:true});cpu.hidden=true;gpu.hidden=false;mode.textContent='WebGPU Compute · '+N.toLocaleString()+' 粒子';
 }catch{fallback();}
}
function frame(now){if(document.hidden){prev=0;lastScene=0;requestAnimationFrame(frame);return;}const dt=prev?Math.min(2,(now-prev)/16.67):1;prev=now;tickScene(now);T+=dt*.022;form+=(wants-form)*(1-Math.pow(.958,dt));pointer.power*=Math.pow(held===null?.915:.965,dt);pointer.dx*=.81;pointer.dy*=.81;if(GPU){try{GPU.draw(dt);}catch{fallback();}}else draw(dt);requestAnimationFrame(frame);}
requestAnimationFrame(frame);startGPU();
