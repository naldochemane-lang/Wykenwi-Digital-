export default function InstallPrompt() {
  return (
    <div id="pwa-banner" role="dialog" aria-label="Instalar Wykenwi Digital">
      <span className="pwa-icon" aria-hidden="true">📲</span>
      <div className="pwa-text">
        <div className="pwa-title">Instalar Wykenwi Digital</div>
        <div className="pwa-sub">Adiciona ao ecrã inicial — funciona offline!</div>
      </div>
      <button className="pwa-btn" id="pwa-install-btn" type="button">Instalar</button>
      <button className="pwa-close" id="pwa-close-btn" type="button" aria-label="Fechar aviso de instalação">✕</button>
    </div>
  );
}
