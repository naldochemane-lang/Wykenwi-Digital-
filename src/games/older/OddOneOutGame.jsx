import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, Resultado, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

export function JogoDiferente_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.diferente]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [shuf, setShuf] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => { var _a; setShuf(shuffle(((_a = pool[idx]) === null || _a === void 0 ? void 0 : _a.grupo) || [])); setFb(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pool[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.certo;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${ex.certo} é o intruso! ${ex.dica}` : `❌ Era: ${ex.certo}` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FEF2F2', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "O Intruso", emoji: "\uD83D\uDD0D", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 12px 24px', display: 'flex', flexDirection: 'column', gap: 12 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.92rem',
                    color: '#991B1B', textAlign: 'center' } }, "Toca no que n\u00E3o pertence ao grupo!"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, shuf.map((item, i) => (React.createElement("button", { key: i, disabled: !!fb, onClick: () => resp(item), style: {
                    background: fb && item === ex.certo ? '#FFF7ED' : fb ? '#FFF1F2' : '#fff',
                    border: `3px solid ${fb && item === ex.certo ? '#F97316' : fb ? '#FECACA' : '#E2E8F0'}`,
                    borderRadius: 20, padding: '20px 10px', cursor: fb ? 'default' : 'pointer',
                    boxShadow: fb ? 'none' : '0 6px 0 #E2E8F0', transition: 'all .25s',
                    fontSize: '3rem', textAlign: 'center',
                    transform: fb && item === ex.certo ? 'scale(1.08)' : 'scale(1)',
                    animation: fb && item === ex.certo ? 'correctPop .4s ease' : 'none',
                } },
                item,
                fb && item === ex.certo && (React.createElement("div", { style: { fontSize: '.65rem', fontFamily: 'Nunito,sans-serif',
                        fontWeight: 900, color: '#F97316', marginTop: 4 } }, "\u2713 Intruso!")))))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoDiferente_Older;
