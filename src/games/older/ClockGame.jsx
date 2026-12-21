import React from 'react';
import { JogoPorNiveis, PERGUNTAS_POR_NIVEL } from '../shared.js';
import { SerieMcq, amostra, R, pick } from '../Mcq.jsx';

// Nível 1: horas certas · Nível 2: horas certas e meias · Nível 3: de 5 em 5 minutos
const MINUTOS = {
    1: [0],
    2: [0, 30],
    3: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
};

const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const volta = (h) => ((h - 1 + 12) % 12) + 1; // mantém a hora entre 1 e 12

// Relógio de ponteiros desenhado em SVG
function Relogio({ h, m }) {
    const ponta = (graus, comp) => {
        const a = (graus * Math.PI) / 180;
        return { x: 100 + comp * Math.sin(a), y: 100 - comp * Math.cos(a) };
    };
    const hp = ponta((h % 12) * 30 + m * 0.5, 48);
    const mp = ponta(m * 6, 72);
    return (
        <svg viewBox="0 0 200 200" width="190" height="190" role="img" aria-label="Relógio de ponteiros">
            <circle cx="100" cy="100" r="94" fill="#FFFBEB" stroke="#6366F1" strokeWidth="8" />
            {Array.from({ length: 60 }, (_, i) => {
                const grande = i % 5 === 0;
                const a = ponta(i * 6, grande ? 80 : 86);
                const b = ponta(i * 6, 90);
                return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={grande ? '#4338CA' : '#A5B4FC'} strokeWidth={grande ? 3 : 1.5} strokeLinecap="round" />;
            })}
            {Array.from({ length: 12 }, (_, i) => {
                const p = ponta((i + 1) * 30, 64);
                return <text key={i} x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fontFamily="Nunito,sans-serif" fill="#1C1917">{i + 1}</text>;
            })}
            <line x1="100" y1="100" x2={hp.x} y2={hp.y} stroke="#1C1917" strokeWidth="9" strokeLinecap="round" />
            <line x1="100" y1="100" x2={mp.x} y2={mp.y} stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="100" r="7" fill="#4338CA" />
        </svg>
    );
}

export const gerarRelogio = (nivel) => {
    const minutos = MINUTOS[nivel] || MINUTOS[1];
    const vistos = new Set();
    const horas = [];
    while (horas.length < PERGUNTAS_POR_NIVEL) {
        const h = R(1, 12);
        const m = pick(minutos);
        const chave = fmt(h, m);
        if (vistos.has(chave)) continue;
        vistos.add(chave);
        horas.push({ h, m });
    }
    return horas.map(({ h, m }) => {
        const certa = fmt(h, m);
        // respostas erradas: mesma hora com outros minutos, ou outras horas com os mesmos minutos
        const erradas = new Set();
        minutos.filter(x => x !== m).forEach(x => erradas.add(fmt(h, x)));
        [1, -1, 2, -2].forEach(d => erradas.add(fmt(volta(h + d), m)));
        // troca clássica dos ponteiros (nível 3)
        if (nivel === 3 && m !== 0 && m / 5 !== h) erradas.add(fmt(m / 5, (h * 5) % 60));
        erradas.delete(certa);
        const opcoes = amostra([certa, ...amostra([...erradas], 2)], 3);
        return {
            bigNode: <Relogio h={h} m={m} />,
            q: ['Que horas são?'], say: 'Que horas são?', cols: 3,
            opcs: opcoes.map(x => ({ label: x, valor: x })), ans: certa,
            good: `🕒 São ${certa}!`, erro: `❌ Eram ${certa}`,
        };
    });
};

export function JogoRelogio_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Relógio" emoji="🕒" cor="#8B5CF6" sombra="#5B21B6"
                    gerar={gerarRelogio} xpAcerto={12} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoRelogio_Older;
