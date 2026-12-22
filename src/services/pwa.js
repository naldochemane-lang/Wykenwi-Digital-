let serviceWorkerRegistrationStarted = false;

export function initPwa() {
  if (serviceWorkerRegistrationStarted) return;
  serviceWorkerRegistrationStarted = true;
  if (!('serviceWorker' in navigator)) return;

  // Se já havia um service worker a controlar a página, quando um novo
  // assumir o controlo recarregamos uma única vez para mostrar a versão nova.
  const tinhaControlador = !!navigator.serviceWorker.controller;
  let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaControlador || recarregou) return;
    recarregou = true;
    window.location.reload();
  });

  // Pede o que faltar e avisa quando já se pode usar sem internet.
  const completar = () => navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('completar'));
  navigator.serviceWorker.addEventListener('message', e => {
    if (!e.data || e.data.tipo !== 'offline-pronto') return;
    try {
      if (localStorage.getItem('wk-offline') === e.data.versao) return;
      localStorage.setItem('wk-offline', e.data.versao);
    } catch { /* sem armazenamento: mostra o aviso na mesma */ }
    const aviso = document.createElement('div');
    aviso.textContent = '✅ Pronto para usar sem internet';
    aviso.setAttribute('role', 'status');
    aviso.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#16A34A;color:#fff;padding:12px 18px;border-radius:14px;font:700 15px system-ui;white-space:nowrap';
    document.body.appendChild(aviso);
    setTimeout(() => aviso.remove(), 6000);
  });
  window.addEventListener('online', completar);
  completar();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(registration => {
      console.info('[SW] Registado:', registration.scope);
      registration.update();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update();
      });
    })
    .catch(error => console.warn('[SW] Erro no registo:', error));
}
