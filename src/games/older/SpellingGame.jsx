import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, falar, Resultado, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

export function JogoSoletrar_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.soletrar]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [resp, setResp] = useState([]);
    const [dis, setDis] = useState([]);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [letras, setLetras] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => {
        const it = pool[idx];
        if (!it)
            return;
        setLetras(shuffle(it.t.split('')));
        setResp([]);
        setDis([]);
        setFb(null);
        setTimeout(() => falar(it.t, .75), 300);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 15 + combo * 6, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const tap = (l, i) => {
        if (dis.includes(i) || fb)
            return;
        const nr = [...resp, l], nd = [...dis, i];
        setResp(nr);
        setDis(nd);
        if (nr.length === it.t.length) {
            const ok = nr.join('') === it.t;
            setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 Perfeito! "${it.t}"!` : `❌ Era "${it.t}"` });
            if (ok) {
                setPts(p => p + 1);
                setCombo(c => c + 1);
                onXp(15);
            }
            else
                setCombo(0);
            setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1800);
        }
    };
    const apagar = () => { if (!resp.length || fb)
        return; setResp(r => r.slice(0, -1)); setDis(d => d.slice(0, -1)); };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#F0F9FF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Soletrar", emoji: "\uD83D\uDD21", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 14px 24px', display: 'flex', flexDirection: 'column', gap: 12 } },
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontSize: '4rem', marginBottom: 6 } }, it.emoji),
                React.createElement("button", { onClick: () => falar(it.t, .7), style: {
                        background: '#E0F2FE', border: 'none', borderRadius: 12, padding: '6px 16px',
                        fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem',
                        color: '#0369A1', cursor: 'pointer'
                    } }, "\uD83D\uDD0A Ouvir palavra")),
            React.createElement("div", { style: { minHeight: 54, background: '#F0F9FF', borderRadius: 14,
                    border: '2.5px solid #BAE6FD', padding: '10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: 4, flexWrap: 'wrap', boxShadow: '0 4px 0 #BAE6FD' } }, resp.length === 0
                ? React.createElement("span", { style: { color: '#94A3B8', fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem' } }, "Toca nas letras abaixo\u2026")
                : resp.map((l, i) => (React.createElement("span", { key: i, style: { width: 38, height: 42, display: 'inline-flex', alignItems: 'center',
                        justifyContent: 'center', borderRadius: 10,
                        background: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : '#0EA5E9',
                        color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem',
                        boxShadow: fb ? 'none' : '0 3px 0 #0174A8', transition: 'background .3s' } }, l.toUpperCase())))),
            React.createElement("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center' } }, letras.map((l, i) => (React.createElement("button", { key: i, disabled: dis.includes(i) || !!fb, onClick: () => tap(l, i), style: { width: 44, height: 44, borderRadius: 12,
                    background: dis.includes(i) ? '#F1F5F9' : '#fff',
                    border: `2.5px solid ${dis.includes(i) ? '#E2E8F0' : '#0EA5E9'}`,
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.15rem',
                    color: dis.includes(i) ? '#CBD5E1' : '#0EA5E9', cursor: dis.includes(i) ? 'not-allowed' : 'pointer',
                    boxShadow: dis.includes(i) ? 'none' : '0 4px 0 #BAE6FD' } }, l.toUpperCase())))),
            resp.length > 0 && !fb && (React.createElement("button", { onClick: apagar, style: { alignSelf: 'center', background: 'none',
                    border: '2px solid #FECACA', borderRadius: 10, padding: '6px 16px',
                    color: '#EF4444', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.8rem', cursor: 'pointer' } }, "\u232B Apagar")),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoSoletrar_Older;
