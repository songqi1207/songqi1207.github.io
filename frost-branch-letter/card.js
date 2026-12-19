/* Five-act original interactive narrative. Every branch has a complete ending. */
(async() => {'use strict';
const $=id=>document.getElementById(id),card=$('card'),windowScene=$('windowScene');
const scene=window.FrostScene; let world=null,hero=false,act=0,phase='frost',route='',busy=false,epoch=0,drag=null,hintTimer=0,altTimer=0,flakeBurst=0,soundOn=false,ac=null,music=null,voice=null,photoIndex=0,pull=0,fold=0,spin=0,cleaned=0,seenCells=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const q=new URLSearchParams(location.search),d={...window.FROST_LETTER};
if(q.has('id')){try{const saved=await window.GreetingCards.load('frost-branch-letter');for(const [k,v] of Object.entries(saved||{}))if(v!==''&&v!=null)d[k]=v;}catch(e){window.GreetingCards.error(e.message);return}}
if(q.has('msg')){const parts=d.letter.split(/\n\n/);parts[Math.floor(parts.length/2)]=q.get('msg').slice(0,10000);d.letter=parts.join('\n\n')}

const get=(k,max=2000)=>String(q.get(k)??d[k]??'').slice(0,max);
function media(v){if(!v)return '';try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
let photos=q.getAll('photo').map(media).filter(Boolean);if(!photos.length)photos=(d.photos||[]).map(media).filter(Boolean);
let signature=d.handwriting||null;try{if(q.has('signature'))signature=JSON.parse(q.get('signature'))}catch{}
const cfg={to:get('to',60),from:get('from',60),letter:get('letter',10000),wish:get('wish',300),photos,voice:media(get('voice',1500)),music:media(get('music',1500))};
card.dataset.longName=String(cfg.to.length>16);$('letterTo').textContent=cfg.to==='亲爱的你'?'亲爱的你：':('亲爱的 '+cfg.to+'：');$('dedication').textContent='来自 '+cfg.from;$('paperAddress').textContent='To · '+(cfg.to.length>16?'亲爱的你':cfg.to);$('paperAddress').setAttribute('aria-label','写给 '+cfg.to);$('letterText').textContent=cfg.letter;$('letterFrom').textContent='—— '+cfg.from;$('finalName').textContent=cfg.to+'，圣诞快乐';$('finalWish').textContent=cfg.wish;
if(cfg.photos.length){$('photoButton').hidden=false;$('photoThumb').src=cfg.photos[0]}
if(cfg.voice)$('voiceButton').hidden=false;
$('letterKeepsakes').hidden=!(cfg.voice||cfg.photos.length);$('letterPhoto').hidden=!cfg.photos.length;$('letterVoice').hidden=!cfg.voice;
$('replyTo').textContent='写给 '+cfg.from;
const replyDefault='收到你的圣诞来信啦。谢谢你特意为我准备的这份心意，也祝你圣诞快乐！';
$('replyText').value=replyDefault;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const secs=ms=>reduced?Math.min(ms,140):ms;
const later=(fn,ms)=>{const e=epoch;return setTimeout(()=>{if(e===epoch)fn()},secs(ms))};
function chime(note=72){if(!soundOn)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();for(let k of [0,7,12]){const os=ac.createOscillator(),g=ac.createGain();os.type='sine';os.frequency.value=440*Math.pow(2,(note+k-69)/12);let t=ac.currentTime+k*.005;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045/(1+k*.14),t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.85);os.connect(g);g.connect(ac.destination);os.start(t);os.stop(t+.9)}}catch{}}
/* Audible autoplay is usually blocked: the first real gesture unlocks our music.
   An explicit pause remains respected through the entire card and replay. */
let musicChoice=false,musicAttempt=0,musicDucked=false;
function syncSound(v){soundOn=v;$('sound').setAttribute('aria-pressed',String(v));$('sound').setAttribute('aria-label',v?'关闭背景音乐':'开启背景音乐');$('sound').title=v?'关闭背景音乐':'开启背景音乐'}
function setMusicVolume(){if(music)music.volume=musicDucked?.12:.38}
function startMusic(){if(!cfg.music){syncSound(true);return}if(!music){music=new Audio(cfg.music);music.loop=true;music.preload='auto';music.addEventListener('error',()=>{syncSound(false)})}setMusicVolume();const seq=++musicAttempt;music.play().then(()=>{if(seq===musicAttempt)syncSound(true)}).catch(()=>{if(seq===musicAttempt)syncSound(false)})}
function stopMusic(){musicAttempt++;music?.pause();syncSound(false)}
function firstMusic(e){if(musicChoice||e.target.closest?.('#sound,#voiceButton,#letterVoice,#replyModal'))return;musicChoice=true;startMusic()}
card.addEventListener('pointerup',firstMusic,{capture:true});
card.addEventListener('click',firstMusic,{capture:true});
card.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))firstMusic(e)},{capture:true});
$('sound').onclick=()=>{musicChoice=true;if(soundOn||music&&!music.paused)stopMusic();else startMusic()};
let guideAnchor=null,traceTimer=0;
const guidePoints={frost:[.62,.39],latch:'latch',push:'pushWindow',bough:'branchHot',berry:'berryHot',inspect:'fruit', 'warm-sweep':[.48,.67],'warm-latch':'warmLatch','warm-cord':'cord','warm-prism':'prism','warm-found':'warmLetter','star-bridge':'bridge','star-socket':'starSocket','star-found':'starLetter',pull:'pullLetter',fold:'foldControl','paper-light':'paperLight','paper-snow':'paperSnow'};
function guideAt(pos){const g=$('guide');if(!pos){g.hidden=true;return}const r=card.getBoundingClientRect();let x,y;if(typeof pos==='string'){const a=$(pos).getBoundingClientRect();x=a.left-r.left+a.width*.5;y=a.top-r.top+a.height*(pos==='pullLetter'?.12:.5)}else{x=pos[0]*r.width;y=pos[1]*r.height}g.style.left=clamp(x,25,r.width-25)+'px';g.style.top=clamp(y,95,r.height-105)+'px';g.hidden=false;g.dataset.kind=phase}
function hint(text,alternate,fn){$('hint').removeAttribute('aria-label');clearTimeout(hintTimer);clearTimeout(altTimer);$('hint').classList.toggle('show',!!text);$('hint').textContent=text||'';$('alternate').hidden=true;$('alternate').onclick=null;guideAnchor=text?guidePoints[phase]:null;guideAt(guideAnchor);if(text&&alternate&&fn)altTimer=later(()=>{$('alternate').textContent=alternate;$('alternate').onclick=fn;$('alternate').hidden=false},2500)}
function clearHint(){hint('')}
function show(id,v=true){$(id).hidden=!v}
function setPhase(p,text,alt,fn){clearTimeout(traceTimer);phase=p;card.dataset.phase=p;hint(text,alt,fn);const thread=$('senderThread');let line='';
 if(p==='frost')line=cfg.to==='亲爱的你'||cfg.to.length>16?'有一份心意，想在这个冬夜送给你。':'给 '+cfg.to+'，一份冬夜里的心意。';
 else if(['bough','tree-trace','berry'].includes(p))line='想把冬天里的一点光，悄悄留给你。';
 else if(['inspect','ruby-reveal','wisps','choose'].includes(p))line='这颗红果里，藏着一份惦记。';
 else if(p.startsWith('warm-')||p==='prism-lit')line='愿你回头的时候，总有一盏灯亮着。';
 else if(p.startsWith('star-'))line='再远的距离，也挡不住一份惦念。';
 else if(['pull','fold','paper-transit','paper-light','paper-snow','paper-ready'].includes(p))line='这封信，是特意为你准备的。';
 thread.textContent=line;thread.hidden=!line;
}
function setHeader(label,headline){$('chapterLabel').textContent=label;$('headline').textContent=headline}
function setAct(n){epoch++;scene.reset();act=n;card.dataset.act=n;card.classList.remove('reading');[...$('progress').children].forEach((el,i)=>{el.classList.toggle('active',i===n);el.classList.toggle('done',i<n)});clearHint();drag=null;busy=false}
function flash(fn,x=50,y=50){if(busy)return;busy=true;clearHint();const c=$('sceneCarry');let src=act===0?'window.webp':act===1?scene.snapshot():act===2?(route==='warm'?'warm.webp':'star.webp'):(route==='warm'?'warm.webp':'star.webp');c.style.backgroundImage='url("'+src+'")';c.style.backgroundSize=act===1?'100% 100%':'cover';c.style.transformOrigin=x+'% '+y+'%';c.hidden=false;c.getAnimations().forEach(a=>a.cancel());fn();busy=true;const motion=c.animate([{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:.55,transform:'scale(1.18)',filter:'blur(1.5px)',offset:.48},{opacity:0,transform:'scale(1.5)',filter:'blur(8px)'}],{duration:secs(980),easing:'cubic-bezier(.35,.12,.2,1)',fill:'forwards'});motion.finished.catch(()=>{}).then(()=>{c.hidden=true;busy=false});chime(80)}
function art(name){const a=$('fallbackArt');show('fallbackArt');a.dataset.scene=name;a.classList.remove('zooming','warm-lit','open-warm','paper-backdrop');a.style.opacity='';a.style.transform=''}
function fallback(name){scene.showTree(false);art(name);card.classList.remove('webgl')}
function revealTreeDetail(){hero=false;scene.showTree(true);show('fallbackArt',false)}
function hideWorld(){scene.showTree(false);show('fallbackArt',false)}
function measure(el,c){const r=el.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,1.6);c.width=Math.round(r.width*dp);c.height=Math.round(r.height*dp);const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);return {g,w:r.width,h:r.height}}
let frostCtx,frostW,frostH,snowCtx,snowW,snowH,textureSeed=23;
function r(){textureSeed=(textureSeed*1664525+1013904223)>>>0;return textureSeed/4294967296}
function frostDraw(){
 const c=$('frost'),{g,w,h}=measure(c,c);frostCtx=g;frostW=w;frostH=h;textureSeed=135;
 g.clearRect(0,0,w,h);g.save();
 const fog=g.createLinearGradient(0,0,w,h);fog.addColorStop(0,'rgba(247,249,247,.92)');fog.addColorStop(.45,'rgba(236,240,239,.89)');fog.addColorStop(1,'rgba(255,251,242,.94)');g.fillStyle=fog;g.fillRect(0,0,w,h);
 function fern(x,y,a,l,depth){if(depth<0||l<4)return;let ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.strokeStyle=depth>1?'rgba(255,255,255,.79)':'rgba(176,187,185,.28)';g.lineWidth=depth>1?1.0:.55;g.stroke();
  for(let i=1;i<5;i++){let t=i/5;for(let s of [-1,1])fern(x+(ex-x)*t,y+(ey-y)*t,a+s*(.66+r()*.38),l*(.33-.12*t),depth-1)}
 }
 for(let i=0;i<28;i++){let side=i%4, x=side===0?.04*w:side===1?.96*w:r()*w, y=side===2?.045*h:side===3?.75*h:r()*h*.73;let a=side===0?r()-.5:side===1?Math.PI+r()-.5:side===2?Math.PI/2+r()-.5:-Math.PI/2+r()-.5;fern(x,y,a,25+r()*62,2)}
 for(let i=0;i<4000;i++){let x=r()*w,y=r()*h*.79;g.fillStyle=r()>.45?'rgba(255,255,255,.45)':'rgba(171,184,181,.15)';let s=.4+r()*1.2;g.fillRect(x,y,s,s)}
 g.restore();
 // Match the image's actual glass panes in cover coordinates; soften every edge.
 const mask=document.createElement('canvas');mask.width=c.width;mask.height=c.height;
 const m=mask.getContext('2d'),dp=c.width/w,scale=Math.max(w/900,h/1274),ox=(w-900*scale)/2,oy=(h-1274*scale)/2;
 m.setTransform(dp,0,0,dp,0,0);
 for(const [x1,x2] of [[.18,.475],[.528,.825]])for(const [y1,y2] of [[.045,.282],[.296,.5],[.51,.746]]){
  const x=ox+x1*900*scale,y=oy+y1*1274*scale,W=(x2-x1)*900*scale,H=(y2-y1)*1274*scale;
   // Compose both gradients in a pane-sized buffer so the frame stays clear.
  const pane=document.createElement('canvas');pane.width=Math.ceil(W*dp);pane.height=Math.ceil(H*dp);
  const pg=pane.getContext('2d'),px=pg.createLinearGradient(0,0,pane.width,0),py=pg.createLinearGradient(0,0,0,pane.height);
  for(const [k,a] of [[0,0],[.12,.5],[.32,1],[.7,1],[.88,.5],[1,0]]){px.addColorStop(k,'rgba(255,255,255,'+a+')');py.addColorStop(k,'rgba(255,255,255,'+a+')')}
  pg.fillStyle=px;pg.fillRect(0,0,pane.width,pane.height);pg.globalCompositeOperation='destination-in';pg.fillStyle=py;pg.fillRect(0,0,pane.width,pane.height);m.drawImage(pane,x,y,W,H);
 }
 g.save();g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,w,h);g.restore();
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
 let key=Math.floor(p.x/23)+','+Math.floor(p.y/23);if(p.y<frostH*.78){if(!seenCells.has(key)){seenCells.add(key);cleaned++}}if(cleaned>=11)frostReady();}
dragControl($('frost'),{allow:()=>act===0&&(phase==='frost'||phase==='latch'),down:(e,s)=>{frostWipe(e,s)},move:frostWipe,up:()=>{if(phase==='frost')hint('用指尖擦开薄霜','擦开霜面',autoWipe)},key:autoWipe});
function autoWipe(){if(phase!=='frost')return;let x=frostW*.62,y=frostH*.39;for(let i=0;i<17;i++)erase(frostCtx,x+(Math.sin(i*.7)*frostW*.13),y+Math.cos(i*.55)*frostH*.095,40);frostReady()}
function unlatch(){if(phase!=='latch')return;$('latch').classList.add('unlocked');show('pushWindow');setPhase('push','向外推开窗扇','推开窗扇',push);chime(66)}
function push(){if(phase!=='push'||busy)return;windowScene.classList.add('open');show('latch',false);show('pushWindow',false);$('frost').style.opacity='0';setPhase('window-opening','');later(()=>{let layer=windowScene;let e=epoch;enterTree();show('windowScene');layer.classList.add('leaving');layer.style.pointerEvents='none';later(()=>{show('windowScene',false);layer.style.pointerEvents=''},1250)},450)}
$('latch').onclick=unlatch;dragControl($('latch'),{allow:()=>phase==='latch',up:unlatch,key:unlatch});$('pushWindow').onclick=push;dragControl($('pushWindow'),{allow:()=>phase==='push',up:push,key:push});
function reset(){setAct(0);hero=false;delete card.dataset.route;resetFruit();$('fruit').classList.remove('glowing','inspect');$('card').classList.remove('finale');$('sceneCarry').hidden=true;$('fruit').style.setProperty('--fruit-rot','0deg');world?.reset();hideWorld();show('windowScene');windowScene.className='window-scene';$('windowScene').style.opacity='';$('frost').style.opacity='1';$('frost').style.pointerEvents='auto';show('redBeyond');for(let id of ['latch','pushWindow','branchHot','berryHot','fruit','paths','warmUI','starUI','paperScene','endScene','photoModal','traceZone','wispZone','clue','starTrace','prismStage','paperLight','paperSnow','finalMagic','warmRuby','socketRuby','replyModal'])show(id,false);$('latch').classList.remove('unlocked');$('miniLatch')?.classList.remove('unlocked');$('stamp').classList.remove('pressed');$('stamp').setAttribute('aria-label','按下印章');show('stampPrint',false);cleaned=0;seenCells=new Set();pull=fold=spin=0;route='';setHeader('WINTER TALE','霜枝来信');frostDraw();setPhase('frost','用指尖擦开薄霜','擦开霜面',autoWipe)}
function enterTree(){setAct(1);show('windowScene',false);hero=false;hideWorld();scene.showTree(true);show('branchHot');setHeader('THE CRYSTAL GROVE','霜林醒来');setPhase('bough','拨一拨闪光的枝梢','拨动霜枝',branchDone)}
function branchDone(){if(phase!=='bough')return;scene.sway(0);const b=scene.branchPos();scene.burst(b.x,b.y,45);flakeBurst=22;show('branchHot',false);show('traceZone');scene.setMode('trace');setPhase('tree-trace','触碰枝梢，让花苞亮起来','让枝梢亮起来',autoTrace);chime(73)}
function traceResult(r){if(!r.added)return;chime(72+r.count*2);const total=phase==='tree-trace'?3:phase==='wisps'?5:4;
 $('hint').textContent=(phase==='wisps'?'微光正向你靠近':phase==='star-trace'?'星光为你亮起':'枝梢正在苏醒');$('hint').setAttribute('aria-label','已点亮 '+r.count+' / '+total);
 if(r.done){clearTimeout(altTimer);$('alternate').hidden=true;$('hint').textContent='这些光，都为你而亮';const p=phase;later(()=>{if(phase!==p)return;show(p==='tree-trace'?'traceZone':p==='wisps'?'wispZone':'starTrace',false);scene.setMode('');if(p==='tree-trace'){show('berryHot');setPhase('berry','摘下那颗红果','摘下红果',collect)}else if(p==='wisps'){show('fruit',false);show('paths');setPhase('choose','选一份你想收到的冬日心意')}else{show('starLetter');setPhase('star-found','枝间的信，正等着你','拾起信件',found)}},550)}}
function autoTrace(){clearTimeout(traceTimer);const origin=phase;if(!['tree-trace','wisps','star-trace'].includes(origin))return;
 const r=scene.autoHit();traceResult(r);if(r.added&&!r.done)traceTimer=later(()=>{if(phase===origin)autoTrace()},260);
}
function traceTouched(r){traceResult(r);if(r.added&&!r.done){clearTimeout(traceTimer);const origin=phase;const e=epoch;traceTimer=setTimeout(()=>{if(phase===origin&&epoch===e)autoTrace()},1500)}}
for(let [id,p] of [['traceZone','tree-trace'],['wispZone','wisps'],['starTrace','star-trace']])dragControl($(id),{allow:()=>phase===p,down:(e)=>traceTouched(scene.hit(...Object.values(point(e)))),move:(e,s,c)=>traceTouched(scene.hit(c.x,c.y)),key:autoTrace});

function branchDrag(e,s,p){let delta=(p.x-s.start.x)*.006+(p.y-s.start.y)*.004;scene.sway(clamp(delta*50,-22,22))}
dragControl($('branchHot'),{allow:()=>phase==='bough',down:()=>{},move:branchDrag,up:(e,s,c)=>{scene.sway(0);if(!c)branchDone()},key:branchDone});
$('branchHot').onclick=branchDone;
dragControl($('gestureArea'),{allow:()=>act===1&&phase==='bough',down:(e,s)=>{s.spin=spin},move:(e,s,p)=>{spin=clamp((p.x-s.start.x)*.5,-18,18);scene.sway(spin)},up:()=>{scene.sway(0)},key:()=>{}});
let rubyRotation=0, rubyTravel=0;
function collect(){if(phase!=='berry')return;const p=scene.pickPos();scene.removeBerry();scene.burst(p.x,p.y,44);show('berryHot',false);show('fruit');const f=$('fruit');f.classList.add('glowing','inspect');rubyRotation=0;rubyTravel=0;f.style.setProperty('--fruit-rot','0deg');f.querySelector('i').style.opacity='.25';setPhase('inspect','旋转红果，让星光显现','转动红果',revealRuby);const r=f.getBoundingClientRect(),c=card.getBoundingClientRect();f.animate([{transform:'translate('+(p.x-r.left+c.left-r.width/2)+'px,'+(p.y-r.top+c.top-r.height/2)+'px) scale(.22)'},{transform:'translate(0,0) scale(1)'}],{duration:secs(850),easing:'cubic-bezier(.18,.72,.26,1)'});chime(84)}
$('berryHot').onclick=collect;dragControl($('berryHot'),{allow:()=>phase==='berry',up:(e,s,c)=>{if(!c)collect()},key:collect});
function revealRuby(){if(phase!=='inspect')return;const f=$('fruit');f.querySelector('i').style.opacity='1';f.classList.add('revealed');show('clue');setPhase('ruby-reveal','');chime(88);later(()=>{show('clue',false);f.classList.remove('inspect','revealed');show('fruit',true);show('wispZone');scene.setMode('wisps');setPhase('wisps','轻触微光，它们会向你靠近','让微光聚拢',autoTrace)},1250)}
dragControl($('fruit'),{allow:()=>phase==='inspect'||(act===2&&(phase==='warm-sweep'||phase==='star-socket')),down:()=>{$('fruit').classList.add('glowing')},move:(e,s,p)=>{if(phase==='inspect'){let diff=p.x-s.last.x+(s.last.y-p.y)*.7;rubyTravel+=Math.abs(diff);rubyRotation+=diff*1.8;$('fruit').style.setProperty('--fruit-rot',rubyRotation+'deg');$('fruit').querySelector('i').style.opacity=String(.25+Math.min(.7,rubyTravel/150));if(rubyTravel>115)revealRuby()}else if(phase==='warm-sweep'){followFruit(p);const z=$('lightZone').getBoundingClientRect(),r=card.getBoundingClientRect();let x=p.x+r.left-z.left,y=p.y+r.top-z.top;if(x>=0&&x<z.width&&y>=0&&y<z.height)sweepAt(x,y)}else if(phase==='star-socket')followFruit(p)},up:(e,s,c)=>{if(c)return;if(phase==='inspect'){if(!s.moved){rubyRotation+=35;rubyTravel+=35;$('fruit').style.setProperty('--fruit-rot',rubyRotation+'deg');if(rubyTravel>100)revealRuby()}return}if(phase==='star-socket'){const p=point(e),b=$('starSocket').getBoundingClientRect(),r=card.getBoundingClientRect();if(Math.hypot(p.x-(b.x-r.x+b.width/2),p.y-(b.y-r.y+b.height/2))<85){socketDone()}else resetFruit()}else if(phase==='warm-sweep')resetFruit()},key:()=>{if(phase==='inspect')revealRuby();else if(phase==='star-socket')socketDone();else sweepComplete()}});
function followFruit(p){let f=$('fruit');f.style.left=(p.x-22)+'px';f.style.top=(p.y-22)+'px';f.style.bottom=f.style.right='auto';f.querySelector('.fruit-label').hidden=true}
function resetFruit(){let f=$('fruit');f.style.left=f.style.top='';f.style.bottom=f.style.right='';f.querySelector('.fruit-label').hidden=false}
function choose(which){if(phase!=='choose')return;route=which;flash(()=>enterRoute(),50,67)}
$('warmPath').onclick=()=>choose('warm');$('starPath').onclick=()=>choose('star');
function enterRoute(){setAct(2);show('paths',false);show('fruit');resetFruit();show('prismStage',false);show('starTrace',false);show('warmRuby',false);show('socketRuby',false);show('warmUI',route==='warm');show('starUI',route==='star');if(route==='warm'){fallback('house');setHeader('THE WARM WINDOW','循暖光');show('warmLatch',false);show('warmCasement',false);$('warmCasement').classList.remove('open');show('cord',false);show('warmLetter',false);$('warmLatch').classList.remove('unlocked');$('lightZone').classList.remove('lit');show('warmMark');drawSnow();setPhase('warm-sweep','让红果的光扫过薄雪','照亮窗台',sweepComplete)}else{fallback('star');setHeader('THE STAR BRANCH','循星枝');$('bridge').style.transform='';show('bridge');show('starSocket',false);show('starLetter',false);$('trailGlow').style.strokeDashoffset='1';setPhase('star-bridge','扶起垂落的细枝','扶起细枝',bridgeDone)}}
function drawSnow(){$('sillSnow').style.opacity='1';let {g,w,h}=measure($('sillSnow'),$('sillSnow'));snowCtx=g;snowW=w;snowH=h;cleaned=0;seenCells=new Set();let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.45,'rgba(255,255,255,.14)');gr.addColorStop(.7,'rgba(255,255,255,.86)');gr.addColorStop(1,'rgba(251,248,240,.95)');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<1050;i++){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(r()*w,h*(.6+.4*r()),.4+r()*2,0,Math.PI*2);g.fill()}g.globalCompositeOperation='destination-in';let soft=g.createRadialGradient(w*.5,h*.83,h*.13,w*.5,h*.83,w*.52);soft.addColorStop(0,'#fff');soft.addColorStop(.65,'#ffffffcc');soft.addColorStop(1,'#ffffff00');g.fillStyle=soft;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
function sweepAt(x,y){if(phase!=='warm-sweep')return;let z=$('lightZone');z.classList.add('lit');z.style.setProperty('--lx',x/snowW*100+'%');z.style.setProperty('--ly',y/snowH*100+'%');erase(snowCtx,x,y,42);let key=Math.floor(x/24)+','+Math.floor(y/24);if(!seenCells.has(key)){seenCells.add(key);cleaned++}world?.light(.15);if(cleaned>=9)sweepComplete()}
function sweepComplete(){if(phase!=='warm-sweep')return;resetFruit();$('lightZone').classList.add('lit');$('sillSnow').style.opacity='0';show('warmMark',false);show('warmCasement');show('warmLatch');show('fruit',false);show('warmRuby');setPhase('warm-latch','拨开小窗扇','拨开小窗',openWarm);chime(72)}
dragControl($('lightZone'),{allow:()=>phase==='warm-sweep',down:(e,s)=>{let p=local(e,$('lightZone'));sweepAt(p.x,p.y)},move:(e,s)=>{let p=local(e,$('lightZone'));sweepAt(p.x,p.y)},key:sweepComplete});
function openWarm(){if(phase!=='warm-latch')return;$('fallbackArt').classList.add('open-warm');$('warmCasement').classList.add('open');$('warmLatch').classList.add('unlocked');show('warmLatch',false);show('cord');setPhase('warm-cord','拉下细细的灯绳','拉亮灯绳',lightDone);chime(65)}
$('warmLatch').onclick=openWarm;dragControl($('warmLatch'),{allow:()=>phase==='warm-latch',up:openWarm,key:openWarm});
let prismAngle=-38;
function prismGoal(){const r=$('prismStage').getBoundingClientRect();return Math.atan2(r.height*.16,r.width*.51)*180/Math.PI}
function setPrism(a){prismAngle=clamp(a,-72,72);const b=$('prismStage').getBoundingClientRect();$('prismStage').style.setProperty('--beam',Math.hypot(b.width*.51,b.height*.16)+'px');$('prismStage').style.setProperty('--ray',prismAngle+'deg');$('prismStage').style.setProperty('--crystal',prismAngle*.8+'deg');$('prismTarget').classList.toggle('aligned',Math.abs(prismAngle-prismGoal())<9)}
function prismDone(){if(phase!=='warm-prism')return;setPrism(prismGoal());$('prismStage').classList.add('aligned');setPhase('prism-lit','');chime(88);later(()=>{show('prismStage',false);show('warmLetter');setPhase('warm-found','那封信，是写给你的','拾起信件',found)},700)}
function lightDone(){if(phase!=='warm-cord')return;$('fallbackArt').classList.add('warm-lit');$('cord').style.setProperty('--cord','0px');show('cord',false);show('prismStage');$('prismStage').classList.remove('aligned');setPrism(-38);setPhase('warm-prism','旋转水晶，让光束照向右侧光印','对准光印',prismDone);chime(81)}
dragControl($('prism'),{allow:()=>phase==='warm-prism',down:(e,s)=>{s.a=prismAngle},move:(e,s,p)=>setPrism(s.a+(p.x-s.start.x)*.8+(s.start.y-p.y)*.35),up:(e,s,c)=>{if(c)return;if(!s.moved)setPrism(prismAngle+16);if(Math.abs(prismAngle-prismGoal())<10)prismDone()},key:prismDone});
dragControl($('cord'),{allow:()=>phase==='warm-cord',move:(e,s,p)=>{$('cord').style.setProperty('--cord',clamp(p.y-s.start.y,0,66)+'px')},up:(e,s,c)=>{if(!c&&(!s.moved||point(e).y-s.start.y>25))lightDone();else $('cord').style.setProperty('--cord','0px')},key:lightDone});
$('warmLetter').onclick=found;
function bridgeDone(){if(phase!=='star-bridge')return;world?.bridge(1);$('bridge').style.transform='rotate(-35deg) scale(.7)';show('bridge',false);show('starSocket');setPhase('star-socket','把红果送进枝梢的缺口','嵌入红果',socketDone);chime(75)}
dragControl($('bridge'),{allow:()=>phase==='star-bridge',move:(e,s,p)=>{let t=clamp((s.start.y-p.y)/90+Math.abs(p.x-s.start.x)/140);$('bridge').style.transform='translateY('+(-t*35)+'px) rotate('+(-35*t)+'deg)'},up:bridgeDone,key:bridgeDone});
$('bridge').onclick=bridgeDone;
function socketDone(){if(phase!=='star-socket')return;const a=$('starSocket').getBoundingClientRect(),r=card.getBoundingClientRect();scene.burst(a.left-r.left+a.width/2,a.top-r.top+a.height/2,40);show('fruit',false);show('starSocket',false);show('socketRuby');resetFruit();show('starTrace');scene.setMode('star-trace');setPhase('star-trace','触碰星光，让四颗星为你亮起','让星光亮起来',autoTrace);chime(84)}
$('starSocket').onclick=socketDone;$('starLetter').onclick=found;
function found(){if(!['warm-found','star-found'].includes(phase)||busy)return;const e=$(phase==='warm-found'?'warmLetter':'starLetter'),r=e.getBoundingClientRect(),cr=card.getBoundingClientRect();busy=true;clearHint();e.animate([{transform:'scale(1) rotate(-8deg)',opacity:1},{transform:'translate('+(cr.width*.5-(r.left-cr.left+r.width/2))+'px,'+(cr.height*.56-(r.top-cr.top+r.height/2))+'px) scale(3.6) rotate(-5deg)',opacity:1}],{duration:secs(800),fill:'forwards',easing:'cubic-bezier(.15,.65,.2,1)'}).finished.catch(()=>{}).then(()=>{e.getAnimations().forEach(a=>a.cancel());enterPaper();$('envelope').animate([{opacity:.1,transform:'scale(.9) rotate(-7deg)'},{opacity:1,transform:'scale(1) rotate(-7deg)'}],{duration:secs(500),easing:'ease-out'});busy=false})}
function enterPaper(){setAct(3);show('warmUI',false);show('starUI',false);show('fruit',false);fallback(route==='warm'?'house':'star');$('fallbackArt').classList.add('paper-backdrop');show('paperScene');show('envelope');show('popBook',false);show('letter',false);show('paperTable');pull=fold=0;card.style.setProperty('--pull',0);card.style.setProperty('--fold',0);setHeader('A LETTER UNFOLDS','纸里风景');setPhase('pull','捏住纸角，收下这封来信','抽出信纸',pullDone)}
function setPull(v){pull=clamp(v);card.style.setProperty('--pull',pull)}
function pullDone(){if(phase!=='pull')return;setPull(1);$('envelope').style.opacity='0';$('envelope').style.transform='translateY(80px) rotate(4deg)';setPhase('paper-transit','');chime(67);later(()=>{show('envelope',false);$('envelope').style.opacity='';$('envelope').style.transform='';show('popBook');$('bakedBook').className=route==='warm'?'warm-book':'star-book';world?.paperChoice(route);show('housePop',route==='warm');show('starPop',route==='star');show('readLetter',false);show('paperLight',false);show('paperSnow',false);$('bakedBook').classList.remove('lit','snowy');setPhase('fold','沿折痕慢慢掀开','掀开折页',()=>{setFold(1)})},450)}
dragControl($('pullLetter'),{allow:()=>phase==='pull',down:(e,s)=>{s.value=pull},move:(e,s,p)=>setPull(s.value+(s.start.y-p.y)/150),up:(e,s,cancel)=>{if(!cancel&&(!s.moved||pull>.92))pullDone();else if(pull<=.92)hint('继续抽出信纸','抽出信纸',pullDone)},key:pullDone});
let paperLit=false,paperSnowed=false;
function setFold(v){fold=clamp(v);card.style.setProperty('--fold',fold);if(fold>.94){show('paperLight',true);setPhase('paper-light','轻触这盏为你亮着的灯','点亮纸景',lightPaper);chime(77)}}
function lightPaper(){if(phase!=='paper-light')return;paperLit=true;$('bakedBook').classList.add('lit');show('paperLight',false);show('paperSnow');setPhase('paper-snow','让细雪落下来','唤醒细雪',snowPaper);chime(84);const e=epoch;setTimeout(()=>{if(phase==='paper-snow'&&epoch===e)snowPaper()},1800)}
function snowPaper(){if(phase!=='paper-snow')return;paperSnowed=true;show('paperSnow',false);$('bakedBook').classList.add('snowy');const r=$('bakedBook').getBoundingClientRect(),c=card.getBoundingClientRect();scene.burst(r.left-c.left+r.width*.5,r.top-c.top+r.height*.4,80);flakeBurst=70;show('readLetter');setPhase('paper-ready','');chime(88)}
$('paperLight').onclick=lightPaper;$('paperSnow').onclick=snowPaper;
dragControl($('foldControl'),{allow:()=>['fold','paper-light','paper-snow','paper-ready'].includes(phase),down:(e,s)=>{s.value=fold},move:(e,s,p)=>{let next=clamp(s.value+(p.x-s.start.x)/135+(s.start.y-p.y)/170);if(phase!=='fold'&&next<.9){show('paperLight',false);show('paperSnow',false);show('readLetter',false);setPhase('fold','沿折痕慢慢掀开','掀开折页',()=>setFold(1))}if(phase==='fold')setFold(next)},up:(e,s,c)=>{if(!c&&!s.moved&&phase==='fold')setFold(1)},key:()=>{if(phase==='fold')setFold(1)}});
$('foldControl').onclick=()=>{};$('readLetter').onclick=async()=>{if(phase!=='paper-ready'||busy)return;busy=true;clearHint();const e=epoch;await window.LetterFont?.beforeReveal();if(e!==epoch)return;card.classList.add('reading');const book=$('popBook');book.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.26) translateY(15%)',opacity:0}],{duration:secs(550),fill:'forwards',easing:'ease-in-out'});show('letter');$('letter').querySelector('.letter-scroll').scrollTop=0;drawSignature();later(()=>{show('paperTable',false);book.getAnimations().forEach(a=>a.cancel())},550);busy=false;setPhase('letter','');chime(69)};
function drawSignature(){if(!Array.isArray(signature)||!signature.length)return;const cv=$('signature');cv.hidden=false;cv.width=620;cv.height=180;const g=cv.getContext('2d');g.strokeStyle='#853a31';g.lineCap='round';g.lineJoin='round';g.lineWidth=3;for(let s of signature.slice(0,40)){if(!Array.isArray(s))continue;g.beginPath();s.slice(0,500).forEach((p,i)=>{if(!p||!Number.isFinite(+p.x)||!Number.isFinite(+p.y))return;let x=clamp(+p.x)*cv.width,y=clamp(+p.y)*cv.height;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}}
$('finish').onclick=()=>{if(phase!=='letter')return;const l=$('letter');busy=true;l.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.35) translateY(170%) rotate(-8deg)',opacity:0}],{duration:secs(920),easing:'cubic-bezier(.2,.75,.18,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>{l.getAnimations().forEach(a=>a.cancel());ending()})};
function ending(){setAct(4);hideWorld();show('paperScene',false);show('windowScene');windowScene.className='window-scene returning end';show('redBeyond',false);$('frost').style.opacity='0';$('frost').style.pointerEvents='none';show('latch',false);show('pushWindow',false);show('endScene');$('endPaper').className=route==='warm'?'end-warm':'end-starry';$('endPaper').replaceChildren();card.dataset.route=route;show('finalMagic');setPhase('end','');chime(84)}
function stampFeedback(){show('stampPrint');$('stamp').setAttribute('aria-label','这份心意已留在窗边');const r=$('stamp').getBoundingClientRect(),c=card.getBoundingClientRect();scene.burst(r.x-c.x+r.width/2,r.y-c.y+r.height/2,22);$('stamp').animate([{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:550});chime(65)}
dragControl($('stamp'),{allow:()=>phase==='end',down:()=>{$('stamp').classList.add('pressed')},up:(e,s,cancel)=>{$('stamp').classList.remove('pressed');if(!cancel){stampFeedback()}},key:()=>{stampFeedback()}});
$('stamp').onclick=()=>{if(phase==='end')stampFeedback()};
$('finalMagic').onclick=()=>{if(phase!=='end')return;show('finalMagic',false);if(reduced){scene.burst(card.clientWidth/2,card.clientHeight*.35,24);return}card.classList.add('finale');scene.startFinal(cfg.to);setPhase('final-particles','');chime(88);later(()=>{scene.reset();card.classList.remove('finale');setPhase('end','');chime(84)},6200)};
$('restart').onclick=()=>{voice?.pause();reset()};
$('photoButton').onclick=()=>{photoIndex=0;$('fullPhoto').src=photos[0];show('photoModal');show('nextPhoto',photos.length>1)};
$('closePhoto').onclick=()=>show('photoModal',false);$('nextPhoto').onclick=()=>{$('fullPhoto').src=photos[++photoIndex%photos.length]};
function voiceState(state){$('voiceButton').textContent=state==='playing'?'Ⅱ':state==='error'?'↻':'♫';$('letterVoice').lastChild.textContent=state==='playing'?' 暂停这段声音':state==='error'?' 重试播放语音':' 听听我的声音';}
function toggleVoice(){if(!cfg.voice)return;if(!voice){voice=new Audio(cfg.voice);const restore=()=>{musicDucked=false;setMusicVolume();voiceState('idle')};voice.addEventListener('pause',restore);voice.addEventListener('ended',restore);voice.addEventListener('error',()=>{restore();voiceState('error')})}if(voice.paused){musicDucked=true;setMusicVolume();voice.play().then(()=>voiceState('playing')).catch(()=>{musicDucked=false;setMusicVolume();voiceState('error')})}else{voice.pause();musicDucked=false;setMusicVolume();voiceState('idle')}}
$('voiceButton').onclick=toggleVoice;$('letterVoice').onclick=toggleVoice;$('letterPhoto').onclick=()=>$('photoButton').click();
function openReply(){if(phase!=='end')return;show('replyModal');$('replyStatus').textContent='复制后，可以发给寄信的人。不会自动发送。';$('replyText').focus()}
function closeReply(){show('replyModal',false);$('replyOpen').focus()}
$('replyOpen').onclick=openReply;$('replyClose').onclick=closeReply;
$('replyModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeReply();if(e.key==='Tab'){const items=[$('replyClose'),$('replyText'),$('replyCopy')],i=items.indexOf(document.activeElement);if((e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus()}}});
$('replyCopy').onclick=async()=>{const txt=$('replyText').value.trim();if(!txt){$('replyStatus').textContent='先写下你想说的话。';return}try{await navigator.clipboard.writeText(txt);$('replyStatus').textContent='已复制，去聊天窗口粘贴发送吧。'}catch{$('replyText').focus();$('replyText').select();$('replyStatus').textContent='请长按或使用复制快捷键，再发给寄信的人。'}};
$('trailBase').setAttribute('pathLength','1');$('trailGlow').setAttribute('pathLength','1');
const flakeCanvas=$('flakes');let flakeCtx,fw=1,fh=1;let flakes=[];
function resizeFlakes(){let {g,w,h}=measure(flakeCanvas,flakeCanvas);flakeCtx=g;fw=w;fh=h;flakes=Array.from({length:42},()=>({x:r()*w,y:r()*h,z:.3+r(),v:.2+r()*.72}))}
new ResizeObserver(()=>{resizeFlakes();if(act===0&&phase==='frost')frostDraw()}).observe(card);
function render(t){requestAnimationFrame(render);if(act===1){for(let [id,key] of [['branchHot','branch'],['berryHot','berry']]){if($(id).hidden)continue;let p=key==='branch'?scene.branchPos():scene.pickPos();$(id).style.left=clamp(p.x,30,card.clientWidth-30)+'px';$(id).style.top=clamp(p.y,100,card.clientHeight-100)+'px'}}if(guideAnchor&&Math.floor(t/90)!==Math.floor((t-16.7)/90))guideAt(guideAnchor);
 if(!flakeCtx||reduced||document.hidden)return;flakeCtx.clearRect(0,0,fw,fh);if(act===0||act===4)return;
 for(let f of flakes){f.y+=f.v+(flakeBurst>0?1.6:0);f.x+=Math.sin(t*.0007+f.z)*.15;if(f.y>fh){f.y=0;f.x=r()*fw}flakeCtx.globalAlpha=.15+f.z*.28;flakeCtx.fillStyle='#fffef6';flakeCtx.beginPath();flakeCtx.arc(f.x,f.y,f.z*.9,0,7);flakeCtx.fill()}flakeCtx.globalAlpha=1;if(flakeBurst>0)flakeBurst-=.35;
}
for(let src of ['tree.webp','warm.webp','star.webp','ruby.webp','prism.webp','paper-house.webp','paper-star.webp']){const img=new Image();img.src=src}
resizeFlakes();requestAnimationFrame(render);reset();
})();
