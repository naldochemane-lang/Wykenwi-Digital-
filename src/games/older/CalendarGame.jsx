import React, { useState } from 'react';
import { shuffle, FAIXAS, BotaoOp, FbBox, JogoPorNiveis, useSerie, PERGUNTAS_POR_NIVEL } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { D_OLDER } from '../../data/gamesOlder.js';

// Nível 1: dias da semana · Nível 2: meses do ano · Nível 3: antes/depois e datas de Moçambique
function montarPerguntas(nivel) {
    if (nivel === 3)
        return shuffle(D_OLDER.calendarioNivel3.map(q => ({ ...q, opcs: shuffle(q.opcs) }))).slice(0, PERGUNTAS_POR_NIVEL);
    const dias = nivel === 1;
    const lista = dias ? D_OLDER.dias : D_OLDER.meses;
    return shuffle(lista.map((d, i) => ({
        resp: d, pos: i + 1, lista, dias,
        perg: dias ? `Qual é o ${i + 1}º dia da semana?` : `Qual é o ${i + 1}º mês do ano?`,
        opcs: shuffle([d, ...shuffle(lista.filter(x => x !== d)).slice(0, 3)]),
    }))).slice(0, PERGUNTAS_POR_NIVEL);
}

const TITULOS = ['Dias da Semana', 'Meses do Ano', 'Calendário'];

function SerieCalendario({ nivel, faixa, onXp, onTerminar, onFim }) {
    const F = FAIXAS[faixa];
    const [pergs] = useState(() => montarPerguntas(nivel));
    const { idx, fb, combo, responder } = useSerie({ xpAcerto: 12, onXp, onTerminar });
    const ex = pergs[idx];
    const resp = (op) => {
        if (fb) return;
        responder(op === ex.resp, `🌟 Correcto! ${ex.resp}!`, `❌ Era ${ex.resp}`);
    };
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' }}>
            <GameHeader titulo={`${TITULOS[nivel - 1]} · Nível ${nivel}`} emoji="📅" cor={F.cor} sombra={F.sombra}
                idx={idx} total={pergs.length} combo={combo} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                {ex.lista && (
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {ex.lista.map((d, i) => (
                            <div key={d} style={{
                                textAlign: 'center', padding: '5px 4px', borderRadius: 10, minWidth: ex.dias ? 34 : 28,
                                background: i + 1 === ex.pos ? F.cor : '#F1F5F9',
                                border: `2px solid ${i + 1 === ex.pos ? F.sombra : '#E2E8F0'}`, transition: 'all .3s',
                            }}>
                                <div style={{ fontSize: '.55rem', fontFamily: 'Nunito,sans-serif', fontWeight: 900, color: i + 1 === ex.pos ? '#fff' : '#94A3B8' }}>{d.slice(0, 3)}</div>
                                <div style={{ fontSize: '.7rem', fontFamily: "'Baloo 2',cursive", fontWeight: 900, color: i + 1 === ex.pos ? '#fff' : '#CBD5E1' }}>{i + 1}</div>
                            </div>
                        ))}
                    </div>
                )}
                <div style={{ background: '#FED7AA', borderRadius: 18, border: '2.5px solid #FDBA74', padding: '20px 18px', textAlign: 'center', boxShadow: '0 5px 0 #FDBA7455' }}>
                    <p style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.25rem', color: '#1C1917', margin: 0 }}>{ex.perg}</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {ex.opcs.map(op => (
                        <BotaoOp key={op} texto={op} correto={!!fb && op === ex.resp}
                            errado={!!fb && fb.tipo === 'errado' && op !== ex.resp}
                            neutro={!fb} cor={F.cor} sombra={F.sombra} fontSize="1rem" padding="18px 8px"
                            disabled={!!fb} onClick={() => resp(op)} />
                    ))}
                </div>
                <FbBox fb={fb} />
            </div>
        </div>
    );
}

export function JogoCalendario_Older({ onFim, onXp, faixa }) {
    return (
        <JogoPorNiveis faixa={faixa} onMenu={onFim}>
            {({ nivel, terminar }) => (
                <SerieCalendario nivel={nivel} faixa={faixa} onXp={onXp} onTerminar={terminar} onFim={onFim} />
            )}
        </JogoPorNiveis>
    );
}

export default JogoCalendario_Older;
