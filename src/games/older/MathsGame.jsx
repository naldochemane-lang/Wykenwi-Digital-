import React from 'react';
import { JogoPorNiveis, JacareJogo, NIVEIS_JACARE, PERGUNTAS_POR_NIVEL } from '../shared.js';

// O Jacaré já tinha 3 níveis (1–10, 10–100, 100–1000). Agora seguem a ordem,
// com 5 rodadas cada, e usam o mesmo ecrã de fim de nível dos outros jogos.
export function JogoMat_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ indice, terminar }) => (
                <JacareJogo nivel={NIVEIS_JACARE[indice]} faixa={faixa} onFim={onFim} onXp={onXp}
                    onVoltarNiveis={onFim} totalRodadas={PERGUNTAS_POR_NIVEL} onTerminar={terminar} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoMat_Older;
