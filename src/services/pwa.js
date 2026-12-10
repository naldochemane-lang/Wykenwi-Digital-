export function initPwa() {
  let deferredPrompt = null;
  const banner = document.getElementById('pwa-banner');
  const install = document.getElementById('pwa-install-btn');
  const close = document.getElementById('pwa-close-btn');
  const offline = document.getElementById('offline-banner');

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    if (!localStorage.getItem('lerbem_pwa_dismissed')) {
      window.setTimeout(() => banner?.classList.add('show'), 3000);
    }
  });
  window.addEventListener('appinstalled', () => {
    banner?.classList.remove('show');
    deferredPrompt = null;
  });
  install?.addEventListener('click', async () => {
    banner?.classList.remove('show');
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  });
  close?.addEventListener('click', () => {
    banner?.classList.remove('show');
    localStorage.setItem('lerbem_pwa_dismissed', '1');
  });

  const updateOnlineStatus = () => offline?.classList.toggle('show', !navigator.onLine);
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.info('[SW] Registado:', reg.scope))
      .catch(error => console.warn('[SW] Erro no registo:', error));
  }
}
