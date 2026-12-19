import React, { useState, useEffect, useMemo } from 'react';
import { shuffle, FAIXAS, falar, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

const FORMAS = D_YOUNG.formas;
const forma = (nome) => FORMAS.find(f => f.nome === nome);

function FormaSvg({ svg, cor = '#F97316', emoji }) {
    const estilo = { width: '100%', height: '100%' };
    if (svg === 'circle')
        return <svg viewBox="0 0 100 100" style={estilo}><circle cx="50" cy="50" r="42" fill={cor} /></svg>;
    if (svg === 'triangle')
        return <svg viewBox="0 0 100 100" style={estilo}><polygon points="50,8 95,92 5,92" fill={cor} /></svg>;
    if (svg === 'square')
        return <svg viewBox="0 0 100 100" style={estilo}><rect x="8" y="8" width="84" height="84" rx="8" fill={cor} /></svg>;
    if (svg === 'heart')
        return <svg viewBox="0 0 100 100" style={estilo}><path d="M50,85 C20,65 5,48 5,32 A22,22,0,0,1,50,22 A22,22,0,0,1,95,32 C95,48 80,65 50,85Z" fill={cor} /></svg>;
    if (svg === 'star')
        return <svg viewBox="0 0 100 100" style={estilo}><polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill={cor} /></svg>;
    return <span style={{ fontSize: '3.5rem' }}>{emoji}</span>;
}

// Nível 1: vê a forma e escolhe o nome (3 opções com emoji)
// Nível 2: ouve o nome e toca na forma certa (4 formas)
// Nível 3: perguntas sobre lados e pontas; toca na forma certa (4 formas)
const montarPool = (nivel) => {
    if (nivel < 3)
        return shuffle([...FORMAS]).slice(0, PERGUNTAS_POR_NIVEL).map(f => ({ ...f, certa: f.nome }));
    return shuffle([...D_YOUNG.formasPerguntas]).slice(0, PERGUNTAS_POR_NIVEL);
};

function SerieFormas({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(() => montarPool(nivel));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, bonusCombo: 4, tempoCerto: 1300, tempoErrado: 2200, onXp, onTerminar });
    const [escolhida, setEscolhida] = useState(null);
    const it = pool[idx];
    const certa = it.certa || it.nome;
    const opts = useMemo(() => {
        const n = nivel === 1 ? 2 : 3;
        return shuffle([forma(certa), ...shuffle(FORMAS.filter(f => f.nome !== certa)).slice(0, n)]);
    }, [idx]);
    const pergunta = nivel === 1 ? 'Que forma é esta?' : nivel === 2 ? `Toca no ${certa}!` : it.perg;
    useEffect(() => {
        setEscolhida(null);
        const t = setTimeout(() => falar(pergunta, .75), 200);
        return () => clearTimeout(t);
    }, [idx]);
    const resp = (op) => {
        if (fb) return;
        setEscolhida(op.nome);
        responder(op.nome === certa, `🌟 ${certa}! Correcto!`, `❌ Era ${certa}!`);
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' }}>
            <GameHeader titulo={`Formas · Nível ${nivel}`} emoji="🔺" cor="#F97316" sombra="#C2410C"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: nivel === 1 ? '1.1rem' : '1.25rem', color: '#064E3B', textAlign: 'center', margin: 0 }}>
                    {pergunta} {nivel === 1 ? '🔺' : '🔊'}
                </p>
                {nivel === 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: 150, height: 150, animation: 'mascotBreathe 3s ease-in-out infinite' }}>
                            <FormaSvg svg={it.svg} emoji={it.emoji} />
                        </div>
                    </div>
                )}
                {nivel === 1 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        {opts.map(op => (
                            <button key={op.nome} disabled={!!fb} onClick={() => resp(op)} style={{
                                background: fb && op.nome === certa ? '#F97316' : fb ? '#F1F5F9' : '#fff',
                                border: `3px solid ${fb && op.nome === certa ? '#F97316' : '#E2E8F0'}`,
                                borderRadius: 16, padding: '16px 6px', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                                color: fb && op.nome === certa ? '#fff' : '#1C1917', cursor: fb ? 'default' : 'pointer',
                                boxShadow: fb ? 'none' : '0 5px 0 #E2E8F0', transition: 'all .2s', textAlign: 'center',
                                animation: fb && op.nome === certa ? 'correctPop .35s ease' : 'none',
                            }}>
                                <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{op.emoji}</div>
                                {op.nome}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {opts.map(op => {
                            const eCerta = op.nome === certa;
                            const errada = fb && op.nome === escolhida && !eCerta;
                            return (
                                <button key={op.nome} disabled={!!fb} onClick={() => resp(op)} aria-label={op.nome} style={{
                                    aspectRatio: '1', borderRadius: 20, padding: 18,
                                    background: fb && eCerta ? '#DCFCE7' : errada ? '#FEE2E2' : fb ? '#F1F5F9' : '#fff',
                                    border: `3px solid ${fb && eCerta ? '#16A34A' : errada ? '#DC2626' : '#E2E8F0'}`,
                                    boxShadow: fb ? 'none' : '0 6px 0 #E2E8F0', cursor: fb ? 'default' : 'pointer', transition: 'all .2s',
                                    animation: fb && eCerta ? 'correctPop .35s ease' : errada ? 'shake .35s ease' : 'none',
                                }}>
                                    <FormaSvg svg={op.svg} emoji={op.emoji} cor={fb && !eCerta && !errada ? '#CBD5E1' : '#F97316'} />
                                </button>
                            );
                        })}
                    </div>
                )}
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoFormas_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieFormas nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoFormas_Young;
