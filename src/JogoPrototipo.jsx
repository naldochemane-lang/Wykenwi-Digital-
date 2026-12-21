import { useEffect } from 'react';

// Mostra um dos jogos do protótipo (public/jogos-novos.html) dentro da app.
export default function JogoPrototipo({ jogo, onFim, onXp, soundEnabled = true }) {
  useEffect(() => {
    const ouvir = (e) => {
      if (e.origin !== window.location.origin || !e.data) return;
      if (e.data.tipo === 'wk-acerto' && onXp) onXp(e.data.valor);
      if (e.data.tipo === 'wk-sair' && onFim) onFim();
    };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, [onXp, onFim]);

  const src = `${import.meta.env.BASE_URL}jogos-novos.html?jogo=${jogo}&som=${soundEnabled ? 1 : 0}`;
  return (
    <iframe
      key={src}
      title="Jogo"
      src={src}
      allow="autoplay"
      style={{ flex: 1, minHeight: 0, width: '100%', border: 0 }}
    />
  );
}
