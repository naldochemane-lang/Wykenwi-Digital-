import React, { useEffect, useRef } from 'react';
import { ligarTelaInteira } from '../services/telaInteira.js';

// Abre um jogo de public/jogo-<nome>.html (código em public/jogos/) dentro da app.
// O jogo envia "wk-acerto" (pontos) e "wk-sair" (voltar ao menu).
export default function JogoNovo({ jogo, onFim, onXp, soundEnabled = true }) {
  const frame = useRef(null);
  useEffect(() => {
    const ouvir = (e) => {
      if (e.source !== frame.current?.contentWindow || !e.data) return;
      if (e.data.tipo === 'wk-acerto') onXp?.(Number(e.data.valor) || 10);
      if (e.data.tipo === 'wk-sair') onFim?.();
    };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, [onXp, onFim]);

  return (
    <iframe
      ref={frame}
      title="Jogo"
      src={`${import.meta.env.BASE_URL}jogo-${jogo}.html?som=${soundEnabled ? 1 : 0}`}
      allow="autoplay"
      onLoad={e => ligarTelaInteira(e.currentTarget)}
      style={{ flex: 1, minHeight: 0, width: '100%', border: 0 }}
    />
  );
}
