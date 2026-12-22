// تشغيل البرنامج من غير نت. غيّر الرقم مع كل نسخة جديدة
const V = 'amana-2.1', SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const F = ['./', 'index.html', 'app.js', 'cloud.js', 'xl.js', 'map.js', 'seed.json', 'config.js', 'logo.png', 'icon-192.png', 'icon-512.png', 'manifest.json', ...['app', 'auth', 'firestore'].map(x => SDK + `firebase-${x}-compat.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('amana-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const own = u.origin === location.origin && !u.pathname.startsWith('/__/'), lib = u.href.startsWith(SDK), font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!own && !lib && !font) return;
  // ملفات البرنامج: النت الأول، ولو مفيش من المتخزن. المكتبات والخطوط: المتخزن الأول
  e.respondWith((async () => {
    const c = await caches.open(V), hit = () => c.match(e.request, { ignoreSearch: own });
    if (!own) { const h = await hit(); if (h) return h; const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
    try { const r = await Promise.race([fetch(e.request), new Promise((_, n) => setTimeout(() => n(0), 5000))]); if (r.ok) c.put(e.request, r.clone()); return r; } catch { return (await hit()) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request); }
  })());
});
