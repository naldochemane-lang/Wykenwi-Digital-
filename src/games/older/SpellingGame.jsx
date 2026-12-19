import React, { useState, useEffect } from 'react';
import { shuffle, FAIXAS, falar, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

function SerieSoletrar({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(() => shuffle([...D_OLDER.soletrarNiveis[nivel - 1]]).slice(0, PERGUNTAS_POR_NIVEL));
    const [resp, setResp] = useState([]);
    const [dis, setDis] = useState([]);
    const [letras, setLetras] = useState([]);
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 15, onXp, onTerminar });
    const it = pool[idx];
    useEffect(() => {
        setLetras(shuffle(it.t.split('')));
        setResp([]);
        setDis([]);
        const t = setTimeout(() => falar(it.t, .75), 300);
        return () => clearTimeout(t);
    }, [idx]);
    const tap = (l, i) => {
        if (dis.includes(i) || fb) return;
        const nr = [...resp, l], nd = [...dis, i];
        setResp(nr);
        setDis(nd);
        if (nr.length === it.t.length)
            responder(nr.join('') === it.t, `🌟 Perfeito! "${it.t}"!`, `❌ Era "${it.t}"`);
    };
    const apagar = () => { if (!resp.length || fb) return; setResp(r => r.slice(0, -1)); setDis(d => d.slice(0, -1)); };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#F0F9FF', overflow: 'hidden' }}>
            <GameHeader titulo={`Soletrar · Nível ${nivel}`} emoji="🔡" cor={F.cor} sombra={F.sombra}
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: 6 }}>{it.emoji}</div>
                    <button onClick={() => falar(it.t, .7)} style={{ background: '#E0F2FE', border: 'none', borderRadius: 12, padding: '6px 16px', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem', color: '#0369A1', cursor: 'pointer' }}>🔊 Ouvir palavra</button>
                </div>
                <div style={{ minHeight: 54, background: '#F0F9FF', borderRadius: 14, border: '2.5px solid #BAE6FD', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, flexWrap: 'wrap', boxShadow: '0 4px 0 #BAE6FD' }}>
                    {resp.length === 0
                        ? <span style={{ color: '#94A3B8', fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem' }}>Toca nas letras abaixo…</span>
                        : resp.map((l, i) => (
                            <span key={i} style={{
                                width: 38, height: 42, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10,
                                background: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : '#0EA5E9',
                                color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem',
                                boxShadow: fb ? 'none' : '0 3px 0 #0174A8', transition: 'background .3s',
                            }}>{l.toUpperCase()}</span>
                        ))}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center' }}>
                    {letras.map((l, i) => (
                        <button key={i} disabled={dis.includes(i) || !!fb} onClick={() => tap(l, i)} style={{
                            width: 44, height: 44, borderRadius: 12,
                            background: dis.includes(i) ? '#F1F5F9' : '#fff',
                            border: `2.5px solid ${dis.includes(i) ? '#E2E8F0' : '#0EA5E9'}`,
                            fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.15rem',
                            color: dis.includes(i) ? '#CBD5E1' : '#0EA5E9', cursor: dis.includes(i) ? 'not-allowed' : 'pointer',
                            boxShadow: dis.includes(i) ? 'none' : '0 4px 0 #BAE6FD',
                        }}>{l.toUpperCase()}</button>
                    ))}
                </div>
                {resp.length > 0 && !fb && (
                    <button onClick={apagar} style={{ alignSelf: 'center', background: 'none', border: '2px solid #FECACA', borderRadius: 10, padding: '6px 16px', color: '#EF4444', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.8rem', cursor: 'pointer' }}>⌫ Apagar</button>
                )}
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoSoletrar_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieSoletrar nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoSoletrar_Older;
