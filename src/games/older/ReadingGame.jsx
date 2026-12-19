import React, { useState, useEffect } from 'react';
import { shuffle, FAIXAS, BotaoOp, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

function SerieLacunas({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    // as opções são baralhadas (antes a certa vinha sempre em primeiro lugar)
    const [pool] = useState(() => shuffle([...D_OLDER.leitura.niveis[nivel - 1]])
        .slice(0, PERGUNTAS_POR_NIVEL).map(q => ({ ...q, opcs: shuffle(q.opcs) })));
    const [escolha, setEscolha] = useState(null);
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 12, onXp, onTerminar });
    useEffect(() => { setEscolha(null); }, [idx]);
    const ex = pool[idx];
    const partes = ex.frase.split('___');
    const resp = (op) => {
        if (fb) return;
        setEscolha(op);
        responder(op === ex.certa, '🌟 Correcto! Muito bem!', `❌ Era: "${ex.certa}"`);
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#EEF2FF', overflow: 'hidden' }}>
            <GameHeader titulo={`Completa a Frase · Nível ${nivel}`} emoji="📝" cor={F.cor} sombra={F.sombra}
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ background: '#E0E7FF', borderRadius: 18, border: '2.5px solid #C7D2FE', padding: '22px 20px', textAlign: 'center', boxShadow: '0 6px 0 #C7D2FE55' }}>
                    <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem', color: '#4338CA', marginBottom: 12 }}>Escolhe a palavra que falta</p>
                    <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.4rem', color: '#1C1917', lineHeight: 1.8 }}>
                        {partes[0]}
                        <span style={{
                            display: 'inline-block', minWidth: 90, margin: '0 6px', transition: 'color .3s,border-color .3s',
                            borderBottom: `3px solid ${fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor}`,
                            color: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor,
                        }}>{escolha || '___'}</span>
                        {partes[1]}
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {ex.opcs.map(op => (
                        <BotaoOp key={op} texto={op} correto={!!fb && op === ex.certa}
                            errado={fb?.tipo === 'errado' && op === escolha && op !== ex.certa}
                            neutro={!fb} cor={F.cor} sombra={F.sombra} fontSize="1.1rem" padding="20px 10px"
                            disabled={!!fb} onClick={() => resp(op)} />
                    ))}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoLacuna_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieLacunas nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoLacuna_Older;
