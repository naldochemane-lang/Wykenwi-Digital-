import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, Som, Resultado } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoMemoria_Young({ onFim, onXp, faixa }) {
    const pares = shuffle([...D_YOUNG.memoria, ...D_YOUNG.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })));
    const [cartas, setCartas] = useState(pares);
    const [sel, setSel] = useState([]);
    const [bloq, setBloq] = useState(false);
    const [found, setFound] = useState(0);
    const [tent, setTent] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    const total = D_YOUNG.memoria.length;
    const virar = (uid) => {
        if (bloq || cartas.find(c => c.uid === uid).virado || cartas.find(c => c.uid === uid).encontrado)
            return;
        Som.virar();
        const nsel = [...sel, uid];
        setCartas(cs => cs.map(c => c.uid === uid ? Object.assign(Object.assign({}, c), { virado: true }) : c));
        setSel(nsel);
        if (nsel.length === 2) {
            setBloq(true);
            setTent(t => t + 1);
            const [a, b] = nsel.map(uid => cartas.find(c => c.uid === uid));
            if (a.id === b.id) {
                setTimeout(() => {
                    Som.par();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { encontrado: true }) : c));
                    setSel([]);
                    setBloq(false);
                    const nf = found + 1;
                    setFound(nf);
                    onXp(8);
                    if (nf === total)
                        setDone(true);
                }, 500);
            }
            else {
                setTimeout(() => {
                    Som.erro();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { virado: false }) : c));
                    setSel([]);
                    setBloq(false);
                }, 900);
            }
        }
    };
    const stars = tent <= total + 2 ? 3 : tent <= total + 5 ? 2 : 1;
    if (done)
        return React.createElement(Resultado, { pontos: stars, total: 3, xpGanho: found * 8, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setCartas(shuffle([...D_YOUNG.memoria, ...D_YOUNG.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })))); setSel([]); setBloq(false); setFound(0); setTent(0); setDone(false); }, onMenu: onFim });
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: F.light, overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Mem\u00F3ria", emoji: "\uD83E\uDDE0", cor: F.cor, sombra: F.sombra, idx: found, total: total, combo: 0, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 12px' } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: F.sombra, textAlign: 'center', marginBottom: 12 } },
                "Encontra os pares! \uD83E\uDDE9 Tentativas: ",
                tent),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 } }, cartas.map(c => (React.createElement("button", { key: c.uid, onClick: () => virar(c.uid), style: { aspectRatio: '1', borderRadius: 16, border: 'none', cursor: 'pointer',
                    background: c.encontrado ? '#FFF7ED' : c.virado ? '#fff' : `linear-gradient(135deg,${F.cor},${F.sombra})`,
                    boxShadow: c.encontrado ? '0 3px 0 #FED7AA' : c.virado ? '0 4px 0 #E2E8F0' : `0 5px 0 ${F.sombra}`,
                    fontSize: c.virado || c.encontrado ? '2.2rem' : '1.8rem',
                    transition: 'all .3s cubic-bezier(.34,1.56,.64,1)',
                    transform: c.virado || c.encontrado ? 'scale(1.07)' : 'scale(1)' } }, c.virado || c.encontrado ? c.emoji : '❓')))))));
}

export default JogoMemoria_Young;
