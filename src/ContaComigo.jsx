import { useEffect } from 'react';
import { ligarTelaInteira } from './services/telaInteira.js';

// Embebe um jogo HTML (em public/) dentro do LerBem.
// Props iguais às dos outros jogos: onFim (sair), onXp (dar pontos), soundEnabled.
// ficheiro: nome do HTML em public/ (por omissão, o jogo dos mais pequenos).
export default function ContaComigo({ onFim, onXp, soundEnabled = true, ficheiro = 'conta-comigo.html' }) {
  useEffect(() => {
    const ouvir = (e) => {
      if (e.data && e.data.tipo === 'conta-comigo-acerto' && onXp) onXp(1);
    };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, [onXp]);

  const src = `${import.meta.env.BASE_URL}${ficheiro}?som=${soundEnabled ? 1 : 0}`;
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <button
        onClick={onFim}
        style={{
          alignSelf: 'flex-start',
          margin: 8,
          padding: '6px 14px',
          fontFamily: 'Nunito, sans-serif',
          fontSize: 16,
          fontWeight: 800,
          border: 0,
          borderRadius: 14,
          background: '#F97316',
          color: '#fff',
          cursor: 'pointer',
        }}
      >
        ← Voltar
      </button>
      <iframe
        onLoad={e => ligarTelaInteira(e.currentTarget)}
        key={src}
        title="Jogo"
        src={src}
        allow="autoplay"
        style={{ flex: 1, minHeight: 0, width: '100%', border: 0 }}
      />
    </div>
  );
}
