import React from 'react';
import { shuffle, JogoPorNiveis, PERGUNTAS_POR_NIVEL } from '../shared.js';
import { SerieMcq, amostra } from '../Mcq.jsx';
import { QUIZ } from '../../data/gamesNovos.js';

// Nível 1: o básico · Nível 2: capitais das províncias · Nível 3: geografia e história
export const gerarQuiz = (nivel) => amostra(QUIZ[nivel], PERGUNTAS_POR_NIVEL).map(([pergunta, certa, erradas]) => ({
    big: '🇲🇿', long: true, q: pergunta, say: pergunta,
    opcs: shuffle([certa, ...erradas]).map(x => ({ label: x, valor: x })), ans: certa,
    good: `🌟 ${certa}! Muito bem!`, erro: `❌ A resposta é: ${certa}`,
}));

export function JogoQuiz_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Quiz de Moçambique" emoji="🇲🇿" cor="#15803D" sombra="#14532D"
                    gerar={gerarQuiz} xpAcerto={12} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoQuiz_Older;
