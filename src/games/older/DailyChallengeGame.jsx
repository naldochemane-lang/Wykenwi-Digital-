import React, { useState, useEffect } from 'react';
import { FAIXAS, falar, Som, FbBox, useTemporizador } from '../shared.js';
import GameHeader from '../../components/Header.jsx';
import { CartaPergunta, amostra } from '../Mcq.jsx';
import { gerarZe } from './ZeMarketGame.jsx';
import { gerarQuiz } from './MozQuizGame.jsx';
import { gerarCorrida } from './RaceGame.jsx';
import { gerarRelogio } from './ClockGame.jsx';

// Desafio do dia: 3 perguntas variadas (sem limite de erros), +3 de bónus e série de dias seguidos.
const GERADORES = [gerarZe, gerarQuiz, gerarCorrida, gerarRelogio];
const CHAVE = 'wk-dia';

// Baú: 5 MT no 1.º dia, 10 no 2.º … e 100 MT no 7.º. Depois recomeça.
const premio = n => { const d = (n - 1) % 7 + 1; return d === 7 ? 100 : d * 5; };
const pagarBau = n => {
    const p = `p:${sessionStorage.getItem('wk-perfil') || '_'}:`;
    const mt = Number(localStorage.getItem(p + 'wykenwi_saldo_mt')) || 0;
    localStorage.setItem(p + 'wykenwi_saldo_mt', String(mt + premio(n)));
    localStorage.setItem(p + 'wk-carteira-ts', String(Date.now()));
};

const registarDia = () => {
    let n = 1;
    try {
        const t = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString();
        const o = JSON.parse(localStorage.getItem(CHAVE) || '{}');
        n = o.t === t ? o.n : (o.t === y ? o.n + 1 : 1);
        localStorage.setItem(CHAVE, JSON.stringify({ t, n }));
        if (o.t !== t) pagarBau(n); // o baú só abre uma vez por dia
    }
    catch (_e) { /* sem armazenamento: série = 1 */ }
    return n;
};

function Desafio({ faixa, onXp, onFim, onRepetir }) {
    const F = FAIXAS[faixa];
    const agendar = useTemporizador();
    const [qs] = useState(() => amostra(GERADORES, 3).map(g => g(2)[0]));
    const [d, setD] = useState(0);
    const [certa, setCerta] = useState(null);
    const [erradas, setErradas] = useState([]);
    const [msg, setMsg] = useState(null);
    const [serie, setSerie] = useState(null);
    const q = qs[d];
    useEffect(() => {
        if (serie !== null || !q.say) return undefined;
        const t = setTimeout(() => falar(q.say, .8), 250);
        return () => clearTimeout(t);
    }, [d, serie]);
    const escolher = (o) => {
        if (certa !== null) return;
        if (o.valor === q.ans) {
            Som.acerto();
            onXp && onXp(10);
            setCerta(q.ans);
            setMsg({ tipo: 'certo', msg: q.good || '🌟 Muito bem!' });
            agendar(() => {
                if (d + 1 >= 3) {
                    setSerie(registarDia());
                    onXp && onXp(30); // bónus do dia
                    Som.resultado && Som.resultado(3);
                }
                else {
                    setD(d + 1); setCerta(null); setErradas([]); setMsg(null);
                }
            }, 1200);
        }
        else {
            Som.erro();
            setErradas(e => [...e, o.valor]);
            setMsg({ tipo: 'errado', msg: 'Tenta outra vez 💪' });
        }
    };
    if (serie !== null) {
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24,
                background: 'linear-gradient(160deg,#FFFBEB,#FEF9C3,#FEF08A)', textAlign: 'center' }}>
                <div style={{ fontSize: '5rem', animation: 'popIn .55s cubic-bezier(.34,1.56,.64,1)' }}>🏆</div>
                <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem', color: '#B45309' }}>Desafio do dia concluído!</div>
                <div style={{ fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: '#78350F' }}>+3 ⭐ de bónus</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#15803D' }}>🎁 Baú do dia {(serie - 1) % 7 + 1}: {premio(serie)} MT{(serie - 1) % 7 === 6 ? ' — SUPER PRÉMIO!' : ''}</div>
                <div style={{ display: 'flex', gap: 4, fontSize: '.8rem', color: '#78350F' }}>
                    {[1, 2, 3, 4, 5, 6, 7].map(d => <span key={d} style={{ padding: '6px 4px', borderRadius: 8, background: d <= (serie - 1) % 7 + 1 ? '#FACC15' : '#fff' }}>{d === 7 ? '👑' : '🎁'}<br />D{d}</span>)}
                </div>
                <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.3rem', color: '#DC2626' }}>🔥 Série: {serie} {serie === 1 ? 'dia' : 'dias'}</div>
                <button onClick={onRepetir} style={{ background: `linear-gradient(135deg,${F.cor},${F.sombra})`, border: 'none', borderRadius: 18, padding: '14px 30px', color: '#fff',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem', boxShadow: `0 6px 0 ${F.sombra}`, cursor: 'pointer' }}>🔁 Jogar outra vez</button>
                <button onClick={onFim} style={{ background: '#fff', border: '2.5px solid #E2E8F0', borderRadius: 14, padding: '9px 18px', fontFamily: "'Baloo 2',cursive",
                    fontWeight: 900, color: '#64748B', fontSize: '.9rem', cursor: 'pointer', boxShadow: '0 4px 0 #E2E8F0' }}>← Menu</button>
            </div>
        );
    }
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg,#FFF7ED,#EEF2FF)', overflow: 'hidden' }}>
            <GameHeader titulo={`Desafio do dia · ${d + 1} de 3`} emoji="🔥" cor="#DC2626" sombra="#991B1B"
                idx={d} total={3} combo={0} faixa={faixa} onMenu={onFim} />
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <CartaPergunta q={q} certa={certa} erradas={erradas} bloqueado={certa !== null} onEscolher={escolher} revelado={certa !== null} />
                <FbBox fb={msg} />
            </div>
        </div>
    );
}

export function JogoDesafio_Older(props) {
    const [rodada, setRodada] = useState(0);
    return <Desafio key={rodada} {...props} onRepetir={() => setRodada(r => r + 1)} />;
}

export default JogoDesafio_Older;
