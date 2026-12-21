import React from 'react';
import { JogoPorNiveis, PERGUNTAS_POR_NIVEL } from '../shared.js';
import { SerieMcq, R, pick, perto } from '../Mcq.jsx';

// Nível 1: contas pequenas · Nível 2: números maiores · Nível 3: números ainda maiores e tabuada até ×11
export const gerarCorrida = (nivel) => {
    const l = nivel - 1, vistas = new Set(), out = [];
    let guarda = 0;
    while (out.length < PERGUNTAS_POR_NIVEL && guarda++ < 200) {
        let q, ans;
        if (Math.random() < .5) { const a = R(5, 15 + l * 30), b = R(3, 12 + l * 20); q = `${a} + ${b}`; ans = a + b; }
        else { const a = pick([2, 3, 4, 5, 10]), b = R(2, 9 + l); q = `${a} × ${b}`; ans = a * b; }
        if (vistas.has(q)) continue;
        vistas.add(q);
        out.push({ q: `${q} = ?`, opcs: perto(ans, pick([1, 2, 10])).map(x => ({ label: String(x), valor: x })), ans,
            good: '🚗 Vrum! Avançaste!', erro: `❌ Era ${ans}`, say: null });
    }
    return out;
};

const pista = (pontos) => (
    <div style={{ position: 'relative', width: '100%', height: 46, borderBottom: '4px dashed #94A3B8', fontSize: '2rem' }}>
        <span style={{ position: 'absolute', bottom: 0, left: `${pontos * 17}%`, transition: 'left .6s' }}>🚗</span>
        <i style={{ position: 'absolute', right: 0, bottom: 0, fontStyle: 'normal' }}>🏁</i>
    </div>
);

export function JogoCorrida_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMcq nivel={nivel} faixa={faixa} titulo="Corrida de contas" emoji="🏎️" cor="#F97316" sombra="#C2410C"
                    gerar={gerarCorrida} xpAcerto={12} topo={pista} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoCorrida_Older;
