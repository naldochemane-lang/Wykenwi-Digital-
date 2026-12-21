import React, { useState, useEffect, useMemo } from 'react';
import { shuffle, FAIXAS, falar, Som, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { amostra } from '../Mcq.jsx';
import { FRASES } from '../../data/gamesNovos.js';

// Nível 1: frases de 3–4 palavras · Nível 2: 5 palavras · Nível 3: 6–7 palavras
const VAZIO = (idx) => ({ idx, k: 0, usados: [], erros: 0, dica: '', erroIdx: -1 });
const embaralhar = (palavras) => {
    let r = shuffle([...palavras]), g = 0;
    while (r.join(' ') === palavras.join(' ') && g++ < 10) r = shuffle([...palavras]);
    return r;
};

function SerieFrases({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(() => amostra(FRASES[nivel], PERGUNTAS_POR_NIVEL));
    const [estado, setEstado] = useState(VAZIO(0));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 12, onXp, onTerminar });
    const frase = pool[idx];
    const palavras = useMemo(() => frase.split(' '), [idx]);
    const fichas = useMemo(() => embaralhar(palavras), [idx]);
    const st = estado.idx === idx ? estado : VAZIO(idx);
    useEffect(() => {
        const t = setTimeout(() => falar('Ordena a frase', .8), 250);
        return () => clearTimeout(t);
    }, [idx]);
    const tocar = (i, x) => {
        if (fb || st.usados.includes(i)) return;
        if (x === palavras[st.k]) {
            Som.toque && Som.toque();
            const k = st.k + 1;
            setEstado({ ...st, k, usados: [...st.usados, i], dica: '', erroIdx: -1 });
            if (k === palavras.length) {
                Som.acerto();
                falar(frase, .8);
                responder(st.erros <= 1, `🌟 ${frase}`, `❌ A frase era: ${frase}`);
            }
        }
        else {
            Som.erro();
            setEstado({ ...st, erros: st.erros + 1, dica: 'Essa palavra vem mais tarde', erroIdx: i });
        }
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FDF2F8', overflow: 'hidden' }}>
            <GameHeader titulo={`Frases · Nível ${nivel}`} emoji="🔤" cor="#EC4899" sombra="#9D174D"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ background: '#fff', borderRadius: 26, padding: 16, textAlign: 'center', boxShadow: '0 5px 0 rgba(0,0,0,.12)', minHeight: 150,
                    display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: '#1C1917' }}>Toca nas palavras pela ordem certa</div>
                    <div style={{ minHeight: '3rem', fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: '1.5rem', color: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {st.k === 0 ? '…' : palavras.slice(0, st.k).join(' ')}
                    </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                    {fichas.map((x, i) => (
                        <button key={`${i}-${st.erroIdx === i ? st.erros : 0}`} disabled={!!fb || st.usados.includes(i)} onClick={() => tocar(i, x)} style={{
                            border: 'none', borderRadius: 14, padding: '10px 14px', background: '#6366F1', color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 800,
                            fontSize: '1.1rem', boxShadow: '0 4px 0 rgba(0,0,0,.2)', cursor: 'pointer', opacity: st.usados.includes(i) ? .25 : 1,
                            animation: st.erroIdx === i ? 'shake .35s ease' : 'none',
                        }}>{x}</button>
                    ))}
                </div>
                <div style={{ textAlign: 'center', fontFamily: 'Nunito,sans-serif', fontWeight: 800, color: '#BE185D', minHeight: '1.6rem' }}>{!fb && st.dica}</div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoFrases_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieFrases nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoFrases_Older;
