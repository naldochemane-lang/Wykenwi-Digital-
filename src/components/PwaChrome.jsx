export default function PwaChrome() {
  return (
    <>
      <div id="mascote-bubble" aria-live="polite">
        <div className="mascote-inner">
          <span className="mascote-owl" aria-hidden="true">🦉</span>
          <div className="mascote-speech" id="mascote-txt" />
        </div>
      </div>
      <div id="offline-banner" role="status">📶 Modo offline — o teu progresso fica guardado neste dispositivo</div>
      <div id="pwa-banner" role="dialog" aria-label="Instalar LerBem">
        <span className="pwa-icon" aria-hidden="true">📲</span>
        <div className="pwa-text">
          <div className="pwa-title">Instalar LerBem</div>
          <div className="pwa-sub">Adiciona ao ecrã inicial — funciona offline!</div>
        </div>
        <button className="pwa-btn" id="pwa-install-btn" type="button">Instalar</button>
        <button className="pwa-close" id="pwa-close-btn" type="button" aria-label="Fechar aviso de instalação">✕</button>
      </div>
      <div id="error-screen" role="alert">
        <div aria-hidden="true" style={{ fontSize: '3rem' }}>😟</div>
        <h2>Erro ao carregar</h2>
        <p>Verifica a tua ligação à internet<br />e tenta novamente.</p>
        <button type="button" onClick={() => window.location.reload()}>🔄 Tentar novamente</button>
      </div>
    </>
  );
}
