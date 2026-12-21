import React, { useState, useEffect } from 'react';
import { falar, Som, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { R, pick, EXTENSO } from '../Mcq.jsx';
import { FRUTOS } from '../../data/gamesNovos.js';

// Nível 1: 1 a 4 frutos · Nível 2: 2 a 7 · Nível 3: 5 a 10, sem pontinhos de ajuda
const CONFIG = { 1: { bandeja: 8, min: 1, max: 4, pontos: true }, 2: { bandeja: 12, min: 2, max: 7, pontos: true }, 3: { bandeja: 12, min: 5, max: 10, pontos: false } };
const montar = (nivel) => {
    const { min, max } = CONFIG[nivel];
    return Array.from({ length: PERGUNTAS_POR_NIVEL }, () => ({ N: R(min, max), fruta: pick(FRUTOS) }));
};
const VAZIO = (idx) => ({ idx, dentro: [], erros: 0, dica: '' });

function SerieFrutos({ nivel, faixa, onXp, onTerminar, onFim }) {
    const cfg = CONFIG[nivel];
    const [pool] = useState(() => montar(nivel));
    const [estado, setEstado] = useState(VAZIO(0));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, bonusCombo: 4, tempoCerto: 1300, tempoErrado: 2200, onXp, onTerminar });
    const { N, fruta } = pool[idx];
    const st = estado.idx === idx ? estado : VAZIO(idx);
    const instrucao = `Põe ${EXTENSO[N]} ${fruta[1]} no cesto`;
    useEffect(() => {
        const t = setTimeout(() => falar(instrucao, .8), 250);
        return () => clearTimeout(t);
    }, [idx]);
    const alternar = (i) => {
        if (fb) return;
        const dentro = st.dentro.includes(i) ? st.dentro.filter(x => x !== i) : [...st.dentro, i];
        setEstado({ ...st, dentro, dica: '' });
        if (dentro.length > st.dentro.length) falar(EXTENSO[dentro.length], .9);
    };
    const confirmar = () => {
        if (fb) return;
        const n = st.dentro.length;
        if (n === N) {
            Som.acerto();
            responder(st.erros <= 1, `🧺 Muito bem! São ${N}!`, `🧺 Eram ${N}! Conta com mais cuidado.`);
            falar(`Muito bem! São ${EXTENSO[N]}`, .8);
        }
        else {
            Som.erro();
            const dica = n < N ? `Faltam ${N - n}` : `Tens ${n - N} a mais`;
            setEstado({ ...st, erros: st.erros + 1, dica });
            falar(n < N ? `Faltam ${EXTENSO[N - n] || N - n}` : `Tens ${EXTENSO[n - N] || n - N} a mais`, .8);
        }
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg,#F0FDF4,#FEF9C3)', overflow: 'hidden' }}>
            <GameHeader titulo={`Frutos · Nível ${nivel}`} emoji="🥭" cor="#16A34A" sombra="#166534"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
                <div style={{ background: '#fff', borderRadius: 26, padding: '12px 10px', textAlign: 'center', boxShadow: '0 5px 0 rgba(0,0,0,.12)', width: '100%' }}>
                    <div style={{ fontSize: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                        🧺 <b style={{ fontSize: '5rem', lineHeight: 1, color: '#F97316', background: 'rgba(249,115,22,.15)', borderRadius: 24, padding: '0 24px', fontFamily: "'Baloo 2',cursive" }}>{N}</b>
                        <button onClick={() => falar(instrucao, .8)} aria-label="Ouvir outra vez" style={{ border: 'none', borderRadius: '50%', width: 52, height: 52, fontSize: '1.6rem',
                            background: '#6366F1', color: '#fff', boxShadow: '0 4px 0 rgba(0,0,0,.25)', cursor: 'pointer' }}>🔊</button>
                    </div>
                    {cfg.pontos && <div style={{ fontSize: '1.5rem', letterSpacing: 3, color: '#F97316', lineHeight: 1.2 }}>{'●'.repeat(N)}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4, width: '100%' }}>
                    {Array.from({ length: cfg.bandeja }, (_, i) => (
                        <button key={i} disabled={!!fb} onClick={() => alternar(i)} aria-label={fruta[1]} style={{
                            border: 'none', background: 'none', fontSize: '2.4rem', padding: 2, cursor: 'pointer', transition: '.2s',
                            opacity: st.dentro.includes(i) ? .2 : 1, transform: st.dentro.includes(i) ? 'scale(.7)' : 'scale(1)',
                        }}>{fruta[0]}</button>
                    ))}
                </div>
                <div style={{ fontSize: '1.6rem', fontFamily: "'Baloo 2',cursive", fontWeight: 800, color: '#14532D' }}>🧺 {st.dentro.length}</div>
                <button onClick={confirmar} disabled={!!fb} style={{ border: 'none', borderRadius: 18, background: '#16A34A', color: '#fff', padding: '10px 26px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: '1.3rem', boxShadow: '0 4px 0 rgba(0,0,0,.2)', cursor: 'pointer' }}>Confirmar ✔</button>
                <div style={{ textAlign: 'center', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem', color: '#B45309', minHeight: '1.6rem' }}>{!fb && st.dica}</div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoFrutos_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieFrutos nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoFrutos_Young;
