import React from 'react';
const { useState, useEffect, useCallback, useRef, useMemo } = React;
import { shuffle, FAIXAS, falar, Resultado, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoVogais_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.vogais]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => { var _a; return falar((_a = pool[idx]) === null || _a === void 0 ? void 0 : _a.letra, .65); }, 200); }, [idx]);
    const it = pool[idx];
    // Baralha uma vez por pergunta (antes baralhava a cada render e os botões mudavam de sítio ao responder)
    const opts = useMemo(() => shuffle(['A', 'E', 'I', 'O', 'U']), [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === it.letra;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.dica}!` : `❌ Era a vogal ${it.letra}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#EDE9FE', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Vogais", emoji: "\uD83D\uDD35", cor: "#8B5CF6", sombra: "#5B21B6", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontSize: '8rem', lineHeight: 1, marginBottom: 8,
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, it.emoji),
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.05rem', color: '#5B21B6' } }, it.dica)),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Qual \u00E9 a vogal? \uD83D\uDC47"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 } }, opts.map(op => (React.createElement("button", { key: op, disabled: !!fb, onClick: () => resp(op), style: {
                    padding: '18px 4px', borderRadius: 16, border: 'none', cursor: fb ? 'default' : 'pointer',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.9rem',
                    background: fb && op === it.letra ? '#8B5CF6' : fb && op !== it.letra ? '#F3F4F6' : 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
                    color: fb && op === it.letra ? '#fff' : fb && op !== it.letra ? '#CBD5E1' : '#fff',
                    boxShadow: fb ? 'none' : '0 5px 0 #5B21B6',
                    transition: 'all .2s',
                    animation: fb && op === it.letra ? 'correctPop .35s ease' : 'none',
                } }, op)))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoVogais_Young;
