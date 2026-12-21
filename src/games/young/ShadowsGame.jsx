import React from 'react';
import { JogoPorNiveis } from '../shared.js';
import { SerieMcq, amostra } from '../Mcq.jsx';
import { SOMBRAS } from '../../data/gamesNovos.js';

// Nível 1: 3 opções · Nível 2: 4 opções · Nível 3: 6 opções
const gerar = (nivel) => {
    const nOpcs = nivel === 1 ? 3 : nivel === 2 ? 4 : 6;
    return amostra(SOMBRAS, 5).map(t => ({
        big: t, sombra: true, em: true, cols: nivel === 2 ? 2 : 3,
        q: 'De quem é esta sombra?', say: 'De quem é esta sombra?',
        opcs: amostra([t, ...amostra(SOMBRAS.filter(x => x !== t), nOpcs - 1)], nOpcs).map(x => ({ label: x, valor: x })), ans: t,
        good: '🎉 Descobriste a sombra!', erro: `❌ Era ${t}`,
    }));
};

export function JogoSombras_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Sombras" emoji="🦒" cor="#6366F1" sombra="#4338CA"
                    gerar={gerar} xpAcerto={10} bonusCombo={4} tempoCerto={1300} tempoErrado={2200}
                    onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoSombras_Young;
