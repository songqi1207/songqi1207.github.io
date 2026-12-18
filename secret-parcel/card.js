(()=>{
'use strict';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),cfg=window.PARCEL_CONFIG;
const safeURL=v=>{if(!v)return '';try{let u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const limited=(v,f,n)=>String(v??f??'').slice(0,n);
window.parcelConfig={...cfg,to:limited(q.get('to'),cfg.to,24),from:limited(q.get('from'),cfg.from,40),letter:limited(q.get('letter'),cfg.letter,3500),photo:{flat:safeURL(q.get('photo')||cfg.photo?.flat),background:safeURL(q.get('background')||cfg.photo?.background),foreground:safeURL(q.get('foreground')||cfg.photo?.foreground)},voice:safeURL(q.get('voice')||cfg.voice),music:safeURL(q.get('music')||cfg.music)};
const c=window.parcelConfig;
try{if(q.has('strokes')){const data=JSON.parse(q.get('strokes'));if(Array.isArray(data)&&data.length<=50&&data.every(s=>Array.isArray(s)&&s.length>0&&s.length<=300&&s.every(p=>[p.x,p.y,p.t,p.p].every(Number.isFinite))))c.handwriting=data}}catch{}
$('#recipient').textContent=c.to;
const chapters=[
 ['圣诞夜 · 特别派送','圣诞夜的秘密包裹','有人悄悄为你准备了一份礼物。','从丝带尾端轻轻向外拉','轻触解开丝带','','拆开包装'],
 ['第一份惊喜','拆开这份礼物','别着急，沿着金色缺口慢慢撕。','抓住缺口，向右下拉；松手不会重来。','帮我撕开一段','paper','看看是谁来了'],
 ['北方来的小邮差','嘿，我找到你啦！','轻戳它，或长按给它一个拥抱。','和栗子互动三次，会收到它藏的礼物。','','character','打开这段回忆'],
 ['珍藏的回忆','这一刻，值得收藏','轻轻移动照片，让冬日的回忆活起来。','拖动照片，看看远近景物的变化。','继续看照片','depth','还有一封信'],
 ['一封秘密来信','拆开红色蜡封','那个人有一些话，想在这个冬天对你说。','双指向两侧拉开，或用一指拖开。','轻触拆封','seal','读这封信'],
 ['只写给你','想对你说的话','有些祝福，不需要盛大的语言。','慢慢读，留一点时间给自己。','','handwriting','去看看星空'],
 ['今夜的最后一个愿望','愿你永远发光','把星光轻轻搅散，它会记住你的名字。','在星海中划动，许下一个愿望。','把星光聚成名字','particles','再拆一次']
];
let n=0,frame=null,ready=false,started=false,drag=null,unwrapped=false,ending=false;
const stage=$('#stage'),next=$('#next'),alt=$('#alternate');
for(let i=0;i<chapters.length;i++)$('#dots').appendChild(document.createElement('i'));
for(let i=0;i<24;i++){let el=document.createElement('i');let s=1+((i*7)%4);el.style.cssText='left:'+((i*37)%100)+'%;top:-8px;width:'+s+'px;height:'+s+'px;opacity:'+(.18+(i%5)*.12)+';animation-duration:'+(8+i%7)+'s;animation-delay:-'+(i*.73%14)+'s';$('.snow').append(el)}
function dots(){[...$('#dots').children].forEach((el,i)=>el.className=i===n?'active':i<n?'done':'');$('#dots').setAttribute('aria-label','第 '+(n+1)+' / '+chapters.length+' 幕')}
dots();
let ctx,melodyTimer,playing=false,audio=null,voice=null;
function getAudio(){if(!ctx){let C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});return ctx}
function tone(freq,time,duration=.4,volume=.065,type='sine'){if(!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+.024);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(ctx.destination);o.start(time);o.stop(time+duration+.03);o.onended=()=>{o.disconnect();g.disconnect()}}
function fx(type){if(!playing)return;getAudio();if(!ctx)return;let t=ctx.currentTime;if(type==='chime'){[659,880,1047].forEach((f,i)=>tone(f,t+i*.095,.55,.055))}else if(type==='rustle'){const length=Math.floor(ctx.sampleRate*.18),b=ctx.createBuffer(1,length,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<length;i++)a[i]=(Math.random()*2-1)*(1-i/length)*.24;const src=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='highpass';filter.frequency.value=1000;g.gain.value=.17;src.buffer=b;src.connect(filter);filter.connect(g);g.connect(ctx.destination);src.start()}else tone(430,t,.15,.04)}
function music(){playing=!playing;$('#music').setAttribute('aria-pressed',playing);$('#music').setAttribute('aria-label',playing?'关闭音乐':'开启音乐');if(!playing){clearInterval(melodyTimer);audio?.pause();return}if(c.music){audio??=new Audio(c.music);audio.loop=true;audio.volume=.36;audio.play().catch(()=>{playing=false;$('#music').setAttribute('aria-pressed','false');$('#helper').textContent='音乐暂时无法播放，可继续拆礼物。'});return}getAudio();if(!ctx)return;const notes=[523,659,784,659,587,698,880,698,440,523,659,523,392,494,587,494];let i=0;const tick=()=>{if(playing&&ctx?.state==='running')tone(notes[i++%notes.length],ctx.currentTime,.86,.045,'sine')};tick();melodyTimer=setInterval(tick,580)}
$('#music').onclick=music;
function complete(){if(ready)return;ready=true;alt.hidden=true;next.hidden=false;next.textContent=chapters[n][6];if(n===6){ending=true;$('#helper').textContent='Merry Christmas · '+c.to;let el=document.createElement('div');el.className='endline';el.textContent='With love, '+c.from;stage.append(el)}}
function ribbonFinish(){if(unwrapped)return;unwrapped=true;$('#present').classList.add('unwrapped');$('#hint').textContent='蝴蝶结解开了！';$('#helper').textContent='包装里有一份只给你的惊喜。';fx('chime');setTimeout(complete,550)}
const ribbon=$('#ribbon'),present=$('#present');
ribbon.addEventListener('pointerdown',e=>{if(unwrapped)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};ribbon.setPointerCapture(e.pointerId);$('#hint').textContent='再拉一点点…'});
ribbon.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;let d=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);present.style.setProperty('--pull',Math.min(1,d/92));if(d>92)ribbonFinish()});
for(let type of ['pointerup','pointercancel','lostpointercapture'])ribbon.addEventListener(type,()=>{drag=null;if(!unwrapped){present.style.setProperty('--pull',0);$('#hint').textContent='↘ 拉动丝带，解开蝴蝶结'}});
ribbon.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ribbonFinish()}});
alt.onclick=()=>{if(n===0)ribbonFinish();else if(frame)frame.contentWindow.postMessage({command:'assist'},location.origin)};
next.onclick=()=>{if(!ready)return;if(n===6){location.reload();return}go(n+1)};
function go(i){voice?.pause();n=i;ready=false;frame=null;ending=false;next.hidden=true;const ch=chapters[n];$('#card').dataset.chapter=n;$('#kicker').textContent=ch[0];$('#heading').textContent=ch[1];$('#desc').textContent=ch[2];$('#helper').textContent=ch[3];alt.textContent=ch[4];alt.hidden=!ch[4];dots();stage.replaceChildren();stage.className='stage frame'+(n===5?' letterstage':'');const f=document.createElement('iframe');f.title=ch[1];f.src=ch[5]+'/index.html';f.setAttribute('allow','autoplay; accelerometer; gyroscope');stage.append(f);frame=f;stage.style.animation='none';void stage.offsetWidth;stage.style.animation='';
 if(n===5){const paper=document.createElement('div');paper.className='letter-paper';paper.tabIndex=0;paper.setAttribute('aria-label','完整的祝福信');const b=document.createElement('b');b.textContent='To '+c.to+'：\n\n';paper.append(b,document.createTextNode(c.letter+'\n\nFrom '+c.from));stage.prepend(paper);if(c.voice){const btn=document.createElement('button');btn.className='voice';btn.textContent='▶ 听一听专属语音';btn.onclick=()=>{voice??=new Audio(c.voice);if(voice.paused){voice.play().then(()=>btn.textContent='Ⅱ 暂停语音').catch(()=>btn.textContent='语音暂不可用，点击重试')}else{voice.pause();btn.textContent='▶ 继续听语音'}voice.onended=()=>btn.textContent='↻ 再听一次'};stage.append(btn)}setTimeout(()=>{if(n===5)complete()},1800)}
 if(n===6){$('#helper').textContent='拖动星尘，然后松手，星光会慢慢聚合。'}
 window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame?.contentWindow||!e.data?.parcel)return;let {type,value}=e.data;if(type==='complete')complete();else if(type==='status'&&!ready)$('#helper').textContent=String(value);else if(['chime','rustle','tap'].includes(type))fx(type)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend().catch(()=>{});else if(playing)ctx?.resume().catch(()=>{})});
})();
