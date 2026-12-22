// A lista e a versão são preenchidas no build (scripts/sw-precache.js).
const VERSAO = 'dev';
const BUILD = [];
const CACHE = 'wykenwi-' + VERSAO;
const CDN = ['cdn.jsdelivr.net', 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const EXTERNOS = [
  'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800;900&family=Nunito:wght@600;700;800;900&display=swap'
];
const TUDO = ['./', ...BUILD];

// Descarrega o que ainda falta. Devolve true quando a aplicação está completa.
async function completar() {
  const cache = await caches.open(CACHE);
  const guardar = async url => {
    if (await cache.match(url)) return;
    const r = await fetch(url, { cache: 'reload' });
    if (!r.ok) throw new Error(url);
    await cache.put(url, r);
  };
  const res = await Promise.allSettled(TUDO.map(guardar));
  await Promise.allSettled(EXTERNOS.map(guardar));
  return res.every(r => r.status === 'fulfilled');
}

self.addEventListener('install', event => {
  event.waitUntil(completar().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Só apaga a versão antiga quando a nova está completa, para nunca ficar sem ficheiros.
    if (await completar()) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('wykenwi') && k !== CACHE).map(k => caches.delete(k)));
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'completar') return;
  event.waitUntil(completar().then(ok => {
    if (ok && BUILD.length) event.source.postMessage({ tipo: 'offline-pronto', versao: VERSAO });
  }));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === self.location.origin;
  if (!local && !CDN.includes(url.hostname)) return;

  const daRede = () => fetch(req).then(r => {
    if (r.status === 200) {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(req, copia));
    }
    return r;
  });
  const guardado = () => caches.match(req, { ignoreSearch: local, ignoreVary: true });
  const pagina = req.mode === 'navigate' || url.pathname.endsWith('.json');

  if (local && (pagina || !BUILD.length)) {
    // Páginas: rede primeiro, para receber actualizações; sem internet, usa o guardado.
    // Com rede fraca não se espera mais de 3 s: abre logo o que está guardado.
    const rede = daRede();
    const copia = async () => (await guardado()) || (req.mode === 'navigate' && await caches.match('./index.html'));
    const limite = new Promise(ok => setTimeout(ok, 3000)).then(copia);
    event.respondWith(Promise.race([rede, limite.then(r => r || rede)])
      .catch(async () => (await copia()) || Response.error()));
    event.waitUntil(rede.catch(() => {}));
  } else {
    // Restantes ficheiros: primeiro o que está no dispositivo (rápido e funciona offline).
    event.respondWith(guardado().then(r => r || daRede()));
  }
});
