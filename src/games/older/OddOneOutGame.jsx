import React, { useState, useEffect } from 'react';
import { shuffle, FAIXAS, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

function SerieIntruso({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(() => shuffle([...D_OLDER.diferenteNiveis[nivel - 1]]).slice(0, PERGUNTAS_POR_NIVEL));
    const [shuf, setShuf] = useState([]);
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 12, onXp, onTerminar });
    useEffect(() => { setShuf(shuffle(pool[idx].grupo)); }, [idx]);
    const ex = pool[idx];
    const resp = (op) => {
        if (fb) return;
        responder(op === ex.certo, `🌟 ${ex.certo} é o intruso! ${ex.dica}`, `❌ Era: ${ex.certo} — ${ex.dica}`);
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FEF2F2', overflow: 'hidden' }}>
            <GameHeader titulo={`O Intruso · Nível ${nivel}`} emoji="🔍" cor={F.cor} sombra={F.sombra}
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 12px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.92rem', color: '#991B1B', textAlign: 'center' }}>Toca no que não pertence ao grupo!</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {shuf.map((item, i) => (
                        <button key={i} disabled={!!fb} onClick={() => resp(item)} style={{
                            background: fb && item === ex.certo ? '#FFF7ED' : fb ? '#FFF1F2' : '#fff',
                            border: `3px solid ${fb && item === ex.certo ? '#F97316' : fb ? '#FECACA' : '#E2E8F0'}`,
                            borderRadius: 20, padding: '20px 10px', cursor: fb ? 'default' : 'pointer',
                            boxShadow: fb ? 'none' : '0 6px 0 #E2E8F0', transition: 'all .25s',
                            fontSize: '3rem', textAlign: 'center', fontFamily: "'Baloo 2',cursive", fontWeight: 900, color: '#1C1917',
                            transform: fb && item === ex.certo ? 'scale(1.08)' : 'scale(1)',
                            animation: fb && item === ex.certo ? 'correctPop .4s ease' : 'none',
                        }}>
                            {item}
                            {fb && item === ex.certo && (
                                <div style={{ fontSize: '.65rem', fontFamily: 'Nunito,sans-serif', fontWeight: 900, color: '#F97316', marginTop: 4 }}>✓ Intruso!</div>
                            )}
                        </button>
                    ))}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoDiferente_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieIntruso nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoDiferente_Older;
