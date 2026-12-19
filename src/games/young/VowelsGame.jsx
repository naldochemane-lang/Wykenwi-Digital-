import React, { useState, useEffect, useMemo } from 'react';
import { shuffle, FAIXAS, falar, FbBox, JogoPorNiveis, useSerie } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_YOUNG } from '../../data/gamesYoung.js';

const VOGAIS = ['A', 'E', 'I', 'O', 'U'];

// Cada nível pergunta as 5 vogais (uma palavra sorteada para cada).
// Nível 1: 3 opções e a dica escrita · Nível 2: 5 opções e a dica escrita · Nível 3: 5 opções, só se ouve a palavra.
const montarPool = () => shuffle(VOGAIS).map(letra => {
    const lista = D_YOUNG.vogaisPalavras[letra];
    const p = lista[Math.floor(Math.random() * lista.length)];
    return { letra, emoji: p.emoji, palavra: p.palavra, dica: `${letra} de ${p.palavra}` };
});

function SerieVogais({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pool] = useState(montarPool);
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 10, bonusCombo: 4, tempoCerto: 1300, tempoErrado: 2200, onXp, onTerminar });
    const it = pool[idx];
    // as opções só mudam quando muda a pergunta (antes baralhavam a cada toque)
    const opts = useMemo(() => nivel === 1
        ? shuffle([it.letra, ...shuffle(VOGAIS.filter(v => v !== it.letra)).slice(0, 2)])
        : shuffle(VOGAIS), [idx]);
    useEffect(() => {
        const t = setTimeout(() => falar(nivel === 3 ? it.palavra : it.dica, .65), 200);
        return () => clearTimeout(t);
    }, [idx]);
    const resp = (op) => {
        if (fb) return;
        responder(op === it.letra, `🌟 ${it.dica}!`, `❌ Era a vogal ${it.letra}!`);
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#EDE9FE', overflow: 'hidden' }}>
            <GameHeader titulo={`Vogais · Nível ${nivel}`} emoji="🔵" cor="#8B5CF6" sombra="#5B21B6"
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '8rem', lineHeight: 1, marginBottom: 8, animation: 'mascotBreathe 3s ease-in-out infinite' }}>{it.emoji}</div>
                    {nivel < 3
                        ? <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.05rem', color: '#5B21B6' }}>{it.dica}</p>
                        : <button onClick={() => falar(it.palavra, .65)} style={{ background: '#DDD6FE', border: 'none', borderRadius: 14, padding: '8px 18px', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.95rem', color: '#5B21B6', cursor: 'pointer' }}>🔊 Ouvir a palavra</button>}
                </div>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem', color: '#6B7280', textAlign: 'center' }}>
                    {nivel < 3 ? 'Qual é a vogal? 👇' : 'Com que vogal começa? 👇'}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${opts.length},1fr)`, gap: 8 }}>
                    {opts.map(op => (
                        <button key={op} disabled={!!fb} onClick={() => resp(op)} style={{
                            padding: nivel === 1 ? '24px 4px' : '18px 4px', borderRadius: 16, border: 'none', cursor: fb ? 'default' : 'pointer',
                            fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: nivel === 1 ? '2.4rem' : '1.9rem',
                            background: fb && op === it.letra ? '#8B5CF6' : fb ? '#F3F4F6' : 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
                            color: fb && op === it.letra ? '#fff' : fb ? '#CBD5E1' : '#fff',
                            boxShadow: fb ? 'none' : '0 5px 0 #5B21B6', transition: 'all .2s',
                            animation: fb && op === it.letra ? 'correctPop .35s ease' : 'none',
                        }}>{op}</button>
                    ))}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoVogais_Young({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieVogais nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoVogais_Young;
