/* Five-act original interactive narrative. Every branch has a complete ending. */
(() => {'use strict';
const $=id=>document.getElementById(id),card=$('card'),windowScene=$('windowScene');
let world=window.FrostWorld,hero=false,act=0,phase='frost',route='',busy=false,epoch=0,drag=null,hintTimer=0,altTimer=0,flakeBurst=0,soundOn=false,ac=null,music=null,voice=null,photoIndex=0,pull=0,fold=0,spin=0,cleaned=0,seenCells=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const q=new URLSearchParams(location.search),d=window.FROST_LETTER;
const get=(k,max=2000)=>String(q.get(k)??d[k]??'').slice(0,max);
function media(v){if(!v)return '';try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
let photos=q.getAll('photo').map(media).filter(Boolean);if(!photos.length)photos=(d.photos||[]).map(media).filter(Boolean);
let signature=null;try{signature=JSON.parse(q.get('signature')||'null')}catch{}
const cfg={to:get('to',60),from:get('from',60),letter:get('letter',10000),wish:get('wish',300),photos,voice:media(get('voice',1500)),music:media(get('music',1500))};
$('letterTo').textContent='亲爱的 '+cfg.to+'：';$('letterText').textContent=cfg.letter;$('letterFrom').textContent='—— '+cfg.from;$('finalName').textContent=cfg.to+'，圣诞快乐';$('finalWish').textContent=cfg.wish;
if(cfg.photos.length){$('photoButton').hidden=false;$('photoThumb').src=cfg.photos[0]}
if(cfg.voice)$('voiceButton').hidden=false;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const secs=ms=>reduced?Math.min(ms,140):ms;
const later=(fn,ms)=>{const e=epoch;return setTimeout(()=>{if(e===epoch)fn()},secs(ms))};
function chime(note=72){if(!soundOn)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();for(let k of [0,7,12]){const os=ac.createOscillator(),g=ac.createGain();os.type='sine';os.frequency.value=440*Math.pow(2,(note+k-69)/12);let t=ac.currentTime+k*.005;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045/(1+k*.14),t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.85);os.connect(g);g.connect(ac.destination);os.start(t);os.stop(t+.9)}}catch{}}
$('sound').onclick=()=>{soundOn=!soundOn;$('sound').setAttribute('aria-pressed',String(soundOn));$('sound').setAttribute('aria-label',soundOn?'关闭音乐':'开启音乐');if(cfg.music){music??=new Audio(cfg.music);music.loop=true;music.volume=.5;if(soundOn)music.play().catch(()=>{});else music.pause()}chime(72)};
function hint(text,alternate,fn){clearTimeout(hintTimer);clearTimeout(altTimer);$('hint').classList.remove('show');$('hint').textContent=text||'';$('alternate').hidden=true;$('alternate').onclick=null;if(text){hintTimer=later(()=>$('hint').classList.add('show'),3600);if(alternate&&fn)altTimer=later(()=>{$('alternate').textContent=alternate;$('alternate').onclick=fn;$('alternate').hidden=false},6400)}}
function clearHint(){hint('')}
function show(id,v=true){$(id).hidden=!v}
function setPhase(p,text,alt,fn){phase=p;card.dataset.phase=p;hint(text,alt,fn)}
function setHeader(label,headline){$('chapterLabel').textContent=label;$('headline').textContent=headline}
function setAct(n){epoch++;act=n;card.dataset.act=n;card.classList.remove('reading');[...$('progress').children].forEach((el,i)=>{el.classList.toggle('active',i===n);el.classList.toggle('done',i<n)});clearHint();drag=null;busy=false}
function flash(fn, x=50,y=50){if(busy)return;busy=true;clearHint();let e=epoch,f=$('transition');f.style.setProperty('--tx',x+'%');f.style.setProperty('--ty',y+'%');f.classList.remove('flash');void f.offsetWidth;f.classList.add('flash');chime(80);setTimeout(()=>{if(e!==epoch)return;fn();busy=false},secs(400))}
function art(name){const a=$('fallbackArt');show('fallbackArt');a.dataset.scene=name;a.classList.remove('zooming','warm-lit','open-warm');a.style.opacity='';a.style.transform=''}
function fallback(name){
 if(name==='house'){world?.hide();card.classList.remove('webgl');art(name);return}
 if(name==='star'){art(name);if(world){world.show(name);card.classList.add('webgl')}else card.classList.remove('webgl');return}
 if(world){show('fallbackArt',false);world.show(name);card.classList.add('webgl');return}
 card.classList.remove('webgl');art(name)
}
function revealTreeDetail(){if(!hero)return;hero=false;if(!world)return;world.show('tree');card.classList.add('webgl');const a=$('fallbackArt');a.classList.add('zooming');later(()=>{show('fallbackArt',false);a.classList.remove('zooming')},820)}

function hideWorld(){world?.hide();show('fallbackArt',false)}
card.addEventListener('worldlost',()=>{world=null;if(act===1)fallback('tree');else if(act===2)fallback(route==='warm'?'house':'star');else if(act===3)fallback('paper')});
function measure(el,c){const r=el.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,1.6);c.width=Math.round(r.width*dp);c.height=Math.round(r.height*dp);const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);return {g,w:r.width,h:r.height}}
let frostCtx,frostW,frostH,snowCtx,snowW,snowH,textureSeed=23;
function r(){textureSeed=(textureSeed*1664525+1013904223)>>>0;return textureSeed/4294967296}
function frostDraw(){
 const c=$('frost'),{g,w,h}=measure(c,c);frostCtx=g;frostW=w;frostH=h;textureSeed=135;
 g.clearRect(0,0,w,h);g.save();g.beginPath();for(let x of [.035,.515])for(let [a,b] of [[.04,.28],[.294,.498],[.512,.75]])g.rect(x*w,h*a,w*.45,h*(b-a));g.clip();
 const fog=g.createLinearGradient(0,0,w,h);fog.addColorStop(0,'rgba(247,249,247,.92)');fog.addColorStop(.45,'rgba(236,240,239,.89)');fog.addColorStop(1,'rgba(255,251,242,.94)');g.fillStyle=fog;g.fillRect(0,0,w,h);
 function fern(x,y,a,l,depth){if(depth<0||l<4)return;let ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.strokeStyle=depth>1?'rgba(255,255,255,.79)':'rgba(176,187,185,.28)';g.lineWidth=depth>1?1.0:.55;g.stroke();
  for(let i=1;i<5;i++){let t=i/5;for(let s of [-1,1])fern(x+(ex-x)*t,y+(ey-y)*t,a+s*(.66+r()*.38),l*(.33-.12*t),depth-1)}
 }
 for(let i=0;i<28;i++){let side=i%4, x=side===0?.04*w:side===1?.96*w:r()*w, y=side===2?.045*h:side===3?.75*h:r()*h*.73;let a=side===0?r()-.5:side===1?Math.PI+r()-.5:side===2?Math.PI/2+r()-.5:-Math.PI/2+r()-.5;fern(x,y,a,25+r()*62,2)}
 for(let i=0;i<4000;i++){let x=r()*w,y=r()*h*.79;g.fillStyle=r()>.45?'rgba(255,255,255,.45)':'rgba(171,184,181,.15)';let s=.4+r()*1.2;g.fillRect(x,y,s,s)}
 g.restore();
}
function erase(ctx,x,y,radius){ctx.save();ctx.globalCompositeOperation='destination-out';let gr=ctx.createRadialGradient(x,y,radius*.37,x,y,radius);gr.addColorStop(0,'rgba(0,0,0,.98)');gr.addColorStop(.65,'rgba(0,0,0,.8)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.restore()}
function eraseLine(ctx,p,last,rad){let dx=p.x-last.x,dy=p.y-last.y,n=Math.ceil(Math.hypot(dx,dy)/Math.max(4,rad*.27));for(let j=0;j<=n;j++){let f=n?j/n:0;erase(ctx,last.x+dx*f,last.y+dy*f,rad*(.88+r()*.17))}}
function local(e,el){let b=el.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}}
function point(e){return local(e,card)}
function dragControl(el,handlers){let state=null;
 el.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;if(handlers.allow&&!handlers.allow())return;e.preventDefault();el.setPointerCapture?.(e.pointerId);state={id:e.pointerId,start:point(e),last:point(e),moved:false};handlers.down?.(e,state)});
 el.addEventListener('pointermove',e=>{if(!state||e.pointerId!==state.id)return;const p=point(e);state.moved ||= Math.hypot(p.x-state.start.x,p.y-state.start.y)>6;handlers.move?.(e,state,p);state.last=p});
 const end=(e,cancel=false)=>{if(!state||e.pointerId!==state.id)return;const s=state;state=null;handlers.up?.(e,s,cancel);if(!cancel&&el.hasPointerCapture?.(e.pointerId))el.releasePointerCapture(e.pointerId)};
 el.addEventListener('pointerup',e=>end(e));el.addEventListener('pointercancel',e=>end(e,true));
 el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();handlers.key?.()}});
}
function frostReady(){if(phase!=='frost')return;show('latch');setPhase('latch','拨开窗闩','拨开窗闩',unlatch);chime(76)}
function frostWipe(e,s){let p=local(e,$('frost')),l=s.wipeLast||p;eraseLine(frostCtx,p,l,Math.max(27,frostW*.079));s.wipeLast=p;
 let key=Math.floor(p.x/23)+','+Math.floor(p.y/23);if(p.y<frostH*.78){if(!seenCells.has(key)){seenCells.add(key);cleaned++}}if(cleaned>=13)frostReady();}
dragControl($('frost'),{allow:()=>act===0&&(phase==='frost'||phase==='latch'),down:(e,s)=>{frostWipe(e,s);clearHint()},move:frostWipe,up:()=>{if(phase==='frost')hint('用指尖擦开薄霜','擦开霜面',autoWipe)},key:autoWipe});
function autoWipe(){if(phase!=='frost')return;let x=frostW*.62,y=frostH*.39;for(let i=0;i<17;i++)erase(frostCtx,x+(Math.sin(i*.7)*frostW*.13),y+Math.cos(i*.55)*frostH*.095,40);frostReady()}
function unlatch(){if(phase!=='latch')return;$('latch').classList.add('unlocked');show('pushWindow');setPhase('push','向外推开窗扇','推开窗扇',push);chime(66)}
function push(){if(phase!=='push'||busy)return;windowScene.classList.add('open');show('latch',false);show('pushWindow',false);clearHint();$('frost').style.opacity='0';setPhase('window-opening','');later(()=>{windowScene.classList.add('leaving');flash(()=>enterTree(),60,42)},620)}
$('latch').onclick=unlatch;dragControl($('latch'),{allow:()=>phase==='latch',up:unlatch,key:unlatch});$('pushWindow').onclick=push;dragControl($('pushWindow'),{allow:()=>phase==='push',up:push,key:push});
function reset(){setAct(0);hero=false;delete card.dataset.route;resetFruit();$('fruit').classList.remove('glowing');$('fruit').style.setProperty('--fruit-rot','0deg');world?.reset();hideWorld();show('windowScene');windowScene.className='window-scene';$('windowScene').style.opacity='';$('frost').style.opacity='1';$('frost').style.pointerEvents='auto';show('redBeyond');for(let id of ['latch','pushWindow','branchHot','berryHot','fruit','paths','warmUI','starUI','paperScene','endScene','photoModal'])show(id,false);$('latch').classList.remove('unlocked');$('miniLatch')?.classList.remove('unlocked');$('stamp').classList.remove('pressed');show('stampPrint',false);cleaned=0;seenCells=new Set();pull=fold=spin=0;route='';setHeader('WINTER TALE','霜枝来信');frostDraw();setPhase('frost','用指尖擦开薄霜','擦开霜面',autoWipe)}
function enterTree(){setAct(1);show('windowScene',false);hero=true;world?.hide();card.classList.remove('webgl');art('tree');show('branchHot');setHeader('THE CRYSTAL GROVE','霜林醒来');setPhase('bough','轻轻拨动闪光的霜枝','拨动霜枝',branchDone)}
function branchDone(){if(phase!=='bough')return;revealTreeDetail();world?.release();flakeBurst=22;show('branchHot',false);show('berryHot');setPhase('berry','摘下那颗红果','摘下红果',collect);chime(73)}
function branchDrag(e,s,p){let delta=(p.x-s.start.x)*.006+(p.y-s.start.y)*.004;world?.drag(clamp(delta,-.35,.36));if(Math.abs(delta)>.04)clearHint()}
dragControl($('branchHot'),{allow:()=>phase==='bough',down:revealTreeDetail,move:branchDrag,up:()=>{world?.release();branchDone()},key:branchDone});
$('branchHot').onclick=branchDone;
dragControl($('gestureArea'),{allow:()=>act===1&&phase!=='choose',down:(e,s)=>{s.spin=spin},move:(e,s,p)=>{if(s.moved)revealTreeDetail();spin=clamp(s.spin+(p.x-s.start.x)*.004,-.62,.62);world?.turn(spin)},up:()=>{},key:()=>{}});
function collect(){if(phase!=='berry')return;world?.collect();flakeBurst=42;show('berryHot',false);show('fruit');$('fruit').classList.add('glowing');setPhase('inspect','轻轻转一转红果','查看红果',choosePaths);chime(84);later(()=>{if(phase==='inspect')choosePaths()},5200)}
$('berryHot').onclick=collect;dragControl($('berryHot'),{allow:()=>phase==='berry',up:collect,key:collect});
function choosePaths(){if(phase!=='inspect')return;setPhase('choose','');$('fruit').classList.remove('glowing');show('paths');show('fruit',false);chime(74)}
dragControl($('fruit'),{allow:()=>phase==='inspect'||(act===2&&(phase==='warm-sweep'||phase==='star-socket')),down:(e,s)=>{$('fruit').classList.add('glowing');s.rot=0},move:(e,s,p)=>{if(phase==='inspect'){$('fruit').style.setProperty('--fruit-rot',(p.x-s.start.x)*2+'deg');$('fruit').querySelector('i').style.opacity='1';if(s.moved)clearHint()}else if(phase==='warm-sweep'){followFruit(p);const z=$('lightZone').getBoundingClientRect(),r=card.getBoundingClientRect();let x=p.x+r.left-z.left,y=p.y+r.top-z.top;if(x>=0&&x<z.width&&y>=0&&y<z.height)sweepAt(x,y)}else if(phase==='star-socket')followFruit(p)},up:(e,s)=>{if(phase==='inspect'){choosePaths();return}if(phase==='star-socket'){const p=point(e),b=$('starSocket').getBoundingClientRect(),r=card.getBoundingClientRect();if(Math.hypot(p.x-(b.x-r.x+b.width/2),p.y-(b.y-r.y+b.height/2))<85){socketDone()}else resetFruit()}else if(phase==='warm-sweep')resetFruit()},key:()=>{if(phase==='inspect')choosePaths();else if(phase==='star-socket')socketDone();else sweepComplete()}});
function followFruit(p){let f=$('fruit');f.style.left=(p.x-22)+'px';f.style.top=(p.y-22)+'px';f.style.bottom=f.style.right='auto';f.querySelector('.fruit-label').hidden=true}
function resetFruit(){let f=$('fruit');f.style.left=f.style.top='';f.style.bottom=f.style.right='';f.querySelector('.fruit-label').hidden=false}
function choose(which){if(phase!=='choose')return;route=which;flash(()=>enterRoute(),50,67)}
$('warmPath').onclick=()=>choose('warm');$('starPath').onclick=()=>choose('star');
function enterRoute(){setAct(2);show('paths',false);show('fruit');resetFruit();show('warmUI',route==='warm');show('starUI',route==='star');if(route==='warm'){fallback('house');setHeader('THE WARM WINDOW','循暖光');show('warmLatch',false);show('warmCasement',false);$('warmCasement').classList.remove('open');show('cord',false);show('warmLetter',false);$('warmLatch').classList.remove('unlocked');$('lightZone').classList.remove('lit');show('warmMark');drawSnow();setPhase('warm-sweep','让红果的光扫过薄雪','照亮窗台',sweepComplete)}else{fallback('star');setHeader('THE STAR BRANCH','循星枝');$('bridge').style.transform='';show('bridge');show('starSocket',false);show('starLetter',false);$('trailGlow').style.strokeDashoffset='1';setPhase('star-bridge','扶起垂落的细枝','扶起细枝',bridgeDone)}}
function drawSnow(){$('sillSnow').style.opacity='1';let {g,w,h}=measure($('sillSnow'),$('sillSnow'));snowCtx=g;snowW=w;snowH=h;cleaned=0;seenCells=new Set();let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.45,'rgba(255,255,255,.14)');gr.addColorStop(.7,'rgba(255,255,255,.86)');gr.addColorStop(1,'rgba(251,248,240,.95)');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<1050;i++){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(r()*w,h*(.6+.4*r()),.4+r()*2,0,Math.PI*2);g.fill()}g.globalCompositeOperation='destination-in';let soft=g.createRadialGradient(w*.5,h*.83,h*.13,w*.5,h*.83,w*.52);soft.addColorStop(0,'#fff');soft.addColorStop(.65,'#ffffffcc');soft.addColorStop(1,'#ffffff00');g.fillStyle=soft;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
function sweepAt(x,y){if(phase!=='warm-sweep')return;let z=$('lightZone');z.classList.add('lit');z.style.setProperty('--lx',x/snowW*100+'%');z.style.setProperty('--ly',y/snowH*100+'%');erase(snowCtx,x,y,42);let key=Math.floor(x/24)+','+Math.floor(y/24);if(!seenCells.has(key)){seenCells.add(key);cleaned++}world?.light(.15);if(cleaned>=9)sweepComplete()}
function sweepComplete(){if(phase!=='warm-sweep')return;resetFruit();$('lightZone').classList.add('lit');$('sillSnow').style.opacity='0';show('warmMark',false);show('warmCasement');show('warmLatch');show('fruit',false);setPhase('warm-latch','拨开小窗扇','拨开小窗',openWarm);chime(72)}
dragControl($('lightZone'),{allow:()=>phase==='warm-sweep',down:(e,s)=>{let p=local(e,$('lightZone'));sweepAt(p.x,p.y)},move:(e,s)=>{let p=local(e,$('lightZone'));sweepAt(p.x,p.y)},key:sweepComplete});
function openWarm(){if(phase!=='warm-latch')return;$('fallbackArt').classList.add('open-warm');$('warmCasement').classList.add('open');$('warmLatch').classList.add('unlocked');show('warmLatch',false);show('cord');setPhase('warm-cord','拉下细细的灯绳','拉亮灯绳',lightDone);chime(65)}
$('warmLatch').onclick=openWarm;dragControl($('warmLatch'),{allow:()=>phase==='warm-latch',up:openWarm,key:openWarm});
function lightDone(){if(phase!=='warm-cord')return;$('fallbackArt').classList.add('warm-lit');world?.light(1);$('cord').style.setProperty('--cord','0px');show('cord',false);show('warmLetter');setPhase('warm-found','拾起灯影中的来信','拾起信件',found);chime(81)}
dragControl($('cord'),{allow:()=>phase==='warm-cord',move:(e,s,p)=>{$('cord').style.setProperty('--cord',clamp(p.y-s.start.y,0,66)+'px')},up:lightDone,key:lightDone});
$('warmLetter').onclick=found;
function bridgeDone(){if(phase!=='star-bridge')return;world?.bridge(1);$('bridge').style.transform='rotate(-35deg) scale(.7)';show('bridge',false);show('starSocket');setPhase('star-socket','把红果送进枝梢的缺口','嵌入红果',socketDone);chime(75)}
dragControl($('bridge'),{allow:()=>phase==='star-bridge',move:(e,s,p)=>{let t=clamp((s.start.y-p.y)/90+Math.abs(p.x-s.start.x)/140);world?.bridge(t);$('bridge').style.transform='translateY('+(-t*35)+'px) rotate('+(-35*t)+'deg)'},up:bridgeDone,key:bridgeDone});
$('bridge').onclick=bridgeDone;
function socketDone(){if(phase!=='star-socket')return;show('fruit',false);show('starSocket',false);resetFruit();setPhase('star-light','');let glow=$('trailGlow');glow.style.transition='stroke-dashoffset '+(reduced?.15:2.2)+'s linear';glow.style.strokeDashoffset='0';chime(84);later(()=>{show('starLetter');setPhase('star-found','拾起枝间的信','拾起信件',found);chime(88)},2250)}
$('starSocket').onclick=socketDone;$('starLetter').onclick=found;
function found(){if(!['warm-found','star-found'].includes(phase)||busy)return;flash(()=>enterPaper(),60,55)}
function enterPaper(){setAct(3);show('warmUI',false);show('starUI',false);show('fruit',false);fallback('paper');show('paperScene');show('envelope');show('popBook',false);show('letter',false);show('paperTable');pull=fold=0;card.style.setProperty('--pull',0);card.style.setProperty('--fold',0);setHeader('A LETTER UNFOLDS','纸里风景');setPhase('pull','捏住纸角，慢慢抽出信纸','抽出信纸',pullDone)}
function setPull(v){pull=clamp(v);card.style.setProperty('--pull',pull);if(pull>.05)clearHint()}
function pullDone(){if(phase!=='pull')return;setPull(1);$('envelope').style.opacity='0';$('envelope').style.transform='translateY(80px) rotate(4deg)';setPhase('paper-transit','');chime(67);later(()=>{show('envelope',false);$('envelope').style.opacity='';$('envelope').style.transform='';show('popBook');$('bakedBook').className=route==='warm'?'warm-book':'star-book';world?.paperChoice(route);show('housePop',route==='warm');show('starPop',route==='star');show('readLetter',false);setPhase('fold','沿折痕慢慢掀开','掀开折页',()=>{setFold(1)})},450)}
dragControl($('pullLetter'),{allow:()=>phase==='pull',down:(e,s)=>{s.value=pull},move:(e,s,p)=>setPull(s.value+(s.start.y-p.y)/150),up:(e,s,cancel)=>{if(!cancel&&(!s.moved||pull>.92))pullDone();else if(pull<=.92)hint('继续抽出信纸','抽出信纸',pullDone)},key:pullDone});
function setFold(v){fold=clamp(v);world?.fold(fold);card.style.setProperty('--fold',fold);show('readLetter',fold>.94);if(fold>.94){clearHint();chime(77)}else if(fold>.05)clearHint()}
dragControl($('foldControl'),{allow:()=>phase==='fold',down:(e,s)=>{s.value=fold},move:(e,s,p)=>setFold(s.value+(p.x-s.start.x)/135+(s.start.y-p.y)/170),up:(e,s,cancel)=>{if(!cancel&&!s.moved)setFold(fold>.94?0:1);else if(fold>.94)setFold(1)},key:()=>setFold(fold>.94?0:1)});
$('foldControl').onclick=()=>{};$('readLetter').onclick=async()=>{if(phase!=='fold'||fold<.94||busy)return;busy=true;clearHint();const e=epoch;await window.LetterFont?.beforeReveal();if(e!==epoch)return;card.classList.add('reading');show('paperTable',false);show('letter');$('letter').querySelector('.letter-scroll').scrollTop=0;drawSignature();busy=false;setPhase('letter','');chime(69)};
function drawSignature(){if(!Array.isArray(signature)||!signature.length)return;const cv=$('signature');cv.hidden=false;cv.width=620;cv.height=180;const g=cv.getContext('2d');g.strokeStyle='#853a31';g.lineCap='round';g.lineJoin='round';g.lineWidth=3;for(let s of signature.slice(0,40)){if(!Array.isArray(s))continue;g.beginPath();s.slice(0,500).forEach((p,i)=>{if(!p||!Number.isFinite(+p.x)||!Number.isFinite(+p.y))return;let x=clamp(+p.x)*cv.width,y=clamp(+p.y)*cv.height;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}}
$('finish').onclick=()=>{if(phase==='letter')flash(ending,50,80)};
function ending(){setAct(4);hideWorld();show('paperScene',false);show('windowScene');windowScene.className='window-scene returning end';show('redBeyond');$('frost').style.opacity='0';$('frost').style.pointerEvents='none';show('latch',false);show('pushWindow',false);show('endScene');$('endPaper').className=route==='warm'?'end-warm':'end-starry';$('endPaper').replaceChildren();card.dataset.route=route;setPhase('end','');chime(84)}
dragControl($('stamp'),{allow:()=>phase==='end',down:()=>{$('stamp').classList.add('pressed')},up:(e,s,cancel)=>{$('stamp').classList.remove('pressed');if(!cancel){show('stampPrint');chime(65)}},key:()=>{show('stampPrint');chime(65)}});
$('stamp').onclick=()=>{if(phase==='end')show('stampPrint')};
$('restart').onclick=()=>{voice?.pause();reset()};
$('photoButton').onclick=()=>{photoIndex=0;$('fullPhoto').src=photos[0];show('photoModal');show('nextPhoto',photos.length>1)};
$('closePhoto').onclick=()=>show('photoModal',false);$('nextPhoto').onclick=()=>{$('fullPhoto').src=photos[++photoIndex%photos.length]};
$('voiceButton').onclick=()=>{if(!cfg.voice)return;voice??=new Audio(cfg.voice);if(voice.paused){voice.play().then(()=>{$('voiceButton').textContent='Ⅱ'}).catch(()=>{$('voiceButton').textContent='↻'})}else{voice.pause();$('voiceButton').textContent='♫'}voice.onended=()=>{$('voiceButton').textContent='♫'}};
$('trailBase').setAttribute('pathLength','1');$('trailGlow').setAttribute('pathLength','1');
const flakeCanvas=$('flakes');let flakeCtx,fw=1,fh=1;let flakes=[];
function resizeFlakes(){let {g,w,h}=measure(flakeCanvas,flakeCanvas);flakeCtx=g;fw=w;fh=h;flakes=Array.from({length:42},()=>({x:r()*w,y:r()*h,z:.3+r(),v:.2+r()*.72}))}
new ResizeObserver(()=>{resizeFlakes();if(act===0&&phase==='frost')frostDraw()}).observe(card);
function render(t){requestAnimationFrame(render);if(act===1){for(let [id,key,fx,fy] of [['branchHot','branch',.32,.48],['berryHot','berry',.64,.51]]){if($(id).hidden)continue;let p=(!hero?world?.point(key):null)||{x:card.clientWidth*(key==='branch'?.68:.68),y:card.clientHeight*(key==='branch'?.60:.66)};$(id).style.left=clamp(p.x,30,card.clientWidth-30)+'px';$(id).style.top=clamp(p.y,145,card.clientHeight-100)+'px'}}
 if(!flakeCtx||reduced||document.hidden)return;flakeCtx.clearRect(0,0,fw,fh);if(act===0||act===4)return;
 for(let f of flakes){f.y+=f.v+(flakeBurst>0?1.6:0);f.x+=Math.sin(t*.0007+f.z)*.15;if(f.y>fh){f.y=0;f.x=r()*fw}flakeCtx.globalAlpha=.15+f.z*.28;flakeCtx.fillStyle='#fffef6';flakeCtx.beginPath();flakeCtx.arc(f.x,f.y,f.z*.9,0,7);flakeCtx.fill()}flakeCtx.globalAlpha=1;if(flakeBurst>0)flakeBurst-=.35;
}
for(let src of ['tree.webp','warm.webp','star.webp','ruby.webp','paper-house.webp','paper-star.webp']){const img=new Image();img.src=src}
resizeFlakes();requestAnimationFrame(render);reset();
})();
