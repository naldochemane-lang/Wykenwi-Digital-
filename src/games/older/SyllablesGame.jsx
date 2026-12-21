import React from 'react';
import { JogoPorNiveis, PERGUNTAS_POR_NIVEL } from '../shared.js';
import { SerieMcq, amostra } from '../Mcq.jsx';
import { SILABAS } from '../../data/gamesNovos.js';

// Nível 1: 1–2 sílabas · Nível 2: 2–3 sílabas · Nível 3: 3–4 sílabas
const gerar = (nivel) => amostra(SILABAS[nivel], PERGUNTAS_POR_NIVEL).map(w => {
    const partes = w.s.split('-').join(' · ');
    const palavra = w.n === 1 ? 'sílaba' : 'sílabas';
    return {
        big: w.emoji, q: [w.p, 'Quantas sílabas tem?'], say: w.p, cols: 4,
        opcs: [1, 2, 3, 4].map(x => ({ label: String(x), valor: x })), ans: w.n,
        good: `👏 ${partes} → ${w.n} ${palavra}!`, erro: `❌ ${partes}: ${w.n} ${palavra}`,
    };
});

export function JogoSilabas_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Sílabas" emoji="👏" cor="#6366F1" sombra="#4338CA"
                    gerar={gerar} xpAcerto={12} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoSilabas_Older;
