// A lista e a versão são preenchidas no build (scripts/sw-precache.js).
const VERSAO = 'dev';
const BUILD = [];          // essenciais: descarregados na instalação
const PEDIDO = {};         // ficheiro -> marca do conteúdo: guardados quando são abertos
const JUNTOS = {};         // jogo -> ficheiros que ele usa
const JOGOS = 'wykenwi-jogos';   // sobrevive às actualizações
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
      await Promise.all(keys.filter(k => k.startsWith('wykenwi') && k !== CACHE && k !== JOGOS).map(k => caches.delete(k)));
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  // Sem aviso de "offline pronto": os jogos só ficam disponíveis depois de abertos.
  if (event.data === 'completar') event.waitUntil(completar());
});

const chaveDe = nome => new URL(nome, self.registration.scope).href + '?v=' + PEDIDO[nome];

// Ao abrir um jogo, guarda também o que ele usa (só o que falta ou mudou).
async function guardarJunto(nome) {
  const cache = await caches.open(JOGOS);
  for (const f of JUNTOS[nome] || []) {
    if (await cache.match(chaveDe(f))) continue;
    try {
      const base = new URL(f, self.registration.scope).href;
      const r = await fetch(base, { cache: 'no-cache' });
      if (r.status !== 200) continue;
      await cache.delete(base, { ignoreSearch: true });
      await cache.put(chaveDe(f), r);
    } catch { /* sem rede ou sem espaço: fica para a próxima vez */ }
  }
}

// Jogo nunca aberto e sem internet: explica, em vez de abrir a aplicação dentro do jogo.
const semJogo = () => new Response(
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<body style="margin:0;height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;box-sizing:border-box;font:700 18px system-ui;background:#FFF7ED;color:#7C2D12">' +
  '<div style="font-size:56px">📶</div><div>Liga a internet para abrir este jogo pela primeira vez.</div>' +
  '<button style="font:inherit;padding:12px 24px;border:0;border-radius:14px;background:#F97316;color:#fff" ' +
  'onclick="parent!==window?parent.postMessage({tipo:\'wk-sair\'},location.origin):location.href=\'./\'">Voltar</button>',
  { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

// Ficheiro de um jogo. Páginas: rede primeiro (3 s). Resto: o guardado, se o conteúdo não mudou.
function aPedido(event, req, nome) {
  const base = new URL(nome, self.registration.scope).href;
  const chave = chaveDe(nome);
  const abrir = caches.open(JOGOS);
  const actual = abrir.then(c => c.match(chave));
  const antigo = () => abrir.then(c => c.match(base, { ignoreSearch: true }));
  const daRede = () => fetch(req.url, { cache: 'no-cache' }).then(async r => {
    if (r.status === 200) {
      const copia = r.clone(), c = await abrir;
      await c.delete(base, { ignoreSearch: true });
      await c.put(chave, copia).catch(() => {});   // sem espaço: joga-se na mesma
    }
    return r;
  });
  if (req.mode !== 'navigate') {
    // se já está guardado, não se gasta internet
    return event.respondWith(actual.then(r => r || daRede().catch(async () => (await antigo()) || Response.error())));
  }
  const rede = daRede();
  const copia = async () => (await actual) || (await antigo());
  const limite = new Promise(ok => setTimeout(ok, 3000)).then(copia);
  event.respondWith(Promise.race([rede, limite.then(r => r || rede)])
    .catch(async () => (await copia()) || semJogo()));
  event.waitUntil(rede.then(() => guardarJunto(nome)).catch(() => {}));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === self.location.origin;
  if (!local && !CDN.includes(url.hostname)) return;

  const nome = local ? url.href.split(/[?#]/)[0].slice(self.registration.scope.length) : '';
  if (Object.prototype.hasOwnProperty.call(PEDIDO, nome)) return aPedido(event, req, nome);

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
