import React, { useState, useEffect, useMemo } from 'react';
import { shuffle, FAIXAS, falar, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

const CORES = D_YOUNG.cores;
const hexDe = (nome) => CORES.find(c => c.nome === nome).hex;

// Nível 1: vê a cor, 3 opções com emoji · Nível 2: vê a cor, 4 opções só com o nome
// Nível 3: "De que cor é a banana?" com 3 opções de cor
const montarPool = (nivel) => {
    if (nivel < 3)
        return shuffle([...CORES]).slice(0, PERGUNTAS_POR_NIVEL);
    return shuffle(CORES.map(c => c.nome)).slice(0, PERGUNTAS_POR_NIVEL).map(nome => {
        const lista = D_YOUNG.coresObjectos.filter(o => o.cor === nome);
        return lista[Math.floor(Math.random() * lista.length)];
    });
};

function SerieCores({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(() => montarPool(nivel));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, bonusCombo: 4, tempoCerto: 1300, tempoErrado: 2200, onXp, onTerminar });
    const it = pool[idx];
    const certa = nivel === 3 ? it.cor : it.nome;
    const opts = useMemo(() => {
        const erradas = shuffle(CORES.filter(c => c.nome !== certa)).slice(0, nivel === 2 ? 3 : 2);
        return shuffle([CORES.find(c => c.nome === certa), ...erradas]);
    }, [idx]);
    const pergunta = nivel === 3 ? `De que cor é ${it.texto}?` : 'Que cor é esta?';
    useEffect(() => {
        const t = setTimeout(() => falar(pergunta, .75), 200);
        return () => clearTimeout(t);
    }, [idx]);
    const resp = (op) => {
        if (fb) return;
        responder(op.nome === certa, `🌟 ${certa}! Correcto!`, `❌ Era ${certa}!`);
    };
    const hexCerta = hexDe(certa);
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF', overflow: 'hidden' }}>
            <GameHeader titulo={`Cores · Nível ${nivel}`} emoji="🎨" cor="#EF4444" sombra="#991B1B"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem', color: '#6B7280', textAlign: 'center' }}>{pergunta} 🎨</p>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {nivel === 3
                        ? <div style={{ width: 150, height: 150, borderRadius: '50%', background: '#F1F5F9', border: '4px solid #E2E8F0',
                            animation: 'mascotBreathe 3s ease-in-out infinite', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>{it.emoji}</div>
                        : <div style={{ width: 150, height: 150, borderRadius: '50%', background: it.hex,
                            boxShadow: `0 12px 0 ${it.hex}88,0 16px 40px ${it.hex}55`, animation: 'mascotBreathe 3s ease-in-out infinite',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>{nivel === 1 ? it.emoji : ''}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: nivel === 2 ? '1fr 1fr' : '1fr 1fr 1fr', gap: 10 }}>
                    {opts.map(op => {
                        const eCerta = op.nome === certa;
                        return (
                            <button key={op.nome} disabled={!!fb} onClick={() => resp(op)} style={{
                                background: fb && eCerta ? hexCerta : fb ? '#F1F5F9' : '#fff',
                                border: `3px solid ${fb && eCerta ? hexCerta : '#E2E8F0'}`,
                                borderRadius: 16, padding: nivel === 2 ? '22px 6px' : '16px 6px',
                                fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: nivel === 2 ? '1.3rem' : '1rem',
                                color: fb && eCerta ? '#fff' : '#1C1917', cursor: fb ? 'default' : 'pointer',
                                boxShadow: fb ? 'none' : '0 5px 0 #E2E8F0', transition: 'all .2s', textAlign: 'center',
                                animation: fb && eCerta ? 'correctPop .35s ease' : 'none',
                            }}>
                                {nivel === 1 && <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{op.emoji}</div>}
                                {nivel === 3 && <div style={{ width: 38, height: 38, borderRadius: '50%', background: op.hex, margin: '0 auto 6px', border: '2px solid rgba(0,0,0,.08)' }} />}
                                {op.nome}
                            </button>
                        );
                    })}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoCores_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieCores nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoCores_Young;
