import React, { useState, useEffect } from 'react';
import { shuffle, falar, Som, FbBox, useSerie } from './shared.js';
import GameHeader from '../components/Header.jsx';

/* Ferramentas comuns aos jogos de escolha múltipla (protótipo "Jogos novos") */
export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[R(0, a.length - 1)];
export const amostra = (lista, n) => shuffle([...lista]).slice(0, n);
// números por extenso (para a voz dizer "dois" e não "2")
export const EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
// 3 opções numéricas: a certa e duas à volta dela (passo st)
export const perto = (n, st) => {
    const c = shuffle([n + st, n - st, n + 2 * st, n - 2 * st].filter(x => x >= 0 && x !== n));
    return shuffle([n, c[0], c[1]]);
};
const CORES_OPCAO = ['#F97316', '#6366F1', '#0EA5E9'];

/* Cartão da pergunta + opções.
   q = { big, bigNode, sombra, q (texto ou lista de linhas), say, opcs:[{label, valor}], ans, em, long, cols } */
export function CartaPergunta({ q, certa, erradas = [], bloqueado, onEscolher, revelado }) {
    const linhas = Array.isArray(q.q) ? q.q : [q.q];
    return (
        <>
            <div style={{ background: '#fff', borderRadius: 26, padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                boxShadow: '0 5px 0 rgba(0,0,0,.12)', minHeight: 200, justifyContent: 'center', textAlign: 'center' }}>
                {q.bigNode || (q.big && (
                    <div style={{ fontSize: '4.2rem', lineHeight: 1, transition: 'filter .4s',
                        filter: q.sombra && !revelado ? 'brightness(0) opacity(.88)' : 'none' }}>{q.big}</div>
                ))}
                <div style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.3rem', lineHeight: 1.3, color: '#1C1917' }}>
                    {linhas.map((l, i) => <div key={i}>{l}</div>)}
                </div>
                {q.say && (
                    <button onClick={() => falar(q.say, .8)} aria-label="Ouvir outra vez" style={{ border: 'none', borderRadius: '50%', width: 52, height: 52, fontSize: '1.6rem',
                        background: '#6366F1', color: '#fff', boxShadow: '0 4px 0 rgba(0,0,0,.25)', cursor: 'pointer' }}>🔊</button>
                )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: q.long ? '1fr' : `repeat(${q.cols || 3},1fr)`, gap: 10 }}>
                {q.opcs.map((o, i) => {
                    const eCerta = certa !== null && certa !== undefined && o.valor === certa;
                    const errou = erradas.includes(o.valor);
                    return (
                        <button key={String(o.valor) + i} disabled={bloqueado} onClick={() => onEscolher(o)} style={{
                            border: 'none', borderRadius: 20, padding: q.em ? '8px' : '14px 6px', cursor: bloqueado ? 'default' : 'pointer',
                            background: eCerta ? '#16A34A' : errou ? '#EF4444' : CORES_OPCAO[i % 3],
                            color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 800,
                            fontSize: q.em ? '3rem' : q.long ? '1.15rem' : '1.5rem', lineHeight: 1.2,
                            boxShadow: '0 5px 0 rgba(0,0,0,.2)', opacity: bloqueado && !eCerta && !errou ? .55 : 1,
                            animation: errou ? 'shake .35s ease' : eCerta ? 'correctPop .35s ease' : 'none', transition: 'opacity .2s',
                        }}>{o.label}</button>
                    );
                })}
            </div>
        </>
    );
}

/* Série de 5 perguntas de escolha múltipla (um nível). 3 certas em 5 passa. */
export function SerieMcq({ nivel, faixa, titulo, emoji, cor, sombra, gerar, xpAcerto = 10, bonusCombo = 4, tempoCerto, tempoErrado, topo, onXp, onTerminar, onFim }) {
    const [pool] = useState(() => gerar(nivel));
    const [escolha, setEscolha] = useState(null);
    const { idx, fb, combo, pontos, responder } = useSerie({ xpAcerto, bonusCombo, tempoCerto, tempoErrado, onXp, onTerminar });
    const q = pool[idx];
    useEffect(() => {
        setEscolha(null);
        if (!q.say) return undefined;
        const t = setTimeout(() => falar(q.say, .8), 250);
        return () => clearTimeout(t);
    }, [idx]);
    const resp = (o) => {
        if (fb) return;
        setEscolha(o.valor);
        const ok = o.valor === q.ans;
        if (ok) Som.acerto(); else Som.erro();
        responder(ok, q.good || '🌟 Muito bem!', q.erro || '❌ Não era essa');
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg,#FFF7ED,#EEF2FF)', overflow: 'hidden' }}>
            <GameHeader titulo={`${titulo} · Nível ${nivel}`} emoji={emoji} cor={cor} sombra={sombra}
                idx={idx} total={pool.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {topo && topo(pontos, idx)}
                <CartaPergunta q={q} certa={fb ? q.ans : null} erradas={fb && fb.tipo === 'errado' && escolha !== null ? [escolha] : []}
                    bloqueado={!!fb} onEscolher={resp} revelado={!!fb} />
                <FbBox fb={fb} />
            </div>
        </div>
    );
}
