import React from 'react';
const { useState, useEffect, useCallback, useRef, useMemo } = React;
import { shuffle, FAIXAS, falar, Resultado, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoFormas_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.formas]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => falar(`Que forma é esta?`, .75), 200); }, [idx]);
    const it = pool[idx];
    // Escolhe e baralha as opções uma vez por pergunta (antes mudavam a cada render)
    const opts = useMemo(() => {
        const erradas = shuffle(D_YOUNG.formas.filter(f => f.nome !== pool[idx].nome)).slice(0, 2);
        return shuffle([pool[idx], ...erradas]);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const svgForma = (svg, cor = '#6366F1') => {
        if (svg === 'circle')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("circle", { cx: "50", cy: "50", r: "42", fill: cor }));
        if (svg === 'triangle')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("polygon", { points: "50,8 95,92 5,92", fill: cor }));
        if (svg === 'square')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("rect", { x: "8", y: "8", width: "84", height: "84", rx: "8", fill: cor }));
        if (svg === 'heart')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("path", { d: "M50,85 C20,65 5,48 5,32 A22,22,0,0,1,50,22 A22,22,0,0,1,95,32 C95,48 80,65 50,85Z", fill: cor }));
        if (svg === 'star')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("polygon", { points: "50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35", fill: cor }));
        return React.createElement("span", { style: { fontSize: '3.5rem' } }, it.emoji);
    };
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
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Formas", emoji: "\uD83D\uDD3A", cor: "#F97316", sombra: "#C2410C", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem',
                    color: '#064E3B', textAlign: 'center' } }, "Que forma \u00E9 esta? \uD83D\uDD3A"),
            React.createElement("div", { style: { display: 'flex', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 150, height: 150,
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, svgForma(it.svg, '#F97316'))),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement("button", { key: op.nome, disabled: !!fb, onClick: () => resp(op), style: {
                    background: fb && op.nome === it.nome ? '#F97316' : fb ? '#F1F5F9' : '#fff',
                    border: `3px solid ${fb && op.nome === it.nome ? '#F97316' : '#E2E8F0'}`,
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

export default JogoFormas_Young;
