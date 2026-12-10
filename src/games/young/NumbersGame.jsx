import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { gerarPoolJacare, FAIXAS, Som, Mascote, falar, JacareIntro, Resultado, GrupoEmoji } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

export function JogoNumeros_Young({ onFim, onXp, faixa }) {
    const TOTAL = 10;
    const [intro, setIntro] = useState(true);
    const [pool, setPool] = useState(() => gerarPoolJacare(TOTAL));
    const [rodada, setRodada] = useState(0);
    const [resposta, setResposta] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    const reiniciar = () => {
        setPool(gerarPoolJacare(TOTAL)); // novo pool → pares diferentes
        setPts(0);
        setCombo(0);
        setRodada(0);
        setDone(false);
        setResposta(null);
        setIntro(false);
    };
    const avancar = () => {
        const pr = rodada + 1;
        if (pr >= TOTAL)
            setDone(true);
        else {
            setRodada(pr);
            setResposta(null);
        }
    };
    const responder = (lado) => {
        if (resposta !== null)
            return;
        setResposta(lado);
        const desafio = pool[rodada];
        const qtd = lado === 'esq' ? desafio.esq : desafio.dir;
        const ok = qtd === desafio.maior;
        if (ok) {
            Som.acerto();
            if (navigator.vibrate)
                navigator.vibrate(50);
            confetti({ particleCount: 65, spread: 55, origin: { y: .72 } });
            Mascote.acerto();
            falar(`${desafio.maior} ${desafio.tema.nome}!`, .8);
            const nc = combo + 1;
            setCombo(nc);
            setPts(p => p + 1);
            onXp(12);
            if (nc >= 3) {
                Som.combo(nc);
                Mascote.combo(nc);
            }
        }
        else {
            Som.erro();
            if (navigator.vibrate)
                navigator.vibrate([80, 40, 80]);
            Mascote.erro();
            setCombo(0);
        }
        setTimeout(avancar, ok ? 1400 : 1700);
    };
    if (intro)
        return React.createElement(JacareIntro, { onIniciar: () => setIntro(false) });
    if (done)
        return (React.createElement(Resultado, { pontos: pts, total: TOTAL, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: reiniciar, onMenu: onFim }));
    const { tema, esq, dir, maior } = pool[rodada];
    const maiorEsq = esq === maior;
    const acertou = resposta && ((resposta === 'esq' && esq === maior) || (resposta === 'dir' && dir === maior));
    const estiloLado = (lado, qtd) => {
        if (!resposta)
            return { bg: '#FFFDE7', borda: '#FDE68A', sombra: '0 6px 0 #F59E0B44' };
        if (qtd === maior)
            return { bg: '#DCFCE7', borda: '#16A34A', sombra: '0 6px 0 #15803D55' };
        return { bg: '#FEE2E2', borda: '#DC2626', sombra: 'none' };
    };
    const eE = estiloLado('esq', esq);
    const eD = estiloLado('dir', dir);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Jacar\u00E9 Guloso", emoji: "\uD83D\uDC0A", cor: "#F59E0B", sombra: "#B45309", idx: rodada, total: TOTAL, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', padding: '10px 12px 12px', gap: 8, overflow: 'hidden' } },
            React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                    color: '#92400E', textAlign: 'center', margin: 0, lineHeight: 1.3 } },
                "Toca no grupo com ",
                React.createElement("span", { style: { color: '#D97706' } },
                    "mais ",
                    tema.nome,
                    "!"),
                " \uD83D\uDC0A"),
            React.createElement("div", { style: { flex: 1, display: 'flex', alignItems: 'stretch', gap: 8, minHeight: 0 } },
                React.createElement("button", { onClick: () => responder('esq'), disabled: !!resposta, style: {
                        flex: 1, borderRadius: 22, border: `3px solid ${eE.borda}`,
                        background: eE.bg, cursor: resposta ? 'default' : 'pointer',
                        boxShadow: eE.sombra,
                        transform: resposta === 'esq' && esq !== maior ? 'translateY(4px)' : 'none',
                        transition: 'all .18s',
                        animation: resposta && esq === maior ? 'correctPop .4s ease' : resposta === 'esq' && esq !== maior ? 'shake .35s ease' : 'none',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '10px 6px',
                    } },
                    React.createElement(GrupoEmoji, { count: esq, emoji: tema.emoji, pulse: !resposta, shake: resposta === 'esq' && esq !== maior }),
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem',
                            color: resposta && esq === maior ? '#15803D' : resposta && resposta === 'esq' ? '#DC2626' : '#B45309',
                            marginTop: 4 } }, esq)),
                React.createElement("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', gap: 4, flexShrink: 0, width: 44 } },
                    React.createElement("div", { style: {
                            fontSize: '2.2rem',
                            transform: resposta ? (maiorEsq ? 'rotate(-12deg)' : 'scaleX(-1) rotate(-12deg)') : 'none',
                            transition: 'transform .3s cubic-bezier(.34,1.56,.64,1)',
                            filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.25))',
                        } }, "\uD83D\uDC0A"),
                    React.createElement("div", { style: { fontFamily: "'Nunito',sans-serif", fontWeight: 900,
                            fontSize: '.6rem', color: '#B45309', textAlign: 'center', lineHeight: 1.2 } }, resposta ? (maiorEsq ? '←' : '→') : 'VS')),
                React.createElement("button", { onClick: () => responder('dir'), disabled: !!resposta, style: {
                        flex: 1, borderRadius: 22, border: `3px solid ${eD.borda}`,
                        background: eD.bg, cursor: resposta ? 'default' : 'pointer',
                        boxShadow: eD.sombra,
                        transform: resposta === 'dir' && dir !== maior ? 'translateY(4px)' : 'none',
                        transition: 'all .18s',
                        animation: resposta && dir === maior ? 'correctPop .4s ease' : resposta === 'dir' && dir !== maior ? 'shake .35s ease' : 'none',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '10px 6px',
                    } },
                    React.createElement(GrupoEmoji, { count: dir, emoji: tema.emoji, pulse: !resposta, shake: resposta === 'dir' && dir !== maior }),
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem',
                            color: resposta && dir === maior ? '#15803D' : resposta && resposta === 'dir' ? '#DC2626' : '#B45309',
                            marginTop: 4 } }, dir))),
            resposta && (React.createElement("div", { style: {
                    background: acertou ? '#FFF7ED' : '#FEF2F2',
                    border: `2px solid ${acertou ? '#FED7AA' : '#FECACA'}`,
                    borderRadius: 14, padding: '9px 14px', textAlign: 'center',
                    fontFamily: "'Nunito',sans-serif", fontWeight: 800, fontSize: '.88rem',
                    color: acertou ? '#065F46' : '#991B1B',
                    animation: 'popIn .3s ease',
                } }, acertou
                ? `🌟 Correcto! ${maior} ${tema.nome} é mais!`
                : `❌ O jacaré queria os ${maior} ${tema.nome}!`)))));
}

export default JogoNumeros_Young;
