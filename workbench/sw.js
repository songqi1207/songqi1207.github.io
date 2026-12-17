const CACHE="mochi-workbench-shell-v50";
const SHELL=["./index.html", "./manifest.json", "./icon.svg", "./dance-original.css", "./family-english.css", "./english-studio.css", "./ielts.css?v=32", "./capture.css", "./workflows.css", "./agenda-glass.css", "./mobile-input.css?v=42", "./dance-trial.css?v=24", "./shared-module-polish.css?v=50", "./dance-theme.css?v=24", "./health-tabs.css?v=4", "./dance-curriculum.js?v=45", "./dance-original-integration.js?v=45", "./family-english.js", "./english-studio.js", "./ielts-daily.js?v=22", "./ielts.js?v=49", "./capture.js?v=25", "./workflows.js?v=50", "./mobile-input.js?v=42", "./dance-trial.js?v=38", "./shared-module-polish.js?v=29", "./dance-theme.js?v=25", "./life-routines.css?v=25", "./life-routines.js?v=25", "./health-tabs.js?v=48", "./module-growth.js?v=49"];

const pathOf = p => new URL(p, self.registration.scope);
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(p => new Request(pathOf(p), {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mochi-workbench-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
 const url = new URL(e.request.url);
 if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(pathOf('./').pathname)) return;
 const page = url.pathname === pathOf('./').pathname || url.pathname === pathOf('./index.html').pathname;
 if (e.request.mode === 'navigate' && page) {
  e.respondWith(fetch(e.request).catch(() => caches.match(pathOf('./index.html')))); return;
 }
 if (SHELL.some(p => pathOf(p).href === url.href)) e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request)));
});
