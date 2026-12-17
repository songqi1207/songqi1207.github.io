const CACHE="mochi-workbench-shell-v54";
const SHELL=["./index.html", "./manifest.json", "./icon.svg", "./dance-original.css?v=53", "./family-english.css", "./english-studio.css", "./ielts.css?v=32", "./capture.css", "./workflows.css?v=53", "./agenda-glass.css", "./mobile-input.css?v=42", "./dance-trial.css?v=24", "./shared-module-polish.css?v=52", "./dance-theme.css?v=24", "./health-tabs.css?v=4", "./dance-curriculum.js?v=45", "./dance-original-integration.js?v=53", "./family-english.js?v=53", "./english-studio.js?v=53", "./ielts-daily.js?v=22", "./ielts.js?v=53", "./capture.js?v=53", "./workflows.js?v=53", "./mobile-input.js?v=42", "./dance-trial.js?v=38", "./shared-module-polish.js?v=29", "./dance-theme.js?v=25", "./life-routines.css?v=53", "./life-routines.js?v=53", "./health-tabs.js?v=48", "./module-growth.js?v=53", "./today-habits.css?v=54", "./today-habits.js?v=54", "./career-targets.css?v=55", "./career-targets.js?v=55"];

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
