import React from 'react';
import { shuffle, JogoPorNiveis } from '../shared.js';
import { SerieMcq, amostra } from '../Mcq.jsx';
import { ANIMAIS } from '../../data/gamesNovos.js';

// Nível 1: animais da quinta · Nível 2: animais da savana · Nível 3: todos, com 4 opções
const gerar = (nivel) => {
    const todos = [...ANIMAIS[1], ...ANIMAIS[2]];
    const grupo = nivel === 3 ? amostra(todos, 5) : shuffle([...ANIMAIS[nivel]]);
    return grupo.map(a => {
        const fonte = nivel === 3 ? todos : ANIMAIS[nivel];
        const opcs = shuffle([a, ...amostra(fonte.filter(x => x[0] !== a[0]), nivel === 3 ? 3 : 2)]);
        return {
            big: '🔊', em: true, cols: nivel === 3 ? 2 : 3,
            q: `Quem faz “${a[1]}”?`, say: `Quem faz ${a[1]}?`,
            opcs: opcs.map(x => ({ label: x[0], valor: x[0] })), ans: a[0],
            good: `🎉 É ${a[3]} ${a[2]}!`, erro: `❌ Era ${a[3]} ${a[2]}! ${a[0]}`,
        };
    });
};

export function JogoAnimais_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Sons dos animais" emoji="🦁" cor="#F59E0B" sombra="#B45309"
                    gerar={gerar} xpAcerto={10} bonusCombo={4} tempoCerto={1300} tempoErrado={2200}
                    onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoAnimais_Young;
