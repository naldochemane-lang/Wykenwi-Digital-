import React, { useState, useRef } from 'react';
import { shuffle, FAIXAS, Som, JogoPorNiveis, useTemporizador } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

// Níveis: 4 pares · 6 pares · 8 pares. Só se termina ao encontrar todos os pares,
// por isso passa sempre; as estrelas dependem do número de tentativas.
const PARES_POR_NIVEL = [4, 6, 8];

const montarCartas = (nPares) => {
    const base = shuffle([...D_OLDER.memoria]).slice(0, nPares);
    return shuffle([...base, ...base]).map((c, i) => ({ ...c, uid: i, virado: false, encontrado: false }));
};

function SerieMemoria({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const total = PARES_POR_NIVEL[nivel - 1];
    const agendar = useTemporizador();
    const [cartas, setCartas] = useState(() => montarCartas(total));
    const [sel, setSel] = useState([]);
    const [bloq, setBloq] = useState(false);
    const [found, setFound] = useState(0);
    const [tent, setTent] = useState(0);
    const foundRef = useRef(0);
    const tentRef = useRef(0);
    const virar = (uid) => {
        const carta = cartas.find(c => c.uid === uid);
        if (bloq || carta.virado || carta.encontrado) return;
        Som.virar();
        const nsel = [...sel, uid];
        setCartas(cs => cs.map(c => c.uid === uid ? { ...c, virado: true } : c));
        setSel(nsel);
        if (nsel.length < 2) return;
        setBloq(true);
        tentRef.current += 1;
        setTent(tentRef.current);
        const [a, b] = nsel.map(u => cartas.find(c => c.uid === u));
        if (a.id === b.id) {
            agendar(() => {
                Som.par();
                setCartas(cs => cs.map(c => nsel.includes(c.uid) ? { ...c, encontrado: true } : c));
                setSel([]);
                setBloq(false);
                foundRef.current += 1;
                setFound(foundRef.current);
                onXp && onXp(10);
                if (foundRef.current === total) {
                    agendar(() => {
                        const t = tentRef.current;
                        const estrelas = t <= total + 3 ? 3 : t <= total + 6 ? 2 : 1;
                        onTerminar({ passou: true, estrelas, pontos: estrelas, total: 3, xp: total * 10,
                            detalhe: `${total} pares em ${t} tentativas` });
                    }, 600);
                }
            }, 500);
        }
        else {
            agendar(() => {
                Som.erro();
                setCartas(cs => cs.map(c => nsel.includes(c.uid) ? { ...c, virado: false } : c));
                setSel([]);
                setBloq(false);
            }, 900);
        }
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: F.light, overflow: 'hidden' }}>
            <GameHeader titulo={`Memória · Nível ${nivel}`} emoji="🧠" cor={F.cor} sombra={F.sombra}
                idx={found} total={total} combo={0} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem', color: F.sombra, textAlign: 'center', marginBottom: 10 }}>
                    Encontra os {total} pares! Tentativas: {tent}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 7 }}>
                    {cartas.map(c => (
                        <button key={c.uid} onClick={() => virar(c.uid)} style={{
                            aspectRatio: '1', borderRadius: 14, border: 'none', cursor: 'pointer',
                            background: c.encontrado ? '#FFF7ED' : c.virado ? '#fff' : `linear-gradient(135deg,${F.cor},${F.sombra})`,
                            boxShadow: c.encontrado ? '0 3px 0 #FED7AA' : c.virado ? '0 4px 0 #E2E8F0' : `0 4px 0 ${F.sombra}`,
                            fontSize: c.virado || c.encontrado ? '1.8rem' : '1.4rem',
                            transition: 'all .3s cubic-bezier(.34,1.56,.64,1)',
                            transform: c.virado || c.encontrado ? 'scale(1.06)' : 'scale(1)',
                        }}>{c.virado || c.encontrado ? c.emoji : '❓'}</button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function JogoMemoria_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieMemoria nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoMemoria_Older;
