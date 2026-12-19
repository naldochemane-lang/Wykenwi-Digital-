import { useEffect } from 'react';

export function useInstallPrompt() {
  useEffect(() => {
    let deferredPrompt = null;
    const banner = document.getElementById('pwa-banner');
    const install = document.getElementById('pwa-install-btn');
    const close = document.getElementById('pwa-close-btn');
    const offline = document.getElementById('offline-banner');

    const onBeforeInstall = event => {
      event.preventDefault();
      deferredPrompt = event;
      if (!localStorage.getItem('wykenwi_pwa_dismissed_v2')) window.setTimeout(() => banner?.classList.add('show'), 3000);
    };
    const onInstalled = () => { banner?.classList.remove('show'); deferredPrompt = null; };
    const onInstallClick = async () => {
      banner?.classList.remove('show');
      if (!deferredPrompt) {
        window.alert('Para instalar: abre o menu ⋮ do Chrome e escolhe “Instalar aplicação” ou “Adicionar ao ecrã principal”.');
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    };
    const onCloseClick = () => { banner?.classList.remove('show'); localStorage.setItem('wykenwi_pwa_dismissed_v2', '1'); };
    const updateOnlineStatus = () => offline?.classList.toggle('show', !navigator.onLine);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    install?.addEventListener('click', onInstallClick);
    close?.addEventListener('click', onCloseClick);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();
    const fallbackTimer = window.setTimeout(() => {
      if (!localStorage.getItem('wykenwi_pwa_dismissed_v2') && !window.matchMedia('(display-mode: standalone)').matches) {
        banner?.classList.add('show');
      }
    }, 3500);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      install?.removeEventListener('click', onInstallClick);
      close?.removeEventListener('click', onCloseClick);
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      window.clearTimeout(fallbackTimer);
    };
  }, []);
}
