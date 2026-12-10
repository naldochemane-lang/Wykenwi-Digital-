import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { shuffle, FAIXAS, Resultado, BotaoOp, FbBox } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

export function JogoCalendario_Older({ onFim, onXp, faixa }) {
    const modo = Math.random() > .5 ? 'dias' : 'meses';
    const lista = modo === 'dias' ? D_OLDER.dias : D_OLDER.meses;
    const pergs = shuffle(lista.map((d, i) => ({
        resp: d, pos: i + 1,
        perg: modo === 'dias' ? `Qual é o ${i + 1}º dia da semana?` : `Qual é o ${i + 1}º mês do ano?`,
        opcs: shuffle([d, ...shuffle(lista.filter(x => x !== d)).slice(0, 3)]),
    }))).slice(0, 5);
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pergs.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pergs[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.resp;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 Correcto! ${ex.resp}!` : `❌ Era ${ex.resp}` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pergs.length ? setDone(true) : setIdx(prev => prev + 1); }, 1600);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: modo === 'dias' ? 'Dias da Semana' : 'Meses do Ano', emoji: "\uD83D\uDCC5", cor: F.cor, sombra: F.sombra, idx: idx, total: pergs.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' } }, lista.slice(0, modo === 'dias' ? 7 : 12).map((d, i) => (React.createElement("div", { key: d, style: { textAlign: 'center', padding: '5px 4px', borderRadius: 10,
                    minWidth: modo === 'dias' ? 34 : 28,
                    background: i + 1 === ex.pos ? F.cor : '#F1F5F9',
                    border: `2px solid ${i + 1 === ex.pos ? F.sombra : '#E2E8F0'}`, transition: 'all .3s' } },
                React.createElement("div", { style: { fontSize: '.55rem', fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        color: i + 1 === ex.pos ? '#fff' : '#94A3B8' } }, d.slice(0, 3)),
                React.createElement("div", { style: { fontSize: '.7rem', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        color: i + 1 === ex.pos ? '#fff' : '#CBD5E1' } }, i + 1))))),
            React.createElement("div", { style: { background: '#FED7AA', borderRadius: 18, border: '2.5px solid #FDBA74',
                    padding: '20px 18px', textAlign: 'center', boxShadow: '0 5px 0 #FDBA7455' } },
                React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.25rem', color: '#1C1917', margin: 0 } }, ex.perg)),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, ex.opcs.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: !!fb && op === ex.resp, errado: !!fb && fb.tipo === 'errado' && op !== ex.resp, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '1rem', padding: '18px 8px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}

export default JogoCalendario_Older;
