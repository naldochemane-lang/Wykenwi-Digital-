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
