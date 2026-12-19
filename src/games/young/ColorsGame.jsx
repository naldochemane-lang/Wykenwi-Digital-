import React from 'react';
const { useState, useEffect, useCallback, useRef, useMemo } = React;
import { shuffle, FAIXAS, falar, Resultado, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoCores_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.cores]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => falar(`Que cor é esta?`, .75), 200); }, [idx]);
    const it = pool[idx];
    // Escolhe e baralha as opções uma vez por pergunta (antes mudavam a cada render)
    const opts = useMemo(() => {
        const erradas = shuffle(D_YOUNG.cores.filter(c => c.nome !== pool[idx].nome)).slice(0, 2);
        return shuffle([pool[idx], ...erradas]);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const resp = (op) => {
        if (fb)
            return;
        const ok = op.nome === it.nome;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.nome}! Correcto!` : `❌ Era ${it.nome}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Cores", emoji: "\uD83C\uDFA8", cor: "#EF4444", sombra: "#991B1B", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Que cor \u00E9 esta? \uD83C\uDFA8"),
            React.createElement("div", { style: { display: 'flex', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 150, height: 150, borderRadius: '50%', background: it.hex,
                        boxShadow: `0 12px 0 ${it.hex}88,0 16px 40px ${it.hex}55`,
                        animation: 'mascotBreathe 3s ease-in-out infinite',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '4rem' } }, it.emoji)),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement("button", { key: op.nome, disabled: !!fb, onClick: () => resp(op), style: {
                    background: fb && op.nome === it.nome ? it.hex : fb ? '#F1F5F9' : '#fff',
                    border: `3px solid ${fb && op.nome === it.nome ? it.hex : '#E2E8F0'}`,
                    borderRadius: 16, padding: '16px 6px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                    color: fb && op.nome === it.nome ? '#fff' : '#1C1917',
                    cursor: fb ? 'default' : 'pointer',
                    boxShadow: fb ? 'none' : '0 5px 0 #E2E8F0', transition: 'all .2s', textAlign: 'center',
                    animation: fb && op.nome === it.nome ? 'correctPop .35s ease' : 'none',
                } },
                React.createElement("div", { style: { fontSize: '1.8rem', marginBottom: 4 } }, op.emoji),
                op.nome)))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoCores_Young;
