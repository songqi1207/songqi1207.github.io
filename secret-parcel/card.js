(async()=>{
'use strict';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),cfg=window.PARCEL_CONFIG;
const safeURL=v=>{if(!v)return '';try{let u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const limited=(v,f,n)=>String(v??f??'').slice(0,n);
window.parcelConfig={...cfg,to:limited(q.get('to'),cfg.to,24),from:limited(q.get('from'),cfg.from,40),letter:limited(q.get('letter'),cfg.letter,3500),photo:{flat:safeURL(q.get('photo')||cfg.photo?.flat),background:safeURL(q.get('background')||cfg.photo?.background),foreground:safeURL(q.get('foreground')||cfg.photo?.foreground)},voice:safeURL(q.get('voice')||cfg.voice),music:safeURL(q.get('music')||cfg.music)};
const c=window.parcelConfig;
try{if(q.has('strokes')){const data=JSON.parse(q.get('strokes'));if(Array.isArray(data)&&data.length<=50&&data.every(s=>Array.isArray(s)&&s.length>0&&s.length<=300&&s.every(p=>[p.x,p.y,p.t,p.p].every(Number.isFinite))))c.handwriting=data}}catch{}
if(q.has('id')){try{const d=await window.GreetingCards.load('secret-parcel');Object.assign(c,{to:d.to,from:d.from,letter:d.letter,photo:{flat:safeURL(d.photo),background:safeURL(d.background),foreground:safeURL(d.foreground)},voice:safeURL(d.voice),music:safeURL(d.music),handwriting:d.handwriting})}catch(e){window.GreetingCards.error(e.message);return}}
$('#recipient').textContent=c.to;

const stage=$('#stage'),alt=$('#alternate'),card=$('#card');
let n=0,frame=null,helpTimer=0,busy=false,finished=false;
const helpers=['沿箭头拖动丝带','帮我撕开一段','和栗子打招呼','继续看照片','轻触打开信封','', ''];
for(let i=0;i<26;i++){let el=document.createElement('i');let s=1+(i*7)%4;el.style.cssText='left:'+((i*37)%100)+'%;top:-8px;width:'+s+'px;height:'+s+'px;opacity:'+(.12+(i%5)*.1)+';animation-duration:'+(8+i%7)+'s;animation-delay:-'+(i*.73%14)+'s';$('.snow').append(el)}
let ctx,melodyTimer,playing=false,audio=null,voice=null,unlocked=false,muted=false,voiceHeard=false;
function getAudio(){if(!ctx){let C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});return ctx}
function tone(freq,time,duration=.4,volume=.065,type='sine'){if(!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+.024);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(ctx.destination);o.start(time);o.stop(time+duration+.03);o.onended=()=>{o.disconnect();g.disconnect()}}
const lastFx={};
function unlock(){if(!muted){unlocked=true;getAudio()}}
card.addEventListener('pointerdown',unlock,{passive:true});
function noiseSound(t,dur,hz,volume,kind='highpass'){
 const l=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(1,l,ctx.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<l;i++){const x=i/l;a[i]=(Math.random()*2-1)*Math.sin(Math.PI*x)**.55*(.7+.3*Math.sin(i*.045))}
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type=kind;f.frequency.value=hz;g.gain.value=volume;src.buffer=b;src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(t);src.onended=()=>{src.disconnect();f.disconnect();g.disconnect()}
}
function fx(type){if(!unlocked||muted)return;getAudio();if(!ctx||ctx.state!=='running')return;let t=ctx.currentTime;
 if(t-(lastFx[type]??-10)<(type==='silk'?.14:type==='tear'?.065:.12))return;lastFx[type]=t;
 if(type==='chime'){[659,880,1047,1318].forEach((f,i)=>{tone(f,t+i*.10,.7,.035);tone(f*2.01,t+i*.10,.37,.010)})}
 else if(type==='silk'){noiseSound(t,.13,1700,.028,'bandpass')}
 else if(type==='tear'){noiseSound(t,.12,1400,.065);noiseSound(t+.024,.072,3200,.032)}
 else if(type==='rustle'){noiseSound(t,.19,900,.035)}
 else if(type==='lid'){noiseSound(t,.12,350,.08,'lowpass');tone(95,t,.28,.047,'triangle');[523,784,1047].forEach((f,i)=>tone(f,t+.15+i*.08,.7,.032))}
 else tone(430,t,.15,.025);
}
function music(){playing=!playing;muted=!playing;if(playing){muted=false;unlock()}$('#music').setAttribute('aria-pressed',playing);$('#music').setAttribute('aria-label',playing?'关闭音乐':'开启音乐');if(!playing){clearInterval(melodyTimer);audio?.pause();return}if(c.music){audio??=new Audio(c.music);audio.loop=true;audio.volume=.36;audio.play().catch(()=>{playing=false;$('#music').setAttribute('aria-pressed','false');$('#helper').textContent='音乐暂时无法播放，可继续拆礼物。'});return}getAudio();if(!ctx)return;const notes=[523,659,784,659,587,698,880,698,440,523,659,523,392,494,587,494];let i=0;const tick=()=>{if(playing&&ctx?.state==='running')tone(notes[i++%notes.length],ctx.currentTime,.86,.045,'sine')};tick();melodyTimer=setInterval(tick,580)}
$('#music').onclick=music;

function help(){clearTimeout(helpTimer);alt.hidden=true;$('#helper').textContent=helpers[n]||'';if(helpers[n])helpTimer=setTimeout(()=>{if(!finished){alt.textContent=n===0?'辅助解开丝带':helpers[n];alt.hidden=false}},7000)}
function flash(){let el=$('#transition');el.dataset.shot=n;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
function makeFrame(src,title){const f=document.createElement('iframe');f.title=title;f.src=src;f.setAttribute('allow','autoplay; accelerometer; gyroscope');return f}
function mount(src,title,callback){let old=frame;let f=makeFrame(src,title);stage.append(f);frame=f;f.addEventListener('load',()=>{requestAnimationFrame(()=>{f.classList.add('active');try{f.contentDocument?.addEventListener('pointerdown',unlock,{passive:true})}catch{}if(old){old.classList.add('out');setTimeout(()=>old.remove(),1000)}callback?.()})},{once:true})}
async function step(i){if(busy||finished||i!==n+1)return;busy=true;if(i===5&&!window.LetterFont.settled)await window.LetterFont.beforeReveal();n=i;delete card.dataset.opening;card.dataset.chapter=n;help();if(n===1){busy=false;return}flash();if(n===2)mount('character/index.html?v=2','圣诞邮差',()=>busy=false);if(n===3)mount('depth/index.html?v=7','照片回忆',()=>busy=false);if(n===4)mount('seal/index.html?v=2','圣诞信封',()=>busy=false);if(n===5)letter();if(n===6){voice?.pause();let sheet=$('.letter-sheet');if(sheet){sheet.style.transition='opacity .8s,transform .9s';sheet.style.transform='perspective(700px) rotateX(28deg) translateY(-38%) scale(.64)';sheet.style.opacity=0;setTimeout(()=>sheet.remove(),950)}mount('particles/index.html?v=6','星光',()=>busy=false)}}
function letter(){let old=frame;frame=null;old?.classList.add('out');setTimeout(()=>old?.remove(),1000);let sheet=document.createElement('article');sheet.className='letter-sheet';sheet.tabIndex=0;sheet.setAttribute('aria-label','完整的祝福信');let h=document.createElement('h2');h.textContent='To '+c.to+'：';let body=document.createElement('div');body.className='letter-body';body.textContent=c.letter;let from=document.createElement('div');from.className='letter-from';from.textContent='From '+c.from;sheet.append(h,body,from);if(c.voice){let v=document.createElement('button');v.className='voice';v.textContent='▶ 听听我想说的话';v.onclick=()=>{voice??=new Audio(c.voice);if(voice.paused){voice.play().then(()=>v.textContent='Ⅱ 暂停语音').catch(()=>v.textContent='语音暂不可用，轻触重试')}else{voice.pause();v.textContent='▶ 继续听语音'}voice.onended=()=>{voiceHeard=true;v.textContent='↻ 再听一次'}};sheet.append(v)}let f=makeFrame('handwriting/index.html','手写签名');f.className='signature';sheet.append(f);let wish=document.createElement('button');wish.className='wish';wish.setAttribute('aria-label','点亮圣诞心愿');wish.textContent='✦';let caption=document.createElement('div');caption.className='letter-star-caption';caption.textContent='Make a wish';const skip=document.createElement('button');skip.className='skip-voice';skip.textContent='继续点亮星光';skip.hidden=true;skip.onclick=()=>step(6);wish.onclick=()=>{if(!c.voice||voiceHeard){step(6);return}voice??=new Audio(c.voice);if(!skip.hidden){step(6);return}caption.textContent='听听藏在星星里的声音';skip.hidden=false;voice.onended=()=>{voiceHeard=true;step(6)};voice.play().catch(()=>{caption.textContent='语音暂不可播放';});};sheet.append(wish,caption,skip);stage.append(sheet);busy=false}
function finish(){if(finished)return;finished=true;clearTimeout(helpTimer);alt.hidden=true;$('#endname').textContent='圣诞快乐，'+c.to;$('#ending').hidden=false;fx('chime')}
$('#replay').onclick=()=>location.reload();
alt.onclick=()=>{if(frame)frame.contentWindow.postMessage({command:n===0?'ribbon':'assist'},location.origin);help()};
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame?.contentWindow||!e.data?.parcel)return;let {type,value}=e.data;if(type==='ribbon'&&n===0)step(1);else if(type==='complete'&&n===6)finish();else if(type==='complete'&&n>=1&&n<=4)step(n+1);else if(type==='interact')help();else if(type==='status')$('#helper').textContent=String(value);else if(type==='opening')card.dataset.opening='';else if(['chime','rustle','tap','silk','tear','lid'].includes(type))fx(type)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend().catch(()=>{});else if(unlocked&&!muted)ctx?.resume().catch(()=>{})});
mount('paper/index.html?v=8','圣诞包裹');help();
})();
