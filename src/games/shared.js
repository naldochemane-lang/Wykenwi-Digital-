import React from 'react';
import { D_YOUNG } from '../data/gamesYoung.js';
import { D_OLDER } from '../data/gamesOlder.js';
import GameHeader from '../components/Header.jsx';
const { useState, useEffect, useCallback, useRef } = React;

export const Som = (() => {
    let _ctx = null;
    const ctx = () => {
        if (!_ctx)
            try {
                _ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            catch (e) { }
        return _ctx;
    };
    const beep = (freq, type, dur, vol, delay = 0) => {
        const c = ctx();
        if (!c)
            return;
        const o = c.createOscillator(), g = c.createGain();
        o.connect(g);
        g.connect(c.destination);
        o.type = type;
        o.frequency.setValueAtTime(freq, c.currentTime + delay);
        g.gain.setValueAtTime(vol, c.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
        o.start(c.currentTime + delay);
        o.stop(c.currentTime + delay + dur);
    };
    return {
        toque: () => beep(900, 'sine', .04, .07),
        acerto: () => { beep(523, 'sine', .14, .20, 0); beep(659, 'sine', .14, .18, .08); beep(784, 'sine', .22, .16, .16); },
        efeitoMoeda: () => { beep(784, 'sine', .07, .18, 0); beep(988, 'sine', .07, .16, .06); beep(1319, 'sine', .20, .15, .12); },
        erro: () => { beep(220, 'triangle', .22, .16); beep(180, 'triangle', .18, .12, .12); },
        combo: (n = 3) => {
            const tier = n >= 10
                ? [[523, 0], [659, .07], [784, .14], [1047, .21], [1319, .28], [1047, .35], [1319, .42]]
                : n >= 5
                    ? [[523, 0], [659, .08], [784, .16], [1047, .24], [1319, .32]]
                    : [[659, 0], [784, .09], [1047, .18]];
            tier.forEach(([f, d]) => beep(f, 'triangle', .22, .18, d));
        },
        resultado: (s) => {
            if (s >= 3)
                [[523, 0], [659, .09], [784, .18], [1047, .27], [1319, .36]].forEach(([f, d]) => beep(f, 'sine', .28, .16, d));
            else if (s >= 2)
                [[523, 0], [659, .1], [784, .2]].forEach(([f, d]) => beep(f, 'sine', .22, .15, d));
            else
                beep(330, 'triangle', .4, .12);
        },
        xp: () => { beep(880, 'sine', .1, .12); beep(1100, 'sine', .12, .1, .08); },
        virar: () => beep(440, 'sine', .06, .1),
        par: () => { beep(660, 'sine', .1, .14); beep(880, 'sine', .14, .12, .08); },
    };
})();

export const Mascote = (() => {
    let _timer = null;
    const falar = (msg, durMs = 3200) => {
        const bubble = document.getElementById('mascote-bubble');
        const txt = document.getElementById('mascote-txt');
        if (!bubble || !txt)
            return;
        clearTimeout(_timer);
        txt.textContent = msg;
        bubble.classList.add('visivel');
        _timer = setTimeout(() => bubble.classList.remove('visivel'), durMs);
    };
    const msgs = {
        acerto: ['🌟 Muito bem!', '✨ Correcto!', '🎉 Óptimo!', '👏 Excelente!', '🔥 Fantástico!'],
        erro: ['💪 Quase! Tenta outra vez!', '🤔 Não desistas!', '😊 Pratica mais!'],
        combo3: ['🔥 COMBO ×3! Incrível!', '⚡ Em chama! ×3!'],
        combo6: ['🌟 LENDÁRIO! Imparável!', '🏆 Que jogador! Lendário!'],
        resultado: ['🎯 Jogo terminado! Bom trabalho!', '🦉 Eu sabia que conseguias!'],
        entrada: ['👋 Olá! Pronto para aprender?', '🦉 Vamos lá! Escolhe uma actividade!'],
        nivel: ['🚀 Novo nível desbloqueado!', '⭐ Subiste de nível! Parabéns!'],
    };
    const rand = arr => arr[Math.floor(Math.random() * arr.length)];
    let _owlTimer = null;
    let _apiBusy = false;
    const setOwl = (em, durMs, anim = 'owlReact') => {
        const el = document.querySelector('.mascote-owl');
        if (!el)
            return;
        clearTimeout(_owlTimer);
        el.textContent = em;
        el.style.animation = 'none';
        requestAnimationFrame(() => { el.style.animation = `${anim} .5s cubic-bezier(.34,1.56,.64,1)`; });
        _owlTimer = setTimeout(() => { el.textContent = '🦉'; el.style.animation = ''; }, durMs);
    };
    const _getNome = () => { try {
        return JSON.parse(localStorage.getItem('lerbem_v1') || '{}').perfil || 'Campeão';
    }
    catch (_) {
        return 'Campeão';
    } };
    return {
        acerto: () => { setOwl('🤩', 2000, 'mascotCelebrate'); falar(rand(msgs.acerto), 2200); },
        erro: () => { setOwl('😮', 2600, 'owlScratch'); falar(rand(msgs.erro), 2800); },
        combo: async (n) => {
            var _a, _b, _c;
            setOwl(n >= 6 ? '🤯' : '🥳', n >= 3 ? 7000 : 1800, 'mascotCelebrate');
            const fallback = rand(n >= 10 ? ['🌟 LENDÁRIO! Absolutamente incrível!', '🏆 Imparável! És o melhor!'] : n >= 5 ? ['💥 SUPER COMBO! Fantástico!', '⚡ Incrível! ' + n + ' seguidas!'] : msgs.combo3);
            falar(fallback, 6000);
            if (n >= 3 && !_apiBusy) {
                _apiBusy = true;
                try {
                    const nome = _getNome();
                    const prompt = n >= 10 ? `Criança ${nome} acertou ${n} perguntas SEGUIDAS no LerBem! Lendário! Reage com MÁXIMA energia!` : n >= 5 ? `Criança ${nome} acertou ${n} seguidas no LerBem! Super combo! Celebra muito!` : `Criança ${nome} acertou ${n} seguidas no LerBem! Combo! Celebra!`;
                    const resp = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 60, system: 'És a Coruja 🦉 do LerBem, app educativo para crianças 4-8 anos em Moçambique. Responde com 1 frase animada (máx 10 palavras) em português de Moçambique. Termina com 1 emoji.', messages: [{ role: 'user', content: prompt }] }) });
                    const data = await resp.json();
                    const txt = (_c = (_b = (_a = data === null || data === void 0 ? void 0 : data.content) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.text) === null || _c === void 0 ? void 0 : _c.trim();
                    if (txt)
                        falar(txt, 4000);
                }
                catch (_) { }
                finally {
                    _apiBusy = false;
                }
            }
        },
        resultado: () => { setOwl('🎯', 3200); falar(rand(msgs.resultado), 3500); },
        entrada: () => falar(rand(msgs.entrada), 3000),
        nivel: () => { setOwl('🎉', 2800, 'mascotCelebrate'); falar(rand(msgs.nivel), 3000); },
        custom: (m, d) => falar(m, d),
    };
})();

export const Dados = (() => {
    const KEY = 'lerbem_v1';
    const def = () => ({ xp: 0, streak: 0, lastDay: null, mundos: {}, perfil: '', avatar: '🦉', faixa: 'young' });
    const load = () => {
        try {
            const raw = localStorage.getItem(KEY);
            return raw ? Object.assign(Object.assign({}, def()), JSON.parse(raw)) : def();
        }
        catch (_a) {
            return def();
        }
    };
    const save = (data) => {
        try {
            localStorage.setItem(KEY, JSON.stringify(data));
        }
        catch (_a) { }
    };
    const calcStreak = (data) => {
        const now = Date.now();
        const last = data.lastDay || 0;
        const diffDias = Math.floor((now - last) / (1000 * 60 * 60 * 24));
        if (!data.lastDay)
            return { streak: 1, lastDay: now };
        if (diffDias === 0)
            return { streak: data.streak, lastDay: data.lastDay };
        if (diffDias === 1)
            return { streak: data.streak + 1, lastDay: now };
        return { streak: 1, lastDay: now };
    };
    return { load, save, calcStreak };
})();

export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
} return b; };

export const rand = (mn, mx) => Math.floor(Math.random() * (mx - mn + 1)) + mn;

export const falar = (txt, rate = 0.80) => { if (!window.speechSynthesis)
    return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-PT'; u.rate = rate; u.onerror = () => { }; window.speechSynthesis.speak(u); };

export const FAIXAS = {
    young: {
        id: 'young', label: '4–6 anos', emoji: '🌱', nome: 'Pequeninos',
        cor: '#F97316', sombra: '#C2410C', light: '#FFF7ED',
        desc: 'Letras, números e primeiras palavras',
        mascote: '🐣', mascoteNome: 'Pintinho',
        fonteExtra: 1.15, // escala de fonte maior
        maxXpNivel: 60, // menos XP por nível (mais fácil de subir)
        tag: 'Fácil',
    },
    older: {
        id: 'older', label: '7–8 anos', emoji: '🚀', nome: 'Exploradores',
        cor: '#6366F1', sombra: '#3730A3', light: '#EEF2FF',
        desc: 'Palavras, frases, cálculo e calendário',
        mascote: '🦅', mascoteNome: 'Águia',
        fonteExtra: 1.0,
        maxXpNivel: 100,
        tag: 'Desafio',
    },
};

export function Particulas({ ativo }) {
    if (!ativo)
        return null;
    return (React.createElement("div", { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999, overflow: 'hidden' } }, Array.from({ length: 20 }, (_, i) => (React.createElement("span", { key: i, style: { position: 'absolute',
            left: `${rand(5, 95)}%`, top: '65%', fontSize: '1.5rem',
            animation: `particleUp ${800 + rand(0, 500)}ms ease-out ${i * 55}ms both` } }, ['⭐', '🌟', '✨', '🎉', '💫', '🏆', '🌈'][i % 7])))));
}

export function XpBurst({ val, show }) {
    if (!show)
        return null;
    return (React.createElement("div", { style: { position: 'fixed', top: '36%', left: '50%', zIndex: 9000, pointerEvents: 'none',
            transform: 'translate(-50%,-50%)',
            animation: 'xpBurst 1.1s cubic-bezier(.34,1.56,.64,1) forwards',
            background: 'linear-gradient(135deg,#FBBF24,#F59E0B)', color: '#fff',
            borderRadius: 20, padding: '10px 24px',
            fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.4rem',
            boxShadow: '0 8px 0 #B45309,0 12px 40px rgba(245,158,11,.6)' } },
        "+",
        val,
        " XP \u2B50"));
}

export function ComboBadge({ count, faixa }) {
    if (count < 2)
        return null;
    const cor = faixa === 'young' ? '#F97316' : '#6366F1';
    const sombra = faixa === 'young' ? '#C2410C' : '#3730A3';
    return (React.createElement("div", { style: { position: 'fixed', top: '40%', left: '50%', zIndex: 8900, pointerEvents: 'none',
            transform: 'translate(-50%,-50%)',
            animation: 'comboPop 1.35s cubic-bezier(.34,1.56,.64,1) forwards',
            background: count >= 6 ? 'linear-gradient(135deg,#8B5CF6,#EC4899,#F59E0B)' : `linear-gradient(135deg,${cor},${sombra})`,
            color: '#fff', borderRadius: 24, padding: '12px 28px', whiteSpace: 'nowrap',
            fontFamily: "'Baloo 2',cursive", fontWeight: 900,
            fontSize: count >= 6 ? '1.9rem' : '1.5rem',
            boxShadow: '0 8px 0 rgba(0,0,0,.3)' } }, count >= 6 ? `🌟 LENDÁRIO ×${count}!` : `🔥 COMBO ×${count}!`));
}

export function FbBox({ fb }) {
    if (!fb)
        return null;
    const ok = fb.tipo === 'certo';
    return (React.createElement("div", { style: { background: ok ? '#FFF7ED' : '#FEF2F2',
            border: `2px solid ${ok ? '#FED7AA' : '#FECACA'}`,
            borderRadius: 14, padding: '10px 16px', textAlign: 'center',
            fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.92rem',
            color: ok ? '#065F46' : '#991B1B', animation: 'popIn .3s ease' } }, fb.msg));
}

export function BotaoOp({ texto, onClick, disabled, correto, errado, neutro, cor, sombra, fontSize = '1rem', padding = '14px 10px' }) {
    const [p, setP] = useState(false);
    const prevCorreto = useRef(false);
    const prevErrado = useRef(false);
    useEffect(() => {
        if (correto && !prevCorreto.current) {
            Som.acerto();
        }
        prevCorreto.current = correto;
    }, [correto]);
    useEffect(() => {
        if (errado && !prevErrado.current) {
            Som.erro();
            Mascote.erro();
        }
        prevErrado.current = errado;
    }, [errado]);
    const bg = correto ? '#F97316' : errado ? '#EF4444' : '#fff';
    const bd = correto ? '#065F46' : errado ? '#991B1B' : neutro ? cor : '#E2E8F0';
    const sh = correto ? '#C2410C' : errado ? '#7F1D1D' : neutro ? sombra : '#D1D5DB';
    return (React.createElement("button", { disabled: disabled, onPointerDown: () => setP(true), onPointerUp: () => { setP(false); if (!disabled) {
            Som.toque && Som.toque();
            onClick === null || onClick === void 0 ? void 0 : onClick();
        } }, onPointerLeave: () => setP(false), style: { background: bg, border: `2.5px solid ${bd}`, borderRadius: 16, padding,
            fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize,
            color: correto || errado ? '#fff' : '#1C1917', cursor: disabled ? 'not-allowed' : 'pointer',
            boxShadow: p ? `0 2px 0 ${sh}` : `0 5px 0 ${sh}`,
            transform: p ? 'translateY(3px)' : 'none',
            transition: 'transform .1s,box-shadow .1s,background .25s,border-color .25s',
            width: '100%', textAlign: 'center',
            animation: correto ? 'correctPop .35s ease, hintGlow .55s .5s ease-in-out 3' : errado ? 'shake .35s ease' : 'none' } }, texto));
}

export function Estrelas({ pontos, total }) {
    const pct = pontos / total;
    const n = pct >= .9 ? 3 : pct >= .6 ? 2 : pct >= .3 ? 1 : 0;
    return (React.createElement("div", { style: { display: 'flex', gap: 8, justifyContent: 'center', fontSize: '2.8rem' } }, [0, 1, 2].map(i => (React.createElement("span", { key: i, style: {
            filter: i < n ? 'drop-shadow(0 3px 8px rgba(245,158,11,.6))' : 'grayscale(1) opacity(.22)',
            animation: i < n ? `starPop .5s cubic-bezier(.34,1.56,.64,1) ${i * .18}s both` : 'none'
        } }, "\u2B50")))));
}

export function Resultado({ pontos, total, xpGanho, cor, sombra, faixa, onRepetir, onMenu }) {
    const pct = Math.round((pontos / Math.max(total, 1)) * 100);
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
    const emoji = ['🤔', '💪', '🌟', '🏆'][stars];
    const msg = ['Não desistas!', 'Bom esforço!', 'Muito bem!', 'Perfeito!'][stars];
    useEffect(() => {
        Som.resultado(stars);
        setTimeout(() => {
            Mascote.resultado();
            if (stars >= 2)
                falar(msg, .9);
        }, 400);
    }, []);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '24px 20px',
            background: 'linear-gradient(160deg,#FFFBEB,#FEF9C3,#FEF08A)', gap: 12 } },
        React.createElement("div", { style: { fontSize: '5rem', animation: 'popIn .55s cubic-bezier(.34,1.56,.64,1)',
                filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.18))' } }, emoji),
        React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                fontSize: faixa === 'young' ? '2rem' : '1.75rem',
                color: '#FF6B2B', textAlign: 'center' } }, msg),
        React.createElement(Estrelas, { pontos: pontos, total: total }),
        React.createElement("div", { style: { background: 'linear-gradient(135deg,#FBBF24,#F59E0B)', borderRadius: 16,
                padding: '10px 24px', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                fontSize: faixa === 'young' ? '1.3rem' : '1.1rem', color: '#fff',
                boxShadow: '0 5px 0 #B45309', animation: 'xpBurst .6s .3s cubic-bezier(.34,1.56,.64,1) both' } },
            "+",
            xpGanho,
            " XP! \u2B50"),
        React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, color: '#92807A',
                fontSize: faixa === 'young' ? '1rem' : '.9rem' } },
            pontos,
            "/",
            total,
            " correctas \u00B7 ",
            pct,
            "%"),
        React.createElement("div", { style: { display: 'flex', gap: 6, marginBottom: 4 } }, Array.from({ length: total }).map((_, i) => (React.createElement("div", { key: i, style: { width: faixa === 'young' ? 24 : 20, height: faixa === 'young' ? 24 : 20,
                borderRadius: '50%', background: i < pontos ? '#F97316' : '#FCA5A5',
                boxShadow: i < pontos ? '0 3px 0 #C2410C' : '0 3px 0 #991B1B' } })))),
        React.createElement("div", { style: { display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' } },
            React.createElement("button", { onClick: onRepetir, style: { background: '#fff', border: `2.5px solid ${cor}`,
                    borderRadius: 14, padding: faixa === 'young' ? '12px 22px' : '10px 18px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    color: cor, fontSize: faixa === 'young' ? '1.05rem' : '.95rem', cursor: 'pointer',
                    boxShadow: `0 4px 0 ${sombra}33` } }, "\uD83D\uDD01 Repetir"),
            React.createElement("button", { onClick: onMenu, style: { background: '#fff', border: '2.5px solid #E2E8F0',
                    borderRadius: 14, padding: faixa === 'young' ? '12px 20px' : '10px 16px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    color: '#64748B', fontSize: faixa === 'young' ? '1.05rem' : '.9rem', cursor: 'pointer',
                    boxShadow: '0 4px 0 #E2E8F0' } }, "\u2190 Menu"))));
}

/* ====================================================================
   NÍVEIS (7–8 anos): 3 níveis × 5 perguntas. Passa com 3 certas.
   ==================================================================== */
export const NIVEIS_OLDER = [
    { id: 1, label: 'Nível 1', nome: 'Fácil', emoji: '🌱' },
    { id: 2, label: 'Nível 2', nome: 'Médio', emoji: '🔥' },
    { id: 3, label: 'Nível 3', nome: 'Difícil', emoji: '🏆' },
];
export const PERGUNTAS_POR_NIVEL = 5;
export const MINIMO_CERTAS = 3;
export const TEMPO_CERTO = 900; // resposta certa: avança sozinha, depressa
export const TEMPO_ERRADO = 1900; // resposta errada: dá tempo de ler a certa

/* 5/5 → 3 estrelas · 4/5 → 2 · 3/5 → 1 · menos de 3 → não passa */
export function avaliarSerie(pontos, total = PERGUNTAS_POR_NIVEL) {
    const passou = pontos >= Math.min(MINIMO_CERTAS, total);
    const estrelas = pontos >= total ? 3 : pontos >= total - 1 ? 2 : passou ? 1 : 0;
    return { passou, estrelas };
}

/* setTimeout que se cancela sozinho quando o jogo é fechado */
export function useTemporizador() {
    const ids = useRef([]);
    useEffect(() => () => { ids.current.forEach(clearTimeout); ids.current = []; }, []);
    return useCallback((fn, ms) => { const id = setTimeout(fn, ms); ids.current.push(id); return id; }, []);
}

/* Lógica comum das séries de perguntas: pontos, combo, avanço automático
   e fim da série. Cada jogo só decide se a resposta está certa. */
export function useSerie({ total = PERGUNTAS_POR_NIVEL, xpAcerto, bonusCombo = 5, tempoCerto = TEMPO_CERTO, tempoErrado = TEMPO_ERRADO, onXp, onTerminar }) {
    const agendar = useTemporizador();
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [combo, setCombo] = useState(0);
    const [pontos, setPontos] = useState(0);
    const acertos = useRef(0);
    const comboRef = useRef(0);
    const responder = (ok, msgCerto, msgErrado) => {
        if (fb)
            return false;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? msgCerto : msgErrado });
        if (ok) {
            acertos.current += 1;
            comboRef.current += 1;
            setPontos(acertos.current);
            setCombo(comboRef.current);
            onXp && onXp(xpAcerto);
        }
        else {
            comboRef.current = 0;
            setCombo(0);
        }
        agendar(() => {
            if (idx + 1 >= total) {
                const { passou, estrelas } = avaliarSerie(acertos.current, total);
                onTerminar({ passou, estrelas, pontos: acertos.current, total,
                    xp: acertos.current * xpAcerto + comboRef.current * bonusCombo,
                    detalhe: `${acertos.current}/${total} correctas` });
            }
            else {
                setIdx(idx + 1);
                setFb(null);
            }
        }, ok ? tempoCerto : tempoErrado);
        return true;
    };
    return { idx, fb, combo, pontos, responder };
}

/* Ecrã único de fim de nível (todos os jogos usam este). */
export function FimNivel({ nivel, passou, estrelas, detalhe, xpGanho, cor, sombra, minimo = MINIMO_CERTAS, onProximo, onRepetir, onMenu }) {
    useEffect(() => {
        Som.resultado(estrelas);
        const t = setTimeout(() => {
            if (passou) {
                Mascote.resultado();
                falar('Muito bem! Passaste de nível!', .9);
            }
            else
                falar('Quase! Tenta outra vez.', .9);
        }, 400);
        return () => clearTimeout(t);
    }, []);
    const principal = passou ? '🚀 Próximo nível' : '🔁 Repetir nível';
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '24px 20px', gap: 12,
            background: passou ? 'linear-gradient(160deg,#FFFBEB,#FEF9C3,#FEF08A)' : 'linear-gradient(160deg,#EEF2FF,#E0E7FF,#C7D2FE)' } },
        React.createElement("div", { style: { fontSize: '4.6rem', animation: 'popIn .55s cubic-bezier(.34,1.56,.64,1)',
                filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.18))' } }, passou ? (estrelas === 3 ? '🏆' : '🌟') : '💪'),
        React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.7rem',
                color: passou ? '#FF6B2B' : '#4338CA', textAlign: 'center' } }, passou ? `${nivel.label} completo!` : 'Quase lá!'),
        React.createElement("div", { style: { display: 'flex', gap: 8, justifyContent: 'center', fontSize: '2.8rem' } }, [0, 1, 2].map(i => (React.createElement("span", { key: i, style: {
                filter: i < estrelas ? 'drop-shadow(0 3px 8px rgba(245,158,11,.6))' : 'grayscale(1) opacity(.22)',
                animation: i < estrelas ? `starPop .5s cubic-bezier(.34,1.56,.64,1) ${i * .18}s both` : 'none'
            } }, "\u2B50")))),
        React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, color: '#6B5E58', fontSize: '.95rem', textAlign: 'center' } }, detalhe),
        !passou && (React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, color: '#4338CA', fontSize: '.9rem',
                textAlign: 'center', maxWidth: 260 } }, `Precisas de ${minimo} certas em ${PERGUNTAS_POR_NIVEL} para passar. Vais conseguir!`)),
        passou && xpGanho > 0 && (React.createElement("div", { style: { background: 'linear-gradient(135deg,#FBBF24,#F59E0B)', borderRadius: 16, padding: '8px 22px',
                fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.05rem', color: '#fff', boxShadow: '0 5px 0 #B45309',
                animation: 'xpBurst .6s .3s cubic-bezier(.34,1.56,.64,1) both' } }, `+${xpGanho} XP! ⭐`)),
        React.createElement("button", { onClick: passou ? onProximo : onRepetir, style: { marginTop: 6, background: `linear-gradient(135deg,${cor},${sombra})`,
                border: 'none', borderRadius: 18, padding: '14px 30px', cursor: 'pointer', color: '#fff',
                fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem', boxShadow: `0 6px 0 ${sombra}`,
                WebkitTapHighlightColor: 'transparent' } }, principal),
        React.createElement("button", { onClick: onMenu, style: { background: '#fff', border: '2.5px solid #E2E8F0', borderRadius: 14, padding: '9px 18px',
                fontFamily: "'Baloo 2',cursive", fontWeight: 900, color: '#64748B', fontSize: '.9rem', cursor: 'pointer',
                boxShadow: '0 4px 0 #E2E8F0' } }, "\u2190 Menu")));
}

/* Gere os 3 níveis de um jogo. O jogo recebe { nivel, indice, terminar }
   e chama terminar({ passou, estrelas, pontos, total, xp, detalhe }) no fim da série.
   Só o último nível (superado) mostra o ecrã final de resultados. */
export function JogoPorNiveis({ faixa, onMenu, niveis = NIVEIS_OLDER, children }) {
    const F = FAIXAS[faixa] || FAIXAS.older;
    const [indice, setIndice] = useState(0);
    const [tentativa, setTentativa] = useState(0);
    const [fim, setFim] = useState(null);
    const [superados, setSuperados] = useState([]);
    const terminar = useCallback((res) => setFim(res), []);
    const ultimo = indice === niveis.length - 1;
    if (fim) {
        if (fim.passou && ultimo) {
            const todos = [...superados, fim];
            const soma = (k) => todos.reduce((s, r) => s + (r[k] || 0), 0);
            return React.createElement(Resultado, { pontos: soma('pontos'), total: soma('total'), xpGanho: soma('xp'),
                cor: F.cor, sombra: F.sombra, faixa: faixa, onMenu: onMenu,
                onRepetir: () => { setIndice(0); setSuperados([]); setFim(null); setTentativa(t => t + 1); } });
        }
        return React.createElement(FimNivel, { nivel: niveis[indice], passou: fim.passou, estrelas: fim.estrelas,
            detalhe: fim.detalhe, xpGanho: fim.xp, cor: F.cor, sombra: F.sombra, onMenu: onMenu,
            onProximo: () => { setSuperados(s => [...s, fim]); setIndice(i => i + 1); setFim(null); setTentativa(t => t + 1); },
            onRepetir: () => { setFim(null); setTentativa(t => t + 1); } });
    }
    return React.createElement(React.Fragment, { key: `${indice}-${tentativa}` },
        children({ nivel: indice + 1, indice, nivelInfo: niveis[indice], tentativa, terminar }));
}

export const JACARE_TEMAS = [
    { emoji: '🐱', nome: 'gatinhos' },
    { emoji: '🐶', nome: 'cachorros' },
    { emoji: '🐸', nome: 'sapos' },
    { emoji: '🦋', nome: 'borboletas' },
    { emoji: '🍎', nome: 'maçãs' },
    { emoji: '⭐', nome: 'estrelas' },
    { emoji: '🌸', nome: 'flores' },
    { emoji: '🐟', nome: 'peixes' },
    { emoji: '🍌', nome: 'bananas' },
    { emoji: '🐔', nome: 'galinhas' },
    { emoji: '🐧', nome: 'pinguins' },
    { emoji: '🍓', nome: 'morangos' },
    { emoji: '🦄', nome: 'unicórnios' },
    { emoji: '🌈', nome: 'arco-íris' },
    { emoji: '🐠', nome: 'peixinhos' },
];

export function gerarPoolJacare(n = 10, min = 1, max = 5) {
    const temasShuffle = shuffle([...JACARE_TEMAS]);
    const pool = [];
    // todos os pares possíveis (a,b) com a≠b, min≤a,b≤max
    const pares = [];
    for (let a = min; a <= max; a++)
        for (let b = min; b <= max; b++)
            if (a !== b)
                pares.push([a, b]);
    const paresShuffle = shuffle(pares);
    for (let i = 0; i < n; i++) {
        const [a, b] = paresShuffle[i % paresShuffle.length];
        const tema = temasShuffle[i % temasShuffle.length];
        pool.push({ tema, esq: a, dir: b, maior: Math.max(a, b) });
    }
    return pool;
}

export function GrupoEmoji({ count, emoji, pulse, shake }) {
    const fs = count <= 2 ? '2.6rem' : count <= 4 ? '2.1rem' : '1.7rem';
    return (React.createElement("div", { style: { display: 'flex', flexWrap: 'wrap', gap: '6px',
            justifyContent: 'center', alignItems: 'center', padding: '8px' } }, Array.from({ length: count }).map((_, i) => (React.createElement("span", { key: i, style: {
            fontSize: fs, lineHeight: 1,
            filter: 'drop-shadow(0 2px 5px rgba(0,0,0,.18))',
            animation: pulse
                ? `mascotBreathe 2.2s ease-in-out ${i * 110}ms infinite`
                : shake ? `shake .35s ease` : 'none',
            display: 'inline-block',
        } }, emoji)))));
}

export function JacareIntro({ onIniciar }) {
    const [fase, setFase] = useState(0); // 0=intro, 1=demo esq, 2=demo dir+jacaré, 3=pronto
    const [tocou, setTocou] = useState(false);
    const linhas = [
        'Olá! Eu sou o Jacaré Guloso!',
        'Eu tenho sempre muita fome!',
        'Eu como sempre o grupo com MAIS bichinhos!',
        'Toca no grupo maior para me dar de comer!',
        'Vamos lá jogar?',
    ];
    const narrar = () => {
        if (tocou)
            return;
        setTocou(true);
        Som.toque();
        let delay = 0;
        linhas.forEach((linha, i) => {
            setTimeout(() => {
                falar(linha, 0.78);
                setFase(i < 2 ? 1 : i < 4 ? 2 : 3);
            }, delay);
            delay += linha.length * 68 + 500;
        });
    };
    useEffect(() => {
        const t = setTimeout(narrar, 500);
        return () => clearTimeout(t);
    }, []);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' } },
        React.createElement("div", { style: { background: 'linear-gradient(135deg,#F59E0B,#B45309)',
                padding: '14px 16px', flexShrink: 0,
                boxShadow: '0 6px 0 #B4530955',
                display: 'flex', alignItems: 'center', gap: 10 } },
            React.createElement("span", { style: { fontSize: '2rem' } }, "\uD83D\uDC0A"),
            React.createElement("span", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '1.2rem', color: '#fff' } }, "Jacar\u00E9 Guloso")),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', padding: '14px 16px 18px', gap: 14, overflowY: 'auto' } },
            React.createElement("div", { style: {
                    fontSize: '5.5rem', lineHeight: 1,
                    animation: 'mascotBreathe 2.5s ease-in-out infinite',
                    filter: 'drop-shadow(0 6px 16px rgba(0,0,0,.2))',
                } }, "\uD83D\uDC0A"),
            React.createElement("div", { style: {
                    background: '#fff', border: '3px solid #FCD34D',
                    borderRadius: '20px 20px 20px 4px',
                    padding: '12px 18px', width: '100%',
                    boxShadow: '0 5px 0 #FDE68A',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '1rem', color: '#92400E',
                    lineHeight: 1.45, textAlign: 'center',
                    minHeight: 62, display: 'flex', alignItems: 'center', justifyContent: 'center',
                } },
                fase === 0 && '👋 Toca em mim para eu falar!',
                fase === 1 && '🍽️ Eu tenho MUITA fome e como sempre o grupo maior!',
                fase === 2 && '👇 Conta os bichinhos e toca no grupo com MAIS!',
                fase === 3 && '🎉 Pronto! Vamos começar?'),
            React.createElement("div", { style: {
                    background: '#FEF3C7', border: '3px solid #FCD34D',
                    borderRadius: 20, padding: '12px 10px', width: '100%',
                } },
                React.createElement("p", { style: { fontFamily: "'Nunito',sans-serif", fontWeight: 800,
                        fontSize: '.8rem', color: '#B45309', textAlign: 'center', margin: '0 0 10px' } }, "\uD83D\uDCD6 Exemplo \u2014 qual grupo tem mais?"),
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                    React.createElement("div", { style: { flex: 1, background: fase >= 2 ? '#FEE2E2' : '#fff',
                            border: `2.5px solid ${fase >= 2 ? '#DC2626' : '#FCD34D'}`,
                            borderRadius: 16, padding: '10px 6px',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                            transition: 'all .4s' } },
                        React.createElement("div", { style: { display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' } }, ['🐱', '🐱'].map((e, i) => React.createElement("span", { key: i, style: { fontSize: '2rem' } }, e))),
                        React.createElement("span", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                                fontSize: '1.2rem', color: fase >= 2 ? '#DC2626' : '#B45309' } }, "2")),
                    React.createElement("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'center',
                            gap: 2, flexShrink: 0 } },
                        React.createElement("div", { style: {
                                fontSize: '2rem',
                                transform: fase >= 2 ? 'scaleX(-1) rotate(-12deg)' : 'none',
                                transition: 'transform .5s cubic-bezier(.34,1.56,.64,1)',
                            } }, "\uD83D\uDC0A"),
                        React.createElement("span", { style: { fontFamily: "'Nunito',sans-serif", fontWeight: 900,
                                fontSize: '.6rem', color: '#B45309' } }, fase >= 2 ? '→' : 'VS')),
                    React.createElement("div", { style: { flex: 1, background: fase >= 2 ? '#DCFCE7' : '#fff',
                            border: `2.5px solid ${fase >= 2 ? '#16A34A' : '#FCD34D'}`,
                            borderRadius: 16, padding: '10px 6px',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                            transition: 'all .4s' } },
                        React.createElement("div", { style: { display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' } }, ['🐱', '🐱', '🐱', '🐱'].map((e, i) => React.createElement("span", { key: i, style: { fontSize: '2rem' } }, e))),
                        React.createElement("span", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                                fontSize: '1.2rem', color: fase >= 2 ? '#15803D' : '#B45309' } }, "4"))),
                fase >= 2 && (React.createElement("p", { style: { fontFamily: "'Nunito',sans-serif", fontWeight: 800,
                        fontSize: '.8rem', color: '#15803D', textAlign: 'center',
                        margin: '8px 0 0', animation: 'popIn .3s ease' } }, "\u2705 4 gatinhos \u00E9 mais que 2! O jacar\u00E9 come os 4!"))),
            React.createElement("div", { style: { display: 'flex', flexDirection: 'column', gap: 8, width: '100%' } },
                React.createElement("button", { onClick: onIniciar, style: {
                        background: 'linear-gradient(135deg,#F59E0B,#D97706)',
                        border: 'none', borderRadius: 18, padding: '16px',
                        fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem',
                        color: '#fff', cursor: 'pointer', width: '100%',
                        boxShadow: '0 6px 0 #B45309,0 8px 24px rgba(245,158,11,.4)',
                        animation: fase === 3 ? 'comboPulse .6s ease-in-out infinite alternate' : 'none',
                    } }, "\uD83D\uDC0A Vamos Jogar!"),
                React.createElement("button", { onClick: narrar, style: {
                        background: '#fff', border: '2.5px solid #FCD34D', borderRadius: 14,
                        padding: '10px', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: '.9rem', color: '#B45309', cursor: 'pointer',
                        boxShadow: '0 4px 0 #FDE68A',
                    } }, "\uD83D\uDD0A Ouvir de novo")))));
}

export const NIVEIS_JACARE = [
    { id: 1, label: 'Nível 1', intervalo: '1 – 10', min: 1, max: 10, emoji: '🌱', cor: '#F97316', sombra: '#C2410C', desc: 'Números de 1 a 10', xpBase: 10 },
    { id: 2, label: 'Nível 2', intervalo: '10 – 100', min: 10, max: 100, emoji: '🔥', cor: '#F59E0B', sombra: '#B45309', desc: 'Números de 10 a 100', xpBase: 14 },
    { id: 3, label: 'Nível 3', intervalo: '100 – 1000', min: 100, max: 1000, emoji: '🏆', cor: '#6366F1', sombra: '#3730A3', desc: 'Números de 100 a 1000', xpBase: 18 },
];

export function JacareSeletor({ faixa, onNivel, onFim }) {
    const F = FAIXAS[faixa];
    useEffect(() => { falar('Escolhe o nível do Jacaré Guloso!', 0.82); }, []);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' } },
        React.createElement("div", { style: { background: `linear-gradient(135deg,${F.cor},${F.sombra})`,
                padding: '14px 14px 16px', flexShrink: 0, boxShadow: `0 6px 0 ${F.sombra}55`,
                display: 'flex', alignItems: 'center', gap: 10 } },
            React.createElement("button", { onClick: onFim, style: { background: 'rgba(255,255,255,.2)', border: 'none',
                    borderRadius: 10, width: 34, height: 34, cursor: 'pointer', fontSize: '1rem', color: '#fff',
                    flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, "\u2190"),
            React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.15rem', color: '#fff',
                    textShadow: '1px 2px 0 rgba(0,0,0,.2)', flex: 1 } }, "\uD83D\uDC0A O Jacar\u00E9 Guloso")),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '20px 16px 28px',
                display: 'flex', flexDirection: 'column', gap: 14 } },
            React.createElement("div", { style: { textAlign: 'center', padding: '4px 0 8px' } },
                React.createElement("div", { style: { fontSize: '3.6rem', animation: 'mascotBreathe 3s ease-in-out infinite' } }, "\uD83D\uDC0A"),
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.95rem',
                        color: '#64748B', margin: '8px 0 2px' } }, "Escolhe o n\u00EDvel de dificuldade!"),
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.75rem',
                        color: '#94A3B8', margin: 0 } }, "O Jacar\u00E9 come sempre o maior \uD83C\uDF7D\uFE0F")),
            NIVEIS_JACARE.map((n, i) => (React.createElement("button", { key: n.id, onClick: () => onNivel(n), style: {
                    background: `linear-gradient(135deg,${n.cor}18,${n.cor}08)`,
                    border: `2.5px solid ${n.cor}66`,
                    borderRadius: 22, padding: '16px 18px', cursor: 'pointer', textAlign: 'left',
                    boxShadow: `0 6px 0 ${n.cor}22`,
                    display: 'flex', alignItems: 'center', gap: 14,
                    animation: `slideIn .3s ease ${i * 80}ms both`,
                    WebkitTapHighlightColor: 'transparent',
                } },
                React.createElement("div", { style: { width: 58, height: 58, borderRadius: 18, flexShrink: 0,
                        background: `linear-gradient(135deg,${n.cor},${n.sombra})`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2rem', boxShadow: `0 5px 0 ${n.sombra}` } }, n.emoji),
                React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                            fontSize: '1.05rem', color: '#1C1917', marginBottom: 2 } },
                        n.label,
                        " \u00B7 ",
                        React.createElement("span", { style: { color: n.cor } }, n.intervalo)),
                    React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                            fontSize: '.75rem', color: '#92807A' } }, n.desc),
                    React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                            fontSize: '.72rem', color: n.sombra, marginTop: 4 } },
                        "+",
                        n.xpBase,
                        " XP por acerto \u00B7 10 rodadas")),
                React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: '1.1rem', color: n.cor } }, "\u2192")))))));
}

export function JacareJogo({ nivel, faixa, onFim, onXp, onVoltarNiveis, totalRodadas, onTerminar }) {
    const TOTAL_RODADAS = totalRodadas || 10;
    const agendar = useTemporizador();
    const ptsRef = useRef(0);
    const comboRef = useRef(0);
    const F = FAIXAS[faixa];
    /* Gera 10 pares únicos de uma vez — nenhum par se repete */
    const gerarTodosPares = () => {
        const pares = [];
        const usados = new Set();
        let tentativas = 0;
        while (pares.length < TOTAL_RODADAS && tentativas < 200) {
            tentativas++;
            const n1 = rand(nivel.min, nivel.max);
            let n2 = rand(nivel.min, nivel.max);
            let t = 0;
            while (n2 === n1 && t++ < 20)
                n2 = rand(nivel.min, nivel.max);
            if (n2 === n1)
                continue;
            const chave = [Math.min(n1, n2), Math.max(n1, n2)].join('-');
            if (usados.has(chave))
                continue;
            usados.add(chave);
            pares.push({ n1, n2, maior: Math.max(n1, n2) });
        }
        return pares;
    };
    const [pares, setPares] = useState(() => gerarTodosPares());
    const [rodada, setRodada] = useState(() => pares[0]);
    const [idx, setIdx] = useState(0);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [fb, setFb] = useState(null);
    const [escolha, setEscolha] = useState(null);
    const idxRef = useRef(0);
    /* fala instrução + números em cada rodada */
    useEffect(() => {
        const { n1, n2 } = rodada;
        if (idx === 0) {
            falar(`Nível ${nivel.id}! O jacaré come o maior! ${n1} ou ${n2}?`, 0.82);
        }
        else {
            falar(`${n1} ou ${n2}?`, 0.82);
        }
    }, [idx]);
    const responder = (valorEscolhido) => {
        if (fb)
            return;
        const ok = valorEscolhido === rodada.maior;
        setFb(ok ? 'certo' : 'errado');
        setEscolha(valorEscolhido);
        if (ok) {
            Som.acerto();
            Mascote.acerto();
            falar(`Muito bem! ${rodada.maior} é o maior!`, 0.88);
            setPts(v => v + 1);
            ptsRef.current += 1;
            comboRef.current += 1;
            setCombo(c => {
                const nc = c + 1;
                if (nc >= 3) {
                    Som.combo(nc);
                    Mascote.combo(nc);
                }
                return nc;
            });
            onXp(nivel.xpBase);
            if (navigator.vibrate)
                navigator.vibrate(60);
        }
        else {
            Som.erro();
            Mascote.erro();
            falar(`Era o ${rodada.maior}! O jacaré come o maior!`, 0.84);
            comboRef.current = 0;
            setCombo(0);
            if (navigator.vibrate)
                navigator.vibrate([100, 50, 100]);
        }
        agendar(() => {
            const prox = idxRef.current + 1;
            if (prox >= TOTAL_RODADAS) {
                if (onTerminar) {
                    const { passou, estrelas } = avaliarSerie(ptsRef.current, TOTAL_RODADAS);
                    onTerminar({ passou, estrelas, pontos: ptsRef.current, total: TOTAL_RODADAS,
                        xp: ptsRef.current * nivel.xpBase + comboRef.current * 5,
                        detalhe: `${ptsRef.current}/${TOTAL_RODADAS} correctas` });
                }
                else
                    setDone(true);
            }
            else {
                idxRef.current = prox;
                setIdx(prox);
                setRodada(pares[prox]);
                setFb(null);
                setEscolha(null);
            }
        }, valorEscolhido === rodada.maior ? TEMPO_CERTO : TEMPO_ERRADO);
    };
    const reiniciar = () => {
        const novosPares = gerarTodosPares();
        idxRef.current = 0;
        ptsRef.current = 0;
        comboRef.current = 0;
        setPares(novosPares);
        setIdx(0);
        setPts(0);
        setCombo(0);
        setDone(false);
        setFb(null);
        setEscolha(null);
        setRodada(novosPares[0]);
    };
    if (done)
        return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' } },
            React.createElement(Resultado, { pontos: pts, total: TOTAL_RODADAS, xpGanho: pts * nivel.xpBase + combo * 5, cor: nivel.cor, sombra: nivel.sombra, faixa: faixa, onRepetir: reiniciar, onMenu: onVoltarNiveis })));
    /* estilos dos botões */
    const estiloBotao = (num) => {
        const eSel = escolha === num;
        const eMaior = num === rodada.maior;
        const bg = !fb ? '#FFFFFF' : eSel && eMaior ? '#F97316' : eSel ? '#FEE2E2' : '#FFFFFF';
        const cor = !fb ? (num === rodada.n1 ? '#1D4ED8' : '#E11D48')
            : eSel && eMaior ? '#FFFFFF' : eSel ? '#EF4444'
                : (num === rodada.n1 ? '#1D4ED8' : '#E11D48');
        const borda = !fb ? (num === rodada.n1 ? '#3B82F6' : '#F43F5E')
            : eSel && eMaior ? '#C2410C' : eSel ? '#FCA5A5'
                : (num === rodada.n1 ? '#3B82F6' : '#F43F5E');
        const sombra = !fb ? (num === rodada.n1 ? '#3B82F6' : '#F43F5E') : 'transparent';
        /* fonte menor para números grandes */
        const fs = nivel.id === 3 ? '2rem' : nivel.id === 2 ? '2.5rem' : '3rem';
        return {
            flex: 1, background: bg, border: `3.5px solid ${borda}`, height: 90,
            borderRadius: 24, fontFamily: "'Baloo 2',cursive", fontSize: fs,
            fontWeight: 900, color: cor, cursor: fb ? 'default' : 'pointer',
            boxShadow: fb ? 'none' : `0 6px 0 ${sombra}`,
            transition: 'all 0.12s ease', WebkitTapHighlightColor: 'transparent',
            animation: eSel && eMaior ? 'correctPop .35s ease' : eSel ? 'shake .35s ease' : 'none',
        };
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: `Jacaré · ${nivel.intervalo}`, emoji: "\uD83D\uDC0A", cor: nivel.cor, sombra: nivel.sombra, idx: idx, total: TOTAL_RODADAS, combo: combo, faixa: faixa, onMenu: onVoltarNiveis || onFim }),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column',
                justifyContent: 'space-between', padding: '16px 16px 24px', overflow: 'hidden' } },
            React.createElement("div", { style: { textAlign: 'center', padding: '4px 0 6px' } },
                React.createElement("div", { style: { fontSize: '3.4rem', lineHeight: 1,
                        filter: 'drop-shadow(0 4px 0 rgba(0,0,0,.08))',
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, "\uD83D\uDC0A"),
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                        fontSize: '.88rem', color: '#64748B', margin: '7px 0 0' } }, "Toca no n\u00FAmero que o Jacar\u00E9 quer comer!"),
                React.createElement("div", { style: { display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 6,
                        background: `${nivel.cor}18`, border: `1.5px solid ${nivel.cor}55`,
                        borderRadius: 20, padding: '3px 12px' } },
                    React.createElement("span", { style: { fontSize: '.85rem' } }, nivel.emoji),
                    React.createElement("span", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                            fontSize: '.72rem', color: nivel.sombra } },
                        nivel.label,
                        " \u00B7 ",
                        nivel.intervalo))),
            fb && (React.createElement("div", { style: {
                    background: fb === 'certo' ? '#FFF7ED' : '#FEF2F2',
                    border: `2px solid ${fb === 'certo' ? '#FED7AA' : '#FECACA'}`,
                    borderRadius: 14, padding: '10px 16px', textAlign: 'center',
                    fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.95rem',
                    color: fb === 'certo' ? '#065F46' : '#991B1B',
                    animation: 'popIn .3s ease',
                } }, fb === 'certo'
                ? `🌟 Correcto! ${rodada.maior} é maior!`
                : `❌ Era o ${rodada.maior}! O jacaré come o maior!`)),
            React.createElement("div", { style: { display: 'flex', gap: 16, width: '100%' } },
                React.createElement("button", { disabled: !!fb, onPointerUp: () => responder(rodada.n1), style: estiloBotao(rodada.n1) }, rodada.n1),
                React.createElement("button", { disabled: !!fb, onPointerUp: () => responder(rodada.n2), style: estiloBotao(rodada.n2) }, rodada.n2)),
            React.createElement("div", { style: { textAlign: 'center', fontFamily: 'Nunito,sans-serif',
                    fontWeight: 700, fontSize: '.72rem', color: '#94A3B8' } },
                "Rodada ",
                idx + 1,
                " de ",
                TOTAL_RODADAS))));
}

export const mostrarToastNivel = (n) => {
    const t = document.createElement('div');
    t.style.cssText = "position:fixed;top:18px;left:50%;font-family:'Baloo 2',cursive;font-weight:900;font-size:1.05rem;padding:11px 26px;border-radius:50px;z-index:10001;box-shadow:0 6px 0 #C2410C,0 10px 28px rgba(249,115,22,.5);white-space:nowrap;animation:toastSlideIn 2.6s cubic-bezier(.34,1.56,.64,1) forwards;pointer-events:none;background:linear-gradient(135deg,#F97316,#EA580C);color:#fff";
    t.textContent = `🚀 Nível ${n} desbloqueado!`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2700);
    const f = document.createElement('div');
    f.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;background:radial-gradient(ellipse at center,rgba(249,115,22,.38) 0%,transparent 70%);animation:levelFlash .9s ease-out forwards';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1000);
    if (typeof confetti === 'function')
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.4 }, colors: ['#F97316', '#FBBF24', '#6366F1', '#EC4899'] });
};
