import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { JacareSeletor, JacareJogo } from '../shared.js';
import { D_OLDER } from '../../data/gamesOlder.js';

export function JogoMat_Older({ onFim, onXp, faixa }) {
    const [nivelEscolhido, setNivelEscolhido] = useState(null);
    if (!nivelEscolhido)
        return (React.createElement(JacareSeletor, { faixa: faixa, onNivel: setNivelEscolhido, onFim: onFim }));
    return (React.createElement(JacareJogo, { nivel: nivelEscolhido, faixa: faixa, onFim: onFim, onXp: onXp, onVoltarNiveis: () => setNivelEscolhido(null) }));
}

export default JogoMat_Older;
