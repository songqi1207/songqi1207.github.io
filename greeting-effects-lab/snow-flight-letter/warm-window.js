(() => {
 'use strict';
 const wrap = document.getElementById('warm-window');
 if (!wrap) return;
 const q = s => wrap.querySelector(s);
 const title = q('.ww-title'), copy = q('.ww-copy'), counter = q('.ww-count'), memory = q('.ww-memory'), photo = q('.ww-photo'), drawing = q('.ww-art'), audio = q('.ww-audio'), audioStatus = q('.ww-audio-status');
 const prev = q('[data-ww=prev]'), next = q('[data-ww=next]'), skip = q('[data-ww=skip]'), voiceButton = q('[data-ww=voice]');
 const lowered = window.matchMedia('(prefers-reduced-motion:reduce)');
 let urls = [], pages = [], index = 0, timer = 0, callback, returnFocus, soundSource = '';
 const focal = (node) => { try { node?.focus({preventScroll:true}); } catch { node?.focus(); } };
 function fromFile(file, className, limit){
  if (!(file instanceof Blob) || !file.type.startsWith(className + '/') || !file.size || file.size > limit) return '';
  const url = URL.createObjectURL(file); urls.push(url); return url;
 }
 function cleanup(){
  clearTimeout(timer);
  audio.pause(); audio.removeAttribute('src'); audio.load();
  photo.removeAttribute('src'); urls.forEach(url => URL.revokeObjectURL(url));
  urls = []; soundSource = '';
 }
 function setVisual(){
  q('.ww-shell').scrollTop=0;
  const page = pages[index];
  title.textContent = page.title; copy.textContent = page.copy;
  counter.textContent = (index + 1) + ' / ' + pages.length + ' 页';
  if (page.picture) { photo.hidden = false; photo.src = page.picture; }
  else { photo.hidden = true; photo.removeAttribute('src'); }
  drawing.hidden = !!page.picture || index !== 0;
  memory.hidden = drawing.hidden && photo.hidden;
  prev.disabled = index === 0;
  next.textContent = index === pages.length - 1 ? '收好这封信' : '下一页 ›';
  voiceButton.hidden = !soundSource || index !== pages.length - 1;
  audioStatus.hidden = true;
  if (voiceButton.hidden && !audio.paused) { audio.pause(); }
 }
 function turn(move){
  const target = index + move;
  if (target < 0 || target >= pages.length || wrap.dataset.state === 'closing') return;
  index = target;
  if (!lowered.matches) { wrap.classList.remove('is-turning'); void wrap.offsetWidth; wrap.classList.add('is-turning'); }
  setVisual(); focal(title);
 }
 function close(reason){
  if (wrap.hidden || wrap.dataset.state === 'closing') return;
  audio.pause(); wrap.dataset.state = 'closing';
  timer = setTimeout(() => {
   const done = callback, back = returnFocus;
   reset();
   if (typeof done === 'function') done({reason});
   if (back?.isConnected && !back.hidden) focal(back);
  }, lowered.matches ? 0 : 345);
 }
 function reset(){
  cleanup();
  wrap.hidden = true; wrap.classList.remove('is-turning'); delete wrap.dataset.state;
  callback = undefined; returnFocus = undefined;
 }
 function open({name='', onDone, photos=[], voice=null, notes=[]} = {}){
  if (!wrap.hidden) return;
  cleanup();
  const recipient = typeof name === 'string' ? Array.from(name.trim()).slice(0,18).join('') : '';
  const pics = Array.isArray(photos) ? photos.slice(0,2).map(file => fromFile(file,'image',12*1024*1024)).filter(Boolean) : [];
  soundSource = fromFile(voice,'audio',16*1024*1024);
  if(soundSource) audio.src = soundSource;
  pages = [
   {title:recipient ? '写给' + recipient + '：' : '写给窗前的你：',picture:pics[0],copy:'雪下到很晚，街上安静下来。我留了一盏灯，想等你路过时，把这封信交给你。'},
   {title:'愿你留一点时间给自己',picture:pics[1],copy:'愿你的冬天有热茶、有睡够的早晨，也有几个不必赶着去哪里的晚上。哪怕今天没做完所有事，也可以先回家。'},
   {title:'圣诞快乐',copy:'雪会停，灯还亮着。等你下次想起这一晚，愿你记得，有人认真地祝你过得好。'}
  ];
  if(Array.isArray(notes)) pages.forEach((page,i)=>{ if(typeof notes[i] === 'string' && notes[i].trim()) page.copy = Array.from(notes[i].trim()).slice(0,320).join(''); });
  index = 0; callback = onDone; returnFocus = document.activeElement;
  voiceButton.setAttribute('aria-pressed','false');
  voiceButton.textContent = '♪ 听一小段语音';
  setVisual(); wrap.hidden = false; wrap.dataset.state = 'opening'; focal(title);
 }
 photo.addEventListener('error',() => {
  if (wrap.hidden) return;
  photo.hidden = true; drawing.hidden = index !== 0; memory.hidden = drawing.hidden;
 });
 audio.addEventListener('pause',() => {voiceButton.textContent = '♪ 听一小段语音';voiceButton.setAttribute('aria-pressed','false');});
 audio.addEventListener('ended',() => {voiceButton.textContent = '♪ 再听一遍';voiceButton.setAttribute('aria-pressed','false');});
 wrap.addEventListener('click',async event => {
  const key = event.target.closest('[data-ww]')?.dataset.ww;
  if(key==='skip') close('skipped');
  if(key==='prev') turn(-1);
  if(key==='next') index === pages.length - 1 ? close('finished') : turn(1);
  if(key==='voice' && soundSource){
   if (!audio.paused) { audio.pause(); return; }
   try { await audio.play(); voiceButton.textContent = '暂停语音';voiceButton.setAttribute('aria-pressed','true'); }
   catch { audioStatus.textContent='这段语音无法播放，仍可继续读信。'; audioStatus.hidden=false; }
  }
 });
 wrap.addEventListener('pointerdown',event => event.stopPropagation());
 wrap.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); close('skipped'); }
  if (event.key === 'ArrowRight' && index < pages.length-1) { event.preventDefault(); turn(1); }
  if (event.key === 'ArrowLeft' && index>0) { event.preventDefault(); turn(-1); }
  if (event.key === 'Tab') {
   const nodes = [skip,voiceButton,prev,next].filter(x => !x.hidden && !x.disabled);
   if (event.shiftKey && (document.activeElement===nodes[0] || document.activeElement===title)) {event.preventDefault();focal(nodes.at(-1));}
   else if(!event.shiftKey && document.activeElement===nodes.at(-1)){event.preventDefault();focal(nodes[0]);}
  }
 });
 window.mochiWarmWindow = {open, reset};
})();