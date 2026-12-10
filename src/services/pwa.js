let serviceWorkerRegistrationStarted = false;

export function initPwa() {
  if (serviceWorkerRegistrationStarted) return;
  serviceWorkerRegistrationStarted = true;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => console.info('[SW] Registado:', registration.scope))
      .catch(error => console.warn('[SW] Erro no registo:', error));
  }
}
