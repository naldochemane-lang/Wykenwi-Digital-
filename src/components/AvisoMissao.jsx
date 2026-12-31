import { useEffect, useRef, useState } from 'react';
import { MISSOES, lerMissoes } from './Missoes.jsx';

// Banner no topo quando uma missão fica completa a meio de um jogo. Não bloqueia os toques.
export default function AvisoMissao({ faixa, activo }) {
  const [aviso, setAviso] = useState(null);
  const vistas = useRef(null);
  useEffect(() => {
    let fim;
    const ver = () => {
      const m = lerMissoes();
      const lista = MISSOES[faixa === 'older' ? 'older' : 'young'];
      const feitas = lista.filter(([id, , meta]) => (m.c[id] || 0) >= meta);
      const chaves = feitas.map(([id]) => `${m.d}:${id}`);
      const nova = vistas.current && chaves.some(k => !vistas.current.has(k));
      vistas.current = new Set(chaves);
      if (!nova || !activo || m.pago) return;
      setAviso(feitas.length === lista.length
        ? '🎁 Missão Concluída! Volta ao Mapa para receber o prémio'
        : `✅ Missão Concluída! Já tens ${feitas.length} de ${lista.length}`);
      clearTimeout(fim);
      fim = setTimeout(() => setAviso(null), 4000);
    };
    ver();
    const t = setInterval(ver, 1000);
    window.addEventListener('storage', ver); // os jogos em iframe avisam logo
    return () => { clearInterval(t); clearTimeout(fim); window.removeEventListener('storage', ver); };
  }, [faixa, activo]);

  if (!aviso || !activo) return null;
  return (
    <div role="status" style={{ position: 'fixed', left: 12, right: 12, top: 'calc(8px + env(safe-area-inset-top,0px))', zIndex: 1000, pointerEvents: 'none',
      maxWidth: 420, margin: '0 auto', padding: '10px 14px', borderRadius: 18, textAlign: 'center', fontWeight: 900, fontSize: 15,
      background: 'linear-gradient(90deg,#FDE047,#FACC15)', color: '#713F12', boxShadow: '0 4px 14px #0006', animation: 'wk-descer .45s cubic-bezier(.34,1.56,.64,1)' }}>
      <style>{'@keyframes wk-descer{from{transform:translateY(-120%);opacity:0}}'}</style>
      {aviso}
    </div>
  );
}
