import React, { useMemo, useState } from 'react';
import { Som, Mascote, falar, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';

const ALVOS = [1, 2, 3, 4, 5, 6, 2, 4, 1, 3, 5, 6, 3, 2, 5];
const CORES = ['#EF4444', '#3B82F6', '#F59E0B', '#22C55E', '#A855F7'];

function SerieBaloes({ nivel, faixa, onXp, onTerminar }) {
  const total = PERGUNTAS_POR_NIVEL || 15;
  const [pool] = useState(() => Array.from({ length: total }, (_, i) => ALVOS[i % ALVOS.length]));
  const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, tempoCerto: 1200, tempoErrado: 1400, onXp, onTerminar });
  const alvo = pool[idx];
  const opcoes = useMemo(() => {
    const extras = [alvo - 1, alvo + 1, alvo + 2, 1].filter(n => n > 0 && n <= (nivel === 3 ? 10 : 6) && n !== alvo);
    return [...new Set([alvo, ...extras])].slice(0, nivel === 1 ? 3 : nivel === 2 ? 4 : 5).sort(() => Math.random() - .5);
  }, [idx, alvo, nivel]);
  const responderNumero = numero => {
    if (fb) return;
    const ok = numero === alvo;
    if (ok) { Som.acerto(); Mascote.acerto(); falar(`${alvo}`, .8); navigator.vibrate?.(50); }
    else { Som.erro(); Mascote.erro(); navigator.vibrate?.([70, 40, 70]); }
    responder(ok, ok ? `🌟 Muito bem! Era o ${alvo}.` : '💡 Conta os pontinhos e tenta outra vez!');
  };
  const baloes = n => Array.from({ length: n }, (_, i) => <span key={i} style={{ display: 'inline-block', fontSize: '2rem', margin: '2px', animation: `mascotBreathe 2s ease-in-out ${i * .08}s infinite` }}>🎈</span>);
  return <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' }}>
    <GameHeader titulo="Balões" emoji="🎈" cor="#EC4899" sombra="#9D174D" idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onTerminar} />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '12px 14px', gap: 10, overflow: 'hidden' }}>
      <p style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem', color: '#9D174D', textAlign: 'center', margin: 0 }}>Rebenta os balões com o número certo</p>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFBEB', borderRadius: 24, padding: 12 }}>
        <div style={{ fontSize: '3.8rem', marginBottom: 8 }}>🎈</div>
        <div style={{ maxWidth: 280, textAlign: 'center', lineHeight: 1 }}>{baloes(alvo)}</div>
        <p style={{ color: '#64748B', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem', marginTop: 14 }}>Ouve o número e conta os pontinhos!</p>
      </div>
      <FbBox fb={fb} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(opcoes.length, 3)},1fr)`, gap: 10 }}>
        {opcoes.map((numero, i) => <button key={`${idx}-${numero}`} onClick={() => responderNumero(numero)} disabled={!!fb} style={{ minHeight: 76, borderRadius: 18, border: `3px solid ${CORES[i % CORES.length]}`, background: fb && numero === alvo ? '#DCFCE7' : '#fff', color: '#1C1917', fontFamily: "'Baloo 2',cursive", fontSize: '2rem', fontWeight: 900, cursor: fb ? 'default' : 'pointer', boxShadow: `0 5px 0 ${CORES[i % CORES.length]}66` }}>{numero}</button>)}
      </div>
    </div>
  </div>;
}

export default function JogoBaloes_Young({ onFim, onXp, faixa }) {
  const [intro, setIntro] = useState(true);
  if (intro) return <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24, textAlign: 'center', background: 'linear-gradient(160deg,#FFF3E8,#FEF9C3)' }}><div style={{ fontSize: '6rem' }}>🎈</div><h1 style={{ fontFamily: "'Baloo 2',cursive", margin: 0 }}>Balões</h1><p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, color: '#64748B' }}>Rebenta os balões com o número certo</p><div style={{ padding: '10px 18px', border: '2px solid #FCA5A5', borderRadius: 18, color: '#9D174D', fontWeight: 900 }}>💡 Ouve o número e conta os pontinhos!</div><button onClick={() => setIntro(false)} style={{ marginTop: 14, border: 0, borderRadius: 24, padding: '18px 48px', background: 'linear-gradient(135deg,#EC4899,#9D174D)', color: '#fff', fontFamily: "'Baloo 2',cursive", fontSize: '1.3rem', fontWeight: 900, boxShadow: '0 7px 0 #831843', cursor: 'pointer' }}>🎮 Jogar Agora!</button></div>;
  return <JogoPorNiveis faixa={faixa} onMenu={onFim}>{({ nivel, terminar }) => <SerieBaloes nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} />}</JogoPorNiveis>;
}
