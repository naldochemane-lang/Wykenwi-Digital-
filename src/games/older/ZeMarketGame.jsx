import React from 'react';
import { JogoPorNiveis, PERGUNTAS_POR_NIVEL } from '../shared.js';
import { SerieMcq, R, pick, amostra, perto } from '../Mcq.jsx';
import { PRECOS } from '../../data/gamesNovos.js';

// Nível 1: 1 artigo · Nível 2: 1 ou 2 artigos · Nível 3: 2 ou 3 artigos, trocos mais difíceis
const lista = (itens) => itens.length === 1
    ? `${itens[0][0]} por ${itens[0][1]} MT`
    : itens.slice(0, -1).map(i => `${i[0]} (${i[1]} MT)`).join(', ') + ` e ${itens[itens.length - 1][0]} (${itens[itens.length - 1][1]} MT)`;

export const gerarZe = (nivel) => {
    const vistas = new Set(), out = [];
    let guarda = 0;
    while (out.length < PERGUNTAS_POR_NIVEL && guarda++ < 100) {
        const n = nivel === 1 ? 1 : nivel === 2 ? pick([1, 2]) : pick([2, 3]);
        const itens = amostra(PRECOS, n);
        const chave = itens.map(i => i[0]).sort().join('|');
        if (vistas.has(chave)) continue;
        vistas.add(chave);
        const tot = itens.reduce((s, i) => s + i[1], 0);
        const pay = [20, 50, 100, 200].find(x => x > tot);
        const troco = pay - tot;
        const txt = lista(itens);
        out.push({
            big: '🧾',
            q: [`Compraste ${txt}.`, `Pagaste com ${pay} MT.`, 'Qual é o troco?'],
            say: `Compraste ${txt}. Pagaste com ${pay} meticais. Qual é o troco?`.replace(/MT/g, 'meticais'),
            opcs: perto(troco, nivel === 3 ? pick([5, 10]) : 5).map(x => ({ label: `${x} MT`, valor: x })), ans: troco,
            good: '💰 Troco certo!', erro: `❌ O troco é ${troco} MT`,
        });
    }
    return out;
};

export function JogoZe_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Mercado do Zé" emoji="🛒" cor="#0EA5E9" sombra="#0369A1"
                    gerar={gerarZe} xpAcerto={12} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoZe_Older;
