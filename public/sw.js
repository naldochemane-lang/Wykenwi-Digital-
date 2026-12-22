const CACHE = 'wykenwi-digital-v28';
const CORE = ['./', './index.html', './jogos-novos.html', './cesto.webp', './carro.webp', './motor.wav', './carro-anda.webp',
  ...['pao', 'ovo', 'manga', 'sumo', 'arroz', 'leite', 'banana', 'caderno'].flatMap(n => ['', '-2', '-3', '-4'].flatMap(q => [`./produtos/${n}${q}.webp`, `./produtos/${n}${q}.jpg`])), './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png',
  ...['leao', 'elefante', 'crocodilo', 'macaco', 'vaca', 'galo', 'cao', 'gato', 'sapo', 'ovelha'].map(n => `./sons/${n}.mp3`)];

// Guarda cada ficheiro à parte: se um (por exemplo um ícone) faltar,
// o service worker instala-se na mesma em vez de falhar por completo.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(CORE.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro: com internet, a app mostra sempre a versão mais recente.
// Sem internet, usa o que está guardado na cache.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;
  if (!sameOrigin) return;

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(response => {
        if (response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(cached => cached || caches.match('./index.html'))
      )
  );
});
