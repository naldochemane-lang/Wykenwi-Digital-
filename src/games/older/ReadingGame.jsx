import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, Resultado, BotaoOp, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

export function JogoLacuna_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.leitura.lacunas]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [escolha, setEscolha] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setEscolha(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pool[idx];
    const partes = ex.frase.split('___');
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.certa;
        setEscolha(op);
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? '🌟 Correcto! Muito bem!' : ` ❌ Era: "${ex.certa}"` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#EEF2FF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Completa a Frase", emoji: "\uD83D\uDCDD", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { background: '#E0E7FF', borderRadius: 18, border: '2.5px solid #C7D2FE',
                    padding: '22px 20px', textAlign: 'center', boxShadow: '0 6px 0 #C7D2FE55' } },
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem',
                        color: '#4338CA', marginBottom: 12 } }, "Escolhe a palavra que falta"),
                React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.4rem',
                        color: '#1C1917', lineHeight: 1.8 } },
                    partes[0],
                    React.createElement("span", { style: { display: 'inline-block', minWidth: 90,
                            borderBottom: `3px solid ${fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor}`,
                            margin: '0 6px', color: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor,
                            transition: 'color .3s,border-color .3s' } }, escolha || '___'),
                    partes[1])),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, ex.opcs.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: fb && op === ex.certa, errado: (fb === null || fb === void 0 ? void 0 : fb.tipo) === 'errado' && op === escolha && op !== ex.certa, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '1.1rem', padding: '20px 10px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoLacuna_Older;
