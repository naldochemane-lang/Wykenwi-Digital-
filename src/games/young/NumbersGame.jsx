import React, { useState } from 'react';
import { gerarPoolJacare, Som, Mascote, falar, JacareIntro, GrupoEmoji, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';

// Jacaré Guloso: Nível 1 compara 1–3 · Nível 2 compara 1–5 · Nível 3 compara 4–8
const INTERVALOS = [{ min: 1, max: 3 }, { min: 1, max: 5 }, { min: 4, max: 8 }];

function SerieJacare({ nivel, faixa, onXp, onTerminar, onFim }) {
    const { min, max } = INTERVALOS[nivel - 1];
    const [pool] = useState(() => gerarPoolJacare(PERGUNTAS_POR_NIVEL, min, max));
    const [toque, setToque] = useState(null); // { idx, lado }
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 12, tempoCerto: 1400, tempoErrado: 1900, onXp, onTerminar });
    const { tema, esq, dir, maior } = pool[idx];
    const resposta = toque && toque.idx === idx ? toque.lado : null;
    const maiorEsq = esq === maior;
    const responderLado = (lado) => {
        if (fb) return;
        setToque({ idx, lado });
        const ok = (lado === 'esq' ? esq : dir) === maior;
        if (ok) {
            Som.acerto();
            if (navigator.vibrate) navigator.vibrate(50);
            if (typeof confetti === 'function') confetti({ particleCount: 65, spread: 55, origin: { y: .72 } });
            Mascote.acerto();
            falar(`${maior} ${tema.nome}!`, .8);
            if (combo + 1 >= 3) { Som.combo(combo + 1); Mascote.combo(combo + 1); }
        }
        else {
            Som.erro();
            if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
            Mascote.erro();
        }
        responder(ok, `🌟 Correcto! ${maior} ${tema.nome} é mais!`, `❌ O jacaré queria os ${maior} ${tema.nome}!`);
    };
    const estiloLado = (qtd) => {
        if (!resposta) return { bg: '#FFFDE7', borda: '#FDE68A', sombra: '0 6px 0 #F59E0B44' };
        if (qtd === maior) return { bg: '#DCFCE7', borda: '#16A34A', sombra: '0 6px 0 #15803D55' };
        return { bg: '#FEE2E2', borda: '#DC2626', sombra: 'none' };
    };
    const lado = (nome, qtd) => {
        const e = estiloLado(qtd);
        const errou = resposta === nome && qtd !== maior;
        return (
            <button onClick={() => responderLado(nome)} disabled={!!resposta} style={{
                flex: 1, borderRadius: 22, border: `3px solid ${e.borda}`, background: e.bg, cursor: resposta ? 'default' : 'pointer',
                boxShadow: e.sombra, transform: errou ? 'translateY(4px)' : 'none', transition: 'all .18s',
                animation: resposta && qtd === maior ? 'correctPop .4s ease' : errou ? 'shake .35s ease' : 'none',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 6px',
            }}>
                <GrupoEmoji count={qtd} emoji={tema.emoji} pulse={!resposta} shake={errou} />
                <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem', marginTop: 4,
                    color: resposta && qtd === maior ? '#15803D' : errou ? '#DC2626' : '#B45309' }}>{qtd}</div>
            </button>
        );
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' }}>
            <GameHeader titulo={`Jacaré · Nível ${nivel}`} emoji="🐊" cor="#F59E0B" sombra="#B45309"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '10px 12px 12px', gap: 8, overflow: 'hidden' }}>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem', color: '#92400E', textAlign: 'center', margin: 0, lineHeight: 1.3 }}>
                    Toca no grupo com <span style={{ color: '#D97706' }}>mais {tema.nome}!</span> 🐊
                </p>
                <div style={{ flex: 1, display: 'flex', alignItems: 'stretch', gap: 8, minHeight: 0 }}>
                    {lado('esq', esq)}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, flexShrink: 0, width: 44 }}>
                        <div style={{ fontSize: '2.2rem', filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.25))', transition: 'transform .3s cubic-bezier(.34,1.56,.64,1)',
                            transform: resposta ? (maiorEsq ? 'rotate(-12deg)' : 'scaleX(-1) rotate(-12deg)') : 'none' }}>🐊</div>
                        <div style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 900, fontSize: '.6rem', color: '#B45309', textAlign: 'center', lineHeight: 1.2 }}>
                            {resposta ? (maiorEsq ? '←' : '→') : 'VS'}
                        </div>
                    </div>
                    {lado('dir', dir)}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoNumeros_Young({ onFim, onXp, faixa }) {
    const [intro, setIntro] = useState(true);
    if (intro)
        return <JacareIntro onIniciar={() => setIntro(false)} />;
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieJacare nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoNumeros_Young;
