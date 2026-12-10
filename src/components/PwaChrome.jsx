import InstallPrompt from './InstallPrompt.jsx';
import ErrorScreen from './ErrorScreen.jsx';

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
      <InstallPrompt />
      <ErrorScreen />
    </>
  );
}
