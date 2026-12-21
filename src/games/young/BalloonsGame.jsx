import React, { useState, useEffect } from 'react';
import { shuffle, falar, Som, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { R, amostra, EXTENSO } from '../Mcq.jsx';

const COL = ['#EF4444', '#F97316', '#6366F1', '#0EA5E9', '#EC4899', '#16A34A'];
// Nível 1: 6 balões, 2 certos, números 1–5 · Nível 2: 9 balões, 3 certos, 1–9 · Nível 3: 12 balões, 4 certos, 1–10, sem pontinhos
const CONFIG = { 1: { total: 6, alvos: 2, max: 5, pontos: true }, 2: { total: 9, alvos: 3, max: 9, pontos: true }, 3: { total: 12, alvos: 4, max: 10, pontos: false } };

const montar = (nivel) => {
    const { total, alvos, max } = CONFIG[nivel];
    return amostra(Array.from({ length: max }, (_, i) => i + 1), PERGUNTAS_POR_NIVEL).map(t => {
        const v = Array(alvos).fill(t);
        while (v.length < total) { const x = R(1, max); if (x !== t) v.push(x); }
        return { t, valores: shuffle(v) };
    });
};
const VAZIO = (idx) => ({ idx, estourados: [], erros: 0, dica: '', erroIdx: -1 });

function SerieBaloes({ nivel, faixa, onXp, onTerminar, onFim }) {
    const cfg = CONFIG[nivel];
    const [pool] = useState(() => montar(nivel));
    const [estado, setEstado] = useState(VAZIO(0));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, bonusCombo: 4, tempoCerto: 1300, tempoErrado: 2200, onXp, onTerminar });
    const q = pool[idx];
    const st = estado.idx === idx ? estado : VAZIO(idx);
    const instrucao = `Rebenta os balões com o número ${EXTENSO[q.t]}`;
    useEffect(() => {
        const t = setTimeout(() => falar(instrucao, .8), 250);
        return () => clearTimeout(t);
    }, [idx]);
    const tocar = (i, v) => {
        if (fb || st.estourados.includes(i)) return;
        if (v === q.t) {
            Som.acerto();
            const novos = [...st.estourados, i];
            setEstado({ ...st, estourados: novos, dica: '', erroIdx: -1 });
            if (novos.length === cfg.alvos)
                responder(st.erros <= 1, '🎈 POP! Muito bem!', '🎈 Todos rebentados, mas cuidado com os enganos!');
        }
        else {
            Som.erro();
            setEstado({ ...st, erros: st.erros + 1, dica: `Esse é o ${v}. Procura o ${q.t}`, erroIdx: i });
            falar(`Esse é o ${EXTENSO[v]}. Procura o ${EXTENSO[q.t]}`, .8);
        }
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg,#E0F2FE,#BAE6FD)', overflow: 'hidden' }}>
            <style>{`
                @keyframes balaoFlutua{50%{transform:translateY(-8px)}}
                @keyframes balaoPop{to{transform:scale(1.6);opacity:0}}
            `}</style>
            <GameHeader titulo={`Balões · Nível ${nivel}`} emoji="🎈" cor="#F43F5E" sombra="#9F1239"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ background: '#fff', borderRadius: 26, padding: '12px 10px', textAlign: 'center', boxShadow: '0 5px 0 rgba(0,0,0,.12)' }}>
                    <div style={{ fontSize: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                        🎈 <b style={{ fontSize: '5rem', lineHeight: 1, color: '#F97316', background: 'rgba(249,115,22,.15)', borderRadius: 24, padding: '0 24px', fontFamily: "'Baloo 2',cursive" }}>{q.t}</b>
                        <button onClick={() => falar(instrucao, .8)} aria-label="Ouvir outra vez" style={{ border: 'none', borderRadius: '50%', width: 52, height: 52, fontSize: '1.6rem',
                            background: '#6366F1', color: '#fff', boxShadow: '0 4px 0 rgba(0,0,0,.25)', cursor: 'pointer' }}>🔊</button>
                    </div>
                    {cfg.pontos && <div style={{ fontSize: '1.5rem', letterSpacing: 3, color: '#F97316', lineHeight: 1.2 }}>{'●'.repeat(q.t)}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                    {q.valores.map((v, i) => {
                        const estourado = st.estourados.includes(i);
                        return (
                            <button key={`${i}-${st.erroIdx === i ? st.erros : 0}`} disabled={!!fb || estourado} onClick={() => tocar(i, v)} aria-label={String(v)} style={{
                                border: 'none', height: 92, borderRadius: '50% 50% 50% 50% / 58% 58% 42% 42%', background: COL[i % 6], color: '#fff',
                                fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: '2.2rem', boxShadow: 'inset -8px -8px 0 rgba(0,0,0,.15)', cursor: 'pointer',
                                animation: estourado ? 'balaoPop .3s forwards' : st.erroIdx === i ? 'shake .35s ease' : `balaoFlutua 3s ease-in-out ${i * .25}s infinite`,
                                pointerEvents: estourado ? 'none' : 'auto', WebkitTapHighlightColor: 'transparent',
                            }}>{v}</button>
                        );
                    })}
                </div>
                <div style={{ textAlign: 'center', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem', color: '#0369A1', minHeight: '1.6rem' }}>{!fb && st.dica}</div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoBaloes_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieBaloes nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoBaloes_Young;
