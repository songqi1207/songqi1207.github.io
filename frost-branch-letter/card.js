/* Frost Branch Letter — emotional five-act greeting. */
(()=>{'use strict';
const $=id=>document.getElementById(id),card=$('card'),windowScene=$('windowScene');
const scene=window.FrostScene; let act=0,phase='frost',busy=false,epoch=0,altTimer=0,flakeBurst=0,soundOn=false,ac=null,music=null,voice=null,photoIndex=0,pull=0,fold=0,spin=0,cleaned=0,seenCells=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const q=new URLSearchParams(location.search),d=window.FROST_LETTER;
const get=(k,max=2000)=>String(q.get(k)??d[k]??'').slice(0,max);
function media(v){if(!v)return '';try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
let photos=q.getAll('photo').map(media).filter(Boolean);if(!photos.length)photos=(d.photos||[]).map(media).filter(Boolean);
let signature=null;try{signature=JSON.parse(q.get('signature')||'null')}catch{}
const cfg={to:get('to',60),from:get('from',60),letter:get('letter',10000),wish:get('wish',300),photos,voice:media(get('voice',1500)),music:media(get('music',1500)),opening:get('opening',180),memoryIntro:get('memoryIntro',240)};
const memories=(q.getAll('memory').length?q.getAll('memory'):d.memories||[]).slice(0,3).map(x=>String(x).slice(0,260));const captions=(q.getAll('caption').length?q.getAll('caption'):d.captions||[]).map(x=>String(x).slice(0,180));
$('letterTo').textContent=(cfg.to.startsWith('亲爱的')?cfg.to:'亲爱的 '+cfg.to)+'：';$('letterText').textContent=cfg.letter;$('letterFrom').textContent='—— '+cfg.from;$('finalName').textContent=cfg.to+'，圣诞快乐';$('finalWish').textContent=cfg.wish;
if(cfg.photos.length){$('photoButton').hidden=false;$('photoThumb').src=cfg.photos[0]}
if(cfg.voice)$('voiceButton').hidden=false;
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
function firstMusic(e){if(musicChoice||e.target.closest?.('#sound,#voiceButton,#memoryVoice'))return;musicChoice=true;startMusic()}
card.addEventListener('pointerup',firstMusic,{capture:true});
card.addEventListener('click',firstMusic,{capture:true});
card.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))firstMusic(e)},{capture:true});
$('sound').onclick=()=>{musicChoice=true;if(soundOn||music&&!music.paused)stopMusic();else startMusic()};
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
const $next=$('nextStory'),budButtons=[...$('memoryBuds').querySelectorAll('button')];
let guideAnchor=null,selectedMemory=-1,replyOpen=false,finalTimer=0,signatureRun=0,signatureObserver=null;
function show(id,v=true){$(id).hidden=!v}
function setHeader(label,headline){$('chapterLabel').textContent=label;$('headline').textContent=headline}
function next(label,fn){$next.hidden=!label;$('nextText').textContent=label||'';$next.onclick=fn||null}
function guideAt(pos){let g=$('guide');if(!pos){g.hidden=true;return}let r=card.getBoundingClientRect(),x,y;if(typeof pos==='string'){let a=$(pos).getBoundingClientRect();x=a.left-r.left+a.width/2;y=a.top-r.top+a.height/2}else{x=pos[0]*r.width;y=pos[1]*r.height}g.style.left=clamp(x,28,r.width-28)+'px';g.style.top=clamp(y,90,r.height-95)+'px';g.dataset.kind=phase;g.hidden=false}
function setPhase(p,text='',anchor=null){phase=p;card.dataset.phase=p;$('hint').textContent=text;$('hint').classList.toggle('show',!!text);guideAnchor=anchor;guideAt(anchor)}
function clearGuide(){setPhase(phase)}
function setAct(n){epoch++;scene.reset();act=n;card.dataset.act=n;card.classList.remove('reading','finale');busy=false;next();clearGuide();for(let id of ['whisper','memoryNote','memoryBuds','memoryScene','dedication','fruit','berryHot','branchHot','paperScene','endScene','skipFinal'])show(id,false)}
function art(name){scene.showTree(false);let a=$('fallbackArt');a.dataset.scene=name;a.classList.remove('paper-backdrop','warm-lit');a.style.transform='';a.style.opacity='';show('fallbackArt')}
function hideArt(){show('fallbackArt',false);scene.showTree(false)}
function carry(fn,x=50,y=50){if(busy)return;busy=true;let c=$('sceneCarry'),src=act===1?scene.snapshot():act===2?'star.webp':'warm.webp';c.style.backgroundImage='url("'+src+'")';c.style.backgroundSize=act===1?'100% 100%':'cover';c.style.transformOrigin=x+'% '+y+'%';c.hidden=false;c.getAnimations().forEach(a=>a.cancel());fn();busy=true;c.animate([{opacity:1,transform:'scale(1)'},{opacity:.38,transform:'scale(1.16)',offset:.55},{opacity:0,transform:'scale(1.3)'}],{duration:secs(1050),easing:'cubic-bezier(.35,.2,.25,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>{c.hidden=true;busy=false})}
function opening(){
 clearTimeout(finalTimer);signatureRun++;signatureObserver?.disconnect();voice?.pause();setAct(0);hideArt();show('windowScene');windowScene.className='window-scene';windowScene.style.pointerEvents='';windowScene.style.opacity='';$('frost').style.opacity='1';$('frost').style.pointerEvents='auto';show('redBeyond');show('latch',false);show('pushWindow',false);show('dedication');$('openingTo').textContent=cfg.to;$('openingFrom').textContent='来自 '+cfg.from;$('whisperText').textContent=cfg.opening;$('whisperFrom').textContent='—— '+cfg.from;show('sceneCarry',false);show('photoModal',false);show('replySheet',false);replyOpen=false;selectedMemory=-1;$('fruit').style.setProperty('--fruit-rot','0deg');$('replyText').value='';$('replyStatus').textContent='回信由你亲自分享给对方，不会自动发送。';budButtons.forEach(b=>b.classList.remove('touched'));cleaned=0;seenCells.clear();pull=fold=spin=0;show('stampPrint',false);setHeader('A LETTER IN THE FROST','霜枝来信');frostDraw();setPhase('frost','擦开窗霜，有人留了话给你',[.62,.39]);next('轻轻擦开窗霜',autoWipe)
}
function revealOpening(){if(phase!=='frost')return;show('dedication',false);show('whisper');show('pushWindow');$('frost').style.opacity='.28';setPhase('opening-note','', 'pushWindow');next('推开窗，收下这份心意',push);chime(76)}
function frostWipe(e,s){let p=local(e,$('frost')),last=s.wipeLast||p;eraseLine(frostCtx,p,last,Math.max(28,frostW*.09));s.wipeLast=p;let key=Math.floor(p.x/24)+','+Math.floor(p.y/24);seenCells.add(key);if(seenCells.size>=4)revealOpening()}
dragControl($('frost'),{allow:()=>act===0&&['frost','opening-note'].includes(phase),down:frostWipe,move:frostWipe,up:(e,s,c)=>{if(!c&&phase==='frost')revealOpening()},key:autoWipe});
function autoWipe(){if(phase!=='frost')return;for(let i=0;i<15;i++)erase(frostCtx,frostW*.62+Math.sin(i*.7)*frostW*.14,frostH*.39+Math.cos(i*.55)*frostH*.10,45);revealOpening()}
function push(){if(phase!=='opening-note'||busy)return;busy=true;next();clearGuide();windowScene.classList.add('open');show('whisper',false);show('pushWindow',false);$('frost').style.opacity='0';setPhase('window-opening');later(()=>{enterTree();show('windowScene');windowScene.classList.add('leaving');windowScene.style.pointerEvents='none';later(()=>{show('windowScene',false);windowScene.style.pointerEvents=''},1250)},400)}
$('pushWindow').onclick=push;dragControl($('pushWindow'),{allow:()=>phase==='opening-note',up:push,key:push});
function enterTree(){setAct(1);show('windowScene',false);hideArt();scene.showTree(true);show('memoryBuds');show('memoryNote');show('berryHot');setHeader('SOMETHING FOR YOU','霜枝上的心意');$('memoryBy').textContent=cfg.from+' 留给你的话';$('memoryText').textContent='轻触任意一朵水晶花，读一份想送给你的心意。';budButtons.forEach((b,i)=>{b.hidden=i>=memories.length;b.classList.remove('touched')});if(!memories.length)$('memoryText').textContent=cfg.wish;setPhase('tree','','berryHot');next('带走这颗心意',collectRuby)}
function revealMemory(i){if(act!==1||phase!=='tree'||!memories[i])return;selectedMemory=i;scene.remember(i);budButtons[i].classList.add('touched');let n=$('memoryNote');$('memoryText').textContent=memories[i];n.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:secs(460),easing:'ease-out'});chime(72+i*3)}
budButtons.forEach((b,i)=>b.onclick=()=>revealMemory(i));
dragControl($('gestureArea'),{allow:()=>phase==='tree',move:(e,s,p)=>{spin=clamp((p.x-s.start.x)*.4,-18,18);scene.sway(spin)},up:()=>scene.sway(0)});
function collectRuby(){if(phase!=='tree'||busy)return;const p=scene.pickPos();scene.removeBerry();scene.burst(p.x,p.y,48);show('berryHot',false);show('fruit');let f=$('fruit');f.classList.add('glowing','inspect');f.querySelector('i').style.opacity='.8';show('memoryBuds',false);show('memoryNote',false);next();setPhase('ruby');let r=f.getBoundingClientRect(),c=card.getBoundingClientRect();f.animate([{transform:'translate('+(p.x-r.left+c.left-r.width/2)+'px,'+(p.y-r.top+c.top-r.height/2)+'px) scale(.25)'},{transform:'translate(-50%,0) scale(1)'}],{duration:secs(650),easing:'cubic-bezier(.18,.72,.26,1)'});later(()=>{show('memoryNote');$('memoryText').textContent=cfg.wish;next('随心意慢慢往前',enterMemoriesTransition)},650);chime(84)}
$('berryHot').onclick=collectRuby;dragControl($('berryHot'),{allow:()=>phase==='tree',up:(e,s,c)=>{if(!c)collectRuby()},key:collectRuby});
dragControl($('fruit'),{allow:()=>phase==='ruby',move:(e,s,p)=>{$('fruit').style.setProperty('--fruit-rot',(p.x-s.start.x)*2+'deg');},up:()=>{}});
function enterMemoriesTransition(){if(phase!=='ruby'||busy)return;carry(enterMemories,55,65)}
function showMemo(i){if(!photos.length)return;photoIndex=(i+photos.length)%photos.length;$('memoImage').src=photos[photoIndex];$('memoCaption').textContent=captions[photoIndex]||'留在这个冬天的片刻';show('memoPrev',photos.length>1);show('memoNext',photos.length>1)}
function enterMemories(){setAct(2);art('star');show('memoryScene');show('portraitFrame',photos.length>0);show('memoryRuby',!photos.length);if(photos.length)showMemo(0);$('memoryIntro').textContent=cfg.memoryIntro;show('memoryVoice',!!cfg.voice);setHeader('MOMENTS KEPT CLOSE','想与你分享的片刻');show('warmLetter');setPhase('memories');next('读一读写给你的信',found);chime(76)}
$('memoPrev').onclick=()=>showMemo(photoIndex-1);$('memoNext').onclick=()=>showMemo(photoIndex+1);
$('memoPhoto').onclick=()=>{if(!photoMoved)openPhoto(photoIndex);photoMoved=false};
let photoMoved=false;
dragControl($('memoPhoto'),{allow:()=>phase==='memories',down:()=>{photoMoved=false},move:(e,s,p)=>{photoMoved=s.moved;let x=clamp((p.x-s.start.x)*.08,-9,9);$('memoPhoto').style.transform='perspective(600px) rotateY('+x+'deg)'},up:(e,s,c)=>{$('memoPhoto').style.transform='';if(c)return;if(s.moved&&Math.abs(s.last.x-s.start.x)>35)showMemo(photoIndex+(s.last.x<s.start.x?1:-1));else if(!s.moved)openPhoto(photoIndex)},key:()=>openPhoto(photoIndex)});
function openPhoto(i=0){if(!photos.length)return;photoIndex=(i+photos.length)%photos.length;$('fullPhoto').src=photos[photoIndex];show('photoModal');show('nextPhoto',photos.length>1)}
$('photoButton').onclick=()=>openPhoto(0);$('closePhoto').onclick=()=>show('photoModal',false);$('nextPhoto').onclick=()=>{$('fullPhoto').src=photos[++photoIndex%photos.length]};
function syncVoice(playing){$('voiceButton').textContent=playing?'Ⅱ':'♫';$('memoryVoiceLabel').textContent=playing?'暂停语音留言':'听听想对你说的话';$('memoryVoice').setAttribute('aria-pressed',String(playing))}
function toggleVoice(){if(!cfg.voice)return;if(!voice){voice=new Audio(cfg.voice);const restore=()=>{musicDucked=false;setMusicVolume();syncVoice(false)};for(let e of ['pause','ended','error'])voice.addEventListener(e,restore)}if(voice.paused){musicDucked=true;setMusicVolume();voice.play().then(()=>syncVoice(true)).catch(()=>{musicDucked=false;setMusicVolume();syncVoice(false);$('memoryVoiceLabel').textContent='语音暂时无法播放，轻触重试'})}else{voice.pause();musicDucked=false;setMusicVolume();syncVoice(false)}}
$('voiceButton').onclick=toggleVoice;$('memoryVoice').onclick=toggleVoice;
function found(){if(phase!=='memories'||busy)return;busy=true;next();let el=$('warmLetter'),r=el.getBoundingClientRect(),cr=card.getBoundingClientRect();el.animate([{transform:'scale(1) rotate(-8deg)'},{transform:'translate('+(cr.width*.5-(r.left-cr.left+r.width/2))+'px,'+(cr.height*.56-(r.top-cr.top+r.height/2))+'px) scale(3.5) rotate(-5deg)'}],{duration:secs(800),fill:'forwards',easing:'cubic-bezier(.15,.65,.2,1)'}).finished.catch(()=>{}).then(()=>{el.getAnimations().forEach(a=>a.cancel());enterPaper()})}
$('warmLetter').onclick=found;
function enterPaper(){setAct(3);art('house');$('fallbackArt').classList.add('paper-backdrop');show('paperScene');show('envelope');show('paperTable');show('popBook',false);show('letter',false);show('readLetter',false);show('paperLight',false);show('paperSnow',false);pull=fold=0;card.style.setProperty('--pull',0);card.style.setProperty('--fold',0);setHeader('A LETTER WRITTEN FOR YOU','给你的一封信');setPhase('pull','', 'pullLetter');next('抽出信纸',pullDone)}
function setPull(v){pull=clamp(v);card.style.setProperty('--pull',pull)}
function pullDone(){if(phase!=='pull')return;setPull(1);next();$('envelope').style.opacity='0';$('envelope').style.transform='translateY(80px) rotate(4deg)';setPhase('paper-transit');chime(67);later(()=>{show('envelope',false);$('envelope').style.opacity='';$('envelope').style.transform='';show('popBook');$('bakedBook').className='warm-book';show('housePop');show('starPop',false);setPhase('fold','', 'foldControl');next('轻轻展开',()=>setFold(1))},450)}
dragControl($('pullLetter'),{allow:()=>phase==='pull',down:(e,s)=>{s.value=pull},move:(e,s,p)=>setPull(s.value+(s.start.y-p.y)/150),up:(e,s,c)=>{if(!c&&(!s.moved||pull>.92))pullDone()},key:pullDone});
function setFold(v){const wasOpen=fold>.94;fold=clamp(v);card.style.setProperty('--fold',fold);if(fold>.94){show('paperLight');show('paperSnow');show('readLetter');setPhase('paper-ready');next();if(!wasOpen)chime(77)}else{show('paperLight',false);show('paperSnow',false);show('readLetter',false);setPhase('fold','', 'foldControl');next('轻轻展开',()=>setFold(1))}}
dragControl($('foldControl'),{allow:()=>['fold','paper-ready'].includes(phase),down:(e,s)=>{s.value=fold},move:(e,s,p)=>setFold(s.value+(p.x-s.start.x)/135+(s.start.y-p.y)/170),up:(e,s,c)=>{if(!c&&!s.moved)setFold(fold>.94?0:1)},key:()=>setFold(fold>.94?0:1)});
$('paperLight').onclick=()=>{if(phase!=='paper-ready')return;$('bakedBook').classList.add('lit');chime(84)}
$('paperSnow').onclick=()=>{if(phase!=='paper-ready')return;$('bakedBook').classList.add('snowy');let r=$('bakedBook').getBoundingClientRect(),c=card.getBoundingClientRect();scene.burst(r.left-c.left+r.width*.5,r.top-c.top+r.height*.4,60);flakeBurst=60;chime(88)}
$('readLetter').onclick=async()=>{if(phase!=='paper-ready'||busy)return;busy=true;next();const e=epoch;await window.LetterFont?.beforeReveal();if(e!==epoch)return;card.classList.add('reading');let book=$('popBook');book.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.2) translateY(10%)',opacity:0}],{duration:secs(550),fill:'forwards'});show('letter');$('letter').querySelector('.letter-scroll').scrollTop=0;drawSignature();later(()=>{show('paperTable',false);book.getAnimations().forEach(a=>a.cancel())},550);busy=false;setPhase('letter');chime(69)};
function drawSignature(){let cv=$('signature'),token=++signatureRun;signatureObserver?.disconnect();if(!Array.isArray(signature)||!signature.length){cv.hidden=true;return}cv.hidden=false;cv.width=620;cv.height=180;let g=cv.getContext('2d');g.strokeStyle='#853a31';g.lineCap='round';g.lineJoin='round';g.lineWidth=3;let lines=signature.slice(0,40).filter(Array.isArray).map(s=>s.slice(0,500).filter(p=>p&&Number.isFinite(+p.x)&&Number.isFinite(+p.y)));let segments=[];for(let s of lines){for(let i=1;i<s.length;i++)segments.push([s[i-1],s[i]])}let at=0,start=0;function paint(t){if(token!==signatureRun)return;if(!start)start=t;let goal=reduced?segments.length:Math.min(segments.length,Math.ceil(segments.length*(t-start)/1800));for(;at<goal;at++){let [a,b]=segments[at];g.beginPath();g.moveTo(clamp(+a.x)*cv.width,clamp(+a.y)*cv.height);g.lineTo(clamp(+b.x)*cv.width,clamp(+b.y)*cv.height);g.stroke()}if(at<segments.length)requestAnimationFrame(paint)}if(reduced||!window.IntersectionObserver){requestAnimationFrame(paint);return}signatureObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){signatureObserver.disconnect();requestAnimationFrame(paint)}},{root:$('letter').querySelector('.letter-scroll'),threshold:.12});signatureObserver.observe(cv)}
$('finish').onclick=()=>{if(phase!=='letter'||busy)return;busy=true;let l=$('letter');l.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.35) translateY(170%) rotate(-8deg)',opacity:0}],{duration:secs(850),fill:'forwards',easing:'cubic-bezier(.2,.75,.18,1)'}).finished.catch(()=>{}).then(()=>{l.getAnimations().forEach(a=>a.cancel());ending()})};
function ending(){setAct(4);hideArt();show('windowScene');windowScene.className='window-scene returning end';show('redBeyond',false);$('frost').style.opacity='0';$('frost').style.pointerEvents='none';show('pushWindow',false);show('endScene');$('endPaper').className='end-warm';$('endPaper').replaceChildren();show('finalMagic');setPhase('end');chime(84);if(!reduced)later(finale,1200)}
function closeFinal(){clearTimeout(finalTimer);scene.reset();card.classList.remove('finale');show('skipFinal',false);show('finalMagic');setPhase('end')}
function finale(){if(phase!=='end'||replyOpen||reduced)return;show('finalMagic',false);card.classList.add('finale');show('skipFinal');scene.startFinal(cfg.to);setPhase('final-particles');chime(88);finalTimer=setTimeout(closeFinal,6200)}
$('finalMagic').onclick=finale;$('skipFinal').onclick=closeFinal;
$('stamp').onclick=()=>{if(phase==='end'){show('stampPrint');chime(65)}};$('restart').onclick=opening;
$('replyIntro').textContent='把收到的温暖，回赠给 '+cfg.from+'。';
$('replyOpen').onclick=()=>{if(phase!=='end')return;replyOpen=true;show('replySheet');$('replyText').focus()};
$('replyClose').onclick=()=>{replyOpen=false;show('replySheet',false);$('replyOpen').focus()};
function replyContent(){let s=$('replyText').value.trim();if(!s){$('replyStatus').textContent='先写下一句想说的话吧。';$('replyText').focus();return ''}return '给 '+cfg.from+'：\n'+s+'\n—— '+cfg.to}
$('copyReply').onclick=async()=>{let t=replyContent();if(!t)return;try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(t);$('replyStatus').textContent='已复制，粘贴到聊天中亲自送给对方。'}catch{let x=$('replyText');x.select();$('replyStatus').textContent='无法自动复制，请长按选中文字，再发给对方。'}};
show('shareReply',typeof navigator.share==='function');$('shareReply').onclick=async()=>{let t=replyContent();if(!t)return;try{await navigator.share({title:'霜枝来信 · 回信',text:t});$('replyStatus').textContent='已打开系统分享。'}catch(e){if(e.name!=='AbortError')$('replyStatus').textContent='当前浏览器无法分享，请使用复制回信。'}};
const flakeCanvas=$('flakes');let flakeCtx,fw=1,fh=1,flakes=[];
function resizeFlakes(){let {g,w,h}=measure(flakeCanvas,flakeCanvas);flakeCtx=g;fw=w;fh=h;flakes=Array.from({length:42},()=>({x:r()*w,y:r()*h,z:.3+r(),v:.2+r()*.72}))}
new ResizeObserver(()=>{resizeFlakes();if(act===0&&phase==='frost')frostDraw()}).observe(card);
function render(t){requestAnimationFrame(render);if(act===1){let p=scene.pickPos();$('berryHot').style.left=p.x+'px';$('berryHot').style.top=p.y+'px';scene.treeNodes().forEach((p,i)=>{budButtons[i].style.left=p.x+'px';budButtons[i].style.top=p.y+'px'})}if(guideAnchor&&Math.floor(t/90)!==Math.floor((t-16.7)/90))guideAt(guideAnchor);if(!flakeCtx||reduced||document.hidden)return;flakeCtx.clearRect(0,0,fw,fh);if(act===0||act===4)return;for(let f of flakes){f.y+=f.v+(flakeBurst>0?1.6:0);f.x+=Math.sin(t*.0007+f.z)*.15;if(f.y>fh){f.y=0;f.x=r()*fw}flakeCtx.globalAlpha=.15+f.z*.28;flakeCtx.fillStyle='#fffef6';flakeCtx.beginPath();flakeCtx.arc(f.x,f.y,f.z*.9,0,7);flakeCtx.fill()}flakeCtx.globalAlpha=1;if(flakeBurst>0)flakeBurst-=.35}
for(let src of ['tree.webp','warm.webp','star.webp','ruby.webp','paper-house.webp']){let img=new Image();img.src=src}
resizeFlakes();requestAnimationFrame(render);opening();
})();
