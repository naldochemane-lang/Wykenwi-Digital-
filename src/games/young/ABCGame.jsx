import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, falar, Resultado, BotaoOp, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoABC_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.abc]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [opts, setOpts] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => {
        const it = pool[idx];
        if (!it)
            return;
        const outros = D_YOUNG.abc.filter(x => x.letra !== it.letra).map(x => x.letra);
        setOpts(shuffle([it.letra, ...shuffle(outros).slice(0, 2)])); // 3 opções para young
        setFb(null);
        setTimeout(() => falar(it.palavra, .7), 250);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === it.letra;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.letra} de ${it.palavra}!` : `❌ Era a letra ${it.letra}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF3E8', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Aprende o ABC", emoji: "\uD83D\uDD24", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 24px', display: 'flex', flexDirection: 'column', gap: 14 } },
            React.createElement("div", { style: { textAlign: 'center', padding: '8px 0' } },
                React.createElement("div", { style: { fontSize: '6.5rem', lineHeight: 1, marginBottom: 8,
                        animation: 'mascotBreathe 3s ease-in-out infinite',
                        filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.15))' } }, it.emoji),
                React.createElement("button", { onClick: () => falar(it.palavra, .7), style: {
                        background: F.light, border: 'none', borderRadius: 14,
                        padding: '8px 20px', fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                        fontSize: '1rem', color: F.sombra, cursor: 'pointer',
                        boxShadow: `0 4px 0 ${F.cor}33`
                    } },
                    "\uD83D\uDD0A ",
                    it.palavra)),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Qual \u00E9 a letra desta palavra? \uD83D\uDC47"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: fb && op === it.letra, errado: (fb === null || fb === void 0 ? void 0 : fb.tipo) === 'errado' && op !== it.letra && false, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '2rem', padding: '18px 8px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoABC_Young;
