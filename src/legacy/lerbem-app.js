"use strict";

import React from 'react';
import { createRoot } from 'react-dom/client';

const firebase = window.firebase;

const { useState, useEffect, useCallback, useRef } = React;
/* ═══════════════════════════════════════════════════════════════════
   SOM MODULE — sons via AudioContext (sem ficheiros de áudio)
═══════════════════════════════════════════════════════════════════ */
const Som = (() => {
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
/* ═══════════════════════════════════════════════════════════════════
   MASCOTE MODULE — bolha de voz contextual
═══════════════════════════════════════════════════════════════════ */
const Mascote = (() => {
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
/* ═══════════════════════════════════════════════════════════════════
   DADOS MODULE — persistência em localStorage
═══════════════════════════════════════════════════════════════════ */
const Dados = (() => {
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
/* PWA MODULE movido para script separado — ver abaixo */
/* ═══════════════════════════════════════════════════════════════════
   APRENDER+ — App Educativo para Crianças
   Faixas: 🌱 4–6 anos (Pequeninos) | 🚀 7–8 anos (Exploradores)
═══════════════════════════════════════════════════════════════════ */
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
} return b; };
const rand = (mn, mx) => Math.floor(Math.random() * (mx - mn + 1)) + mn;
const falar = (txt, rate = 0.80) => { if (!window.speechSynthesis)
    return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-PT'; u.rate = rate; u.onerror = () => { }; window.speechSynthesis.speak(u); };
/* ── FAIXAS ETÁRIAS ── */
const FAIXAS = {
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
/* ── MUNDOS POR FAIXA ── */
const MUNDOS_YOUNG = [
    { id: 'abc', nome: 'ABC', emoji: '🔤', cor: '#EC4899', sombra: '#9D174D', desc: 'Letras e sons', max: 15 },
    { id: 'vogais', nome: 'Vogais', emoji: '🔵', cor: '#8B5CF6', sombra: '#5B21B6', desc: 'A · E · I · O · U', max: 15 },
    { id: 'numeros', nome: 'Jacaré Guloso', emoji: '🐊', cor: '#F59E0B', sombra: '#B45309', desc: 'Quem é o maior número?', max: 15 },
    { id: 'cores', nome: 'Cores', emoji: '🎨', cor: '#EF4444', sombra: '#991B1B', desc: 'Aprende as cores', max: 15 },
    { id: 'formas', nome: 'Formas', emoji: '🔺', cor: '#F97316', sombra: '#C2410C', desc: 'Formas geométricas', max: 15 },
    { id: 'memoria', nome: 'Memória', emoji: '🧠', cor: '#0EA5E9', sombra: '#0174A8', desc: 'Encontra os pares', max: 15 },
];
const MUNDOS_OLDER = [
    { id: 'leitura', nome: 'Leitura', emoji: '📖', cor: '#0EA5E9', sombra: '#0174A8', desc: 'Palavras e frases', max: 20 },
    { id: 'soletrar', nome: 'Soletrar', emoji: '🔡', cor: '#8B5CF6', sombra: '#5B21B6', desc: 'Ordena as letras', max: 20 },
    { id: 'matematica', nome: 'Matemática', emoji: '🧮', cor: '#F59E0B', sombra: '#B45309', desc: 'Somar e subtrair', max: 20 },
    { id: 'calendario', nome: 'Calendário', emoji: '📅', cor: '#FB923C', sombra: '#C2410C', desc: 'Dias, meses e horas', max: 20 },
    { id: 'diferente', nome: 'O Intruso', emoji: '🔍', cor: '#EF4444', sombra: '#991B1B', desc: 'Qual é o diferente?', max: 20 },
    { id: 'memoria2', nome: 'Memória', emoji: '🧠', cor: '#EC4899', sombra: '#9D174D', desc: 'Pares difíceis', max: 20 },
];
/* ══════════════════════════════════════
   DADOS DOS JOGOS — YOUNG (4–6)
══════════════════════════════════════ */
const D_YOUNG = {
    abc: [
        { letra: 'A', emoji: '🍍', palavra: 'Abacaxi' }, { letra: 'B', emoji: '🎈', palavra: 'Balão' },
        { letra: 'C', emoji: '🏠', palavra: 'Casa' }, { letra: 'D', emoji: '🦷', palavra: 'Dente' },
        { letra: 'E', emoji: '🐘', palavra: 'Elefante' }, { letra: 'F', emoji: '🌸', palavra: 'Flor' },
        { letra: 'G', emoji: '🦒', palavra: 'Girafa' }, { letra: 'I', emoji: '🏝️', palavra: 'Ilha' },
        { letra: 'L', emoji: '🦁', palavra: 'Leão' }, { letra: 'M', emoji: '🍎', palavra: 'Maçã' },
        { letra: 'N', emoji: '☁️', palavra: 'Nuvem' }, { letra: 'O', emoji: '🐑', palavra: 'Ovelha' },
        { letra: 'P', emoji: '🐦', palavra: 'Pássaro' }, { letra: 'R', emoji: '🐭', palavra: 'Rato' },
        { letra: 'S', emoji: '☀️', palavra: 'Sol' }, { letra: 'T', emoji: '🐢', palavra: 'Tartaruga' },
        { letra: 'V', emoji: '🐄', palavra: 'Vaca' },
    ],
    vogais: [
        { letra: 'A', emoji: '🍍', dica: 'A de Abacaxi' },
        { letra: 'E', emoji: '🐘', dica: 'E de Elefante' },
        { letra: 'I', emoji: '🏝️', dica: 'I de Ilha' },
        { letra: 'O', emoji: '🐑', dica: 'O de Ovelha' },
        { letra: 'U', emoji: '🍇', dica: 'U de Uva' },
    ],
    numeros: [
        { n: 1, emoji: '🍎', itens: ['🍎'] },
        { n: 2, emoji: '⭐', itens: ['⭐', '⭐'] },
        { n: 3, emoji: '🐸', itens: ['🐸', '🐸', '🐸'] },
        { n: 4, emoji: '🌸', itens: ['🌸', '🌸', '🌸', '🌸'] },
        { n: 5, emoji: '🦁', itens: ['🦁', '🦁', '🦁', '🦁', '🦁'] },
        { n: 6, emoji: '🐟', itens: ['🐟', '🐟', '🐟', '🐟', '🐟', '🐟'] },
        { n: 7, emoji: '🍌', itens: ['🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌'] },
        { n: 8, emoji: '🌈', itens: ['🌈', '🌈', '🌈', '🌈', '🌈', '🌈', '🌈', '🌈'] },
        { n: 9, emoji: '🦋', itens: ['🦋', '🦋', '🦋', '🦋', '🦋', '🦋', '🦋', '🦋', '🦋'] },
        { n: 10, emoji: '🍓', itens: ['🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓'] },
    ],
    cores: [
        { nome: 'Vermelho', emoji: '🔴', hex: '#EF4444' },
        { nome: 'Azul', emoji: '🔵', hex: '#3B82F6' },
        { nome: 'Verde', emoji: '🟢', hex: '#10B981' },
        { nome: 'Amarelo', emoji: '🟡', hex: '#FACC15' },
        { nome: 'Rosa', emoji: '🩷', hex: '#EC4899' },
        { nome: 'Laranja', emoji: '🟠', hex: '#F97316' },
    ],
    formas: [
        { nome: 'Círculo', emoji: '⭕', svg: 'circle' },
        { nome: 'Triângulo', emoji: '🔺', svg: 'triangle' },
        { nome: 'Quadrado', emoji: '🟦', svg: 'square' },
        { nome: 'Coração', emoji: '❤️', svg: 'heart' },
        { nome: 'Estrela', emoji: '⭐', svg: 'star' },
    ],
    memoria: [
        { id: 1, emoji: '🐱' }, { id: 2, emoji: '🐶' }, { id: 3, emoji: '🐸' }, { id: 4, emoji: '🦄' },
        { id: 5, emoji: '🐨' }, { id: 6, emoji: '🐮' },
    ],
    itensContagem: {
        frutas: ['🍎', '🍊', '🍌', '🍓', '🍇', '🍍', '🍑', '🍒'],
        animais: ['🐱', '🐶', '🐸', '🦁', '🐘', '🦒', '🐧', '🐮'],
        flores: ['🌸', '🌻', '🌺', '🌷', '🌹', '🌼', '💐', '🌱'],
        comida: ['🍕', '🍔', '🍦', '🍩', '🧁', '🍭', '🍪', '🍫'],
        bolas: ['⚽', '🏀', '🎾', '🏐', '⚾', '🎱', '🏉', '🥎'],
    },
};
/* ══════════════════════════════════════
   DADOS DOS JOGOS — OLDER (7–8)
══════════════════════════════════════ */
const D_OLDER = {
    leitura: {
        palavras: [
            { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
            { t: 'tartaruga', emoji: '🐢' }, { t: 'pássaro', emoji: '🐦' }, { t: 'cogumelo', emoji: '🍄' },
            { t: 'floresta', emoji: '🌲' }, { t: 'sereia', emoji: '🧜' }, { t: 'chapéu', emoji: '🎩' },
        ],
        lacunas: [
            { frase: 'O sol nasce de ___.', certa: 'manhã', opcs: ['manhã', 'noite', 'tarde', 'chuva'] },
            { frase: 'A ___ voa no céu.', certa: 'borboleta', opcs: ['borboleta', 'pedra', 'mesa', 'banana'] },
            { frase: 'O ___ ladra forte.', certa: 'cão', opcs: ['cão', 'leão', 'peixe', 'livro'] },
            { frase: 'A menina come uma ___.', certa: 'maçã', opcs: ['maçã', 'cadeira', 'lápis', 'janela'] },
            { frase: 'O livro está na ___.', certa: 'mesa', opcs: ['mesa', 'nuvem', 'rio', 'floresta'] },
            { frase: 'A ___ brilha à noite.', certa: 'lua', opcs: ['lua', 'areia', 'chuva', 'vento'] },
            { frase: 'O ___ mora no mar.', certa: 'peixe', opcs: ['peixe', 'gato', 'lápis', 'chapéu'] },
            { frase: 'A criança bebe ___.', certa: 'água', opcs: ['água', 'pedra', 'areia', 'madeira'] },
        ],
    },
    soletrar: [
        { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
        { t: 'tartaruga', emoji: '🐢' }, { t: 'chapéu', emoji: '🎩' }, { t: 'pássaro', emoji: '🐦' },
        { t: 'floresta', emoji: '🌲' }, { t: 'cogumelo', emoji: '🍄' }, { t: 'sereia', emoji: '🧜' },
    ],
    matematica: {
        adicao: () => { const a = rand(1, 15), b = rand(1, 15); return { a, b, op: '+', res: a + b }; },
        subtracao: () => { const a = rand(5, 15), b = rand(1, a - 1); return { a, b, op: '-', res: a - b }; },
        mult: () => { const a = rand(2, 5), b = rand(2, 5); return { a, b, op: '×', res: a * b }; },
    },
    dias: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
    meses: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    diferente: [
        { grupo: ['🍎', '🍊', '🍌', '🚗'], certo: '🚗', dica: '3 frutas + 1 veículo' },
        { grupo: ['🐶', '🐱', '🐹', '📚'], certo: '📚', dica: '3 animais de estimação + 1 livro' },
        { grupo: ['✏️', '📏', '📐', '🎵'], certo: '🎵', dica: '3 materiais escolares + 1 nota musical' },
        { grupo: ['🔴', '🔵', '🟢', '⭐'], certo: '⭐', dica: '3 círculos coloridos + 1 estrela' },
        { grupo: ['🍕', '🍔', '🌮', '🎸'], certo: '🎸', dica: '3 comidas + 1 instrumento musical' },
        { grupo: ['⚽', '🏀', '🎾', '🎹'], certo: '🎹', dica: '3 bolas de desporto + 1 teclado' },
        { grupo: ['🌧️', '⛈️', '🌨️', '☀️'], certo: '☀️', dica: '3 tipos de chuva/frio + 1 sol' },
    ],
    memoria: [
        { id: 1, emoji: '🦁' }, { id: 2, emoji: '🐸' }, { id: 3, emoji: '🦊' }, { id: 4, emoji: '🐨' },
        { id: 5, emoji: '🐯' }, { id: 6, emoji: '🦄' }, { id: 7, emoji: '🐮' }, { id: 8, emoji: '🐧' },
    ],
};
/* ══════════════════════════════════════
   COMPONENTES BASE
══════════════════════════════════════ */
function ProgressBar({ valor, max, cor, h = 10 }) {
    const pct = Math.min(100, (valor / Math.max(max, 1)) * 100);
    return (React.createElement("div", { style: { background: 'rgba(0,0,0,.12)', borderRadius: 99, height: h, overflow: 'hidden' } },
        React.createElement("div", { style: { height: '100%', borderRadius: 99,
                background: `linear-gradient(90deg,${cor},${cor}bb)`,
                width: `${pct}%`, transition: 'width .55s cubic-bezier(.34,1.56,.64,1)',
                boxShadow: `0 0 8px ${cor}66` } })));
}
function Particulas({ ativo }) {
    if (!ativo)
        return null;
    return (React.createElement("div", { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999, overflow: 'hidden' } }, Array.from({ length: 20 }, (_, i) => (React.createElement("span", { key: i, style: { position: 'absolute',
            left: `${rand(5, 95)}%`, top: '65%', fontSize: '1.5rem',
            animation: `particleUp ${800 + rand(0, 500)}ms ease-out ${i * 55}ms both` } }, ['⭐', '🌟', '✨', '🎉', '💫', '🏆', '🌈'][i % 7])))));
}
function XpBurst({ val, show }) {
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
function ComboBadge({ count, faixa }) {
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
/* Feedback colorido */
function FbBox({ fb }) {
    if (!fb)
        return null;
    const ok = fb.tipo === 'certo';
    return (React.createElement("div", { style: { background: ok ? '#FFF7ED' : '#FEF2F2',
            border: `2px solid ${ok ? '#FED7AA' : '#FECACA'}`,
            borderRadius: 14, padding: '10px 16px', textAlign: 'center',
            fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.92rem',
            color: ok ? '#065F46' : '#991B1B', animation: 'popIn .3s ease' } }, fb.msg));
}
/* Botão de escolha adaptável */
function BotaoOp({ texto, onClick, disabled, correto, errado, neutro, cor, sombra, fontSize = '1rem', padding = '14px 10px' }) {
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
function Estrelas({ pontos, total }) {
    const pct = pontos / total;
    const n = pct >= .9 ? 3 : pct >= .6 ? 2 : pct >= .3 ? 1 : 0;
    return (React.createElement("div", { style: { display: 'flex', gap: 8, justifyContent: 'center', fontSize: '2.8rem' } }, [0, 1, 2].map(i => (React.createElement("span", { key: i, style: {
            filter: i < n ? 'drop-shadow(0 3px 8px rgba(245,158,11,.6))' : 'grayscale(1) opacity(.22)',
            animation: i < n ? `starPop .5s cubic-bezier(.34,1.56,.64,1) ${i * .18}s both` : 'none'
        } }, "\u2B50")))));
}
/* ══════════════════════════════════════
   ECRÃ RESULTADO (universal)
══════════════════════════════════════ */
function Resultado({ pontos, total, xpGanho, cor, sombra, faixa, onRepetir, onMenu }) {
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
/* Header do jogo (progressão) */
function GameHeader({ titulo, emoji, cor, sombra, idx, total, combo, faixa, onMenu }) {
    return (React.createElement("div", { style: { background: `linear-gradient(135deg,${cor},${sombra})`,
            padding: `${faixa === 'young' ? 14 : 12}px 14px ${faixa === 'young' ? 16 : 14}px`,
            flexShrink: 0, boxShadow: `0 6px 0 ${sombra}55` } },
        React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                React.createElement("button", { onClick: onMenu, style: { background: 'rgba(255,255,255,.22)', border: 'none',
                        borderRadius: 10, width: faixa === 'young' ? 36 : 32, height: faixa === 'young' ? 36 : 32,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', fontSize: faixa === 'young' ? '1.1rem' : '1rem', color: '#fff' } }, "\u2190"),
                React.createElement("span", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: faixa === 'young' ? '1.05rem' : '.95rem', color: '#fff' } },
                    emoji,
                    " ",
                    titulo)),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                combo >= 2 && React.createElement("span", { style: { background: 'rgba(255,255,255,.25)', borderRadius: 10,
                        padding: '2px 9px', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: faixa === 'young' ? '.9rem' : '.78rem', color: '#fff', display: 'inline-block',
                        animation: combo >= 3 ? 'comboPulse .45s ease-in-out infinite alternate' : undefined } },
                    "\uD83D\uDD25\u00D7",
                    combo),
                React.createElement("span", { style: { background: 'rgba(255,255,255,.2)', color: '#fff', borderRadius: 10,
                        padding: '2px 10px', fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        fontSize: faixa === 'young' ? '.85rem' : '.78rem' } },
                    idx + 1,
                    "/",
                    total))),
        React.createElement("div", { style: { background: 'rgba(0,0,0,.15)', borderRadius: 99, height: faixa === 'young' ? 10 : 8, overflow: 'hidden' } },
            React.createElement("div", { style: { height: '100%', borderRadius: 99, background: 'rgba(255,255,255,.85)',
                    width: `${(idx / total) * 100}%`, transition: 'width .5s cubic-bezier(.34,1.56,.64,1)' } }))));
}
/* ══════════════════════════════════════════════════════════════════
   JOGOS — FAIXA YOUNG (4–6 anos)
═══════════════════════════════════════════════════════════════════ */
/* JOGO Y1 — ABC */
function JogoABC_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.abc]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [opts, setOpts] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => {
        const it = pool[idx];
        if (!it)
            return;
        const outros = D_YOUNG.abc.filter(x => x.letra !== it.letra).map(x => x.letra);
        setOpts(shuffle([it.letra, ...shuffle(outros).slice(0, 2)])); // 3 opções para young
        setFb(null);
        setTimeout(() => falar(it.palavra, .7), 250);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === it.letra;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.letra} de ${it.palavra}!` : `❌ Era a letra ${it.letra}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF3E8', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Aprende o ABC", emoji: "\uD83D\uDD24", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 24px', display: 'flex', flexDirection: 'column', gap: 14 } },
            React.createElement("div", { style: { textAlign: 'center', padding: '8px 0' } },
                React.createElement("div", { style: { fontSize: '6.5rem', lineHeight: 1, marginBottom: 8,
                        animation: 'mascotBreathe 3s ease-in-out infinite',
                        filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.15))' } }, it.emoji),
                React.createElement("button", { onClick: () => falar(it.palavra, .7), style: {
                        background: F.light, border: 'none', borderRadius: 14,
                        padding: '8px 20px', fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                        fontSize: '1rem', color: F.sombra, cursor: 'pointer',
                        boxShadow: `0 4px 0 ${F.cor}33`
                    } },
                    "\uD83D\uDD0A ",
                    it.palavra)),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Qual \u00E9 a letra desta palavra? \uD83D\uDC47"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: fb && op === it.letra, errado: (fb === null || fb === void 0 ? void 0 : fb.tipo) === 'errado' && op !== it.letra && false, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '2rem', padding: '18px 8px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO Y2 — Vogais */
function JogoVogais_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.vogais]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => { var _a; return falar((_a = pool[idx]) === null || _a === void 0 ? void 0 : _a.letra, .65); }, 200); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const todasVogais = ['A', 'E', 'I', 'O', 'U'];
    const opts = shuffle(todasVogais);
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === it.letra;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.dica}!` : `❌ Era a vogal ${it.letra}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#EDE9FE', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Vogais", emoji: "\uD83D\uDD35", cor: "#8B5CF6", sombra: "#5B21B6", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontSize: '8rem', lineHeight: 1, marginBottom: 8,
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, it.emoji),
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.05rem', color: '#5B21B6' } }, it.dica)),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Qual \u00E9 a vogal? \uD83D\uDC47"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 } }, opts.map(op => (React.createElement("button", { key: op, disabled: !!fb, onClick: () => resp(op), style: {
                    padding: '18px 4px', borderRadius: 16, border: 'none', cursor: fb ? 'default' : 'pointer',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.9rem',
                    background: fb && op === it.letra ? '#8B5CF6' : fb && op !== it.letra ? '#F3F4F6' : 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
                    color: fb && op === it.letra ? '#fff' : fb && op !== it.letra ? '#CBD5E1' : '#fff',
                    boxShadow: fb ? 'none' : '0 5px 0 #5B21B6',
                    transition: 'all .2s',
                    animation: fb && op === it.letra ? 'correctPop .35s ease' : 'none',
                } }, op)))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO Y3 — Jacaré Guloso (grupos visuais de emojis) */
const JACARE_TEMAS = [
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
/* ── Gerador de pool de 10 rodadas sem repetição de pares ── */
function gerarPoolJacare(n = 10) {
    const temasShuffle = shuffle([...JACARE_TEMAS]);
    const pool = [];
    // todos os pares possíveis (a,b) com a≠b, 1≤a,b≤5
    const pares = [];
    for (let a = 1; a <= 5; a++)
        for (let b = 1; b <= 5; b++)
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
function GrupoEmoji({ count, emoji, pulse, shake }) {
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
/* Ecrã de instrução com áudio */
function JacareIntro({ onIniciar }) {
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
function JogoNumeros_Young({ onFim, onXp, faixa }) {
    const TOTAL = 10;
    const [intro, setIntro] = useState(true);
    const [pool, setPool] = useState(() => gerarPoolJacare(TOTAL));
    const [rodada, setRodada] = useState(0);
    const [resposta, setResposta] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    const reiniciar = () => {
        setPool(gerarPoolJacare(TOTAL)); // novo pool → pares diferentes
        setPts(0);
        setCombo(0);
        setRodada(0);
        setDone(false);
        setResposta(null);
        setIntro(false);
    };
    const avancar = () => {
        const pr = rodada + 1;
        if (pr >= TOTAL)
            setDone(true);
        else {
            setRodada(pr);
            setResposta(null);
        }
    };
    const responder = (lado) => {
        if (resposta !== null)
            return;
        setResposta(lado);
        const desafio = pool[rodada];
        const qtd = lado === 'esq' ? desafio.esq : desafio.dir;
        const ok = qtd === desafio.maior;
        if (ok) {
            Som.acerto();
            if (navigator.vibrate)
                navigator.vibrate(50);
            confetti({ particleCount: 65, spread: 55, origin: { y: .72 } });
            Mascote.acerto();
            falar(`${desafio.maior} ${desafio.tema.nome}!`, .8);
            const nc = combo + 1;
            setCombo(nc);
            setPts(p => p + 1);
            onXp(12);
            if (nc >= 3) {
                Som.combo(nc);
                Mascote.combo(nc);
            }
        }
        else {
            Som.erro();
            if (navigator.vibrate)
                navigator.vibrate([80, 40, 80]);
            Mascote.erro();
            setCombo(0);
        }
        setTimeout(avancar, ok ? 1400 : 1700);
    };
    if (intro)
        return React.createElement(JacareIntro, { onIniciar: () => setIntro(false) });
    if (done)
        return (React.createElement(Resultado, { pontos: pts, total: TOTAL, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: reiniciar, onMenu: onFim }));
    const { tema, esq, dir, maior } = pool[rodada];
    const maiorEsq = esq === maior;
    const acertou = resposta && ((resposta === 'esq' && esq === maior) || (resposta === 'dir' && dir === maior));
    const estiloLado = (lado, qtd) => {
        if (!resposta)
            return { bg: '#FFFDE7', borda: '#FDE68A', sombra: '0 6px 0 #F59E0B44' };
        if (qtd === maior)
            return { bg: '#DCFCE7', borda: '#16A34A', sombra: '0 6px 0 #15803D55' };
        return { bg: '#FEE2E2', borda: '#DC2626', sombra: 'none' };
    };
    const eE = estiloLado('esq', esq);
    const eD = estiloLado('dir', dir);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFFBEB', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Jacar\u00E9 Guloso", emoji: "\uD83D\uDC0A", cor: "#F59E0B", sombra: "#B45309", idx: rodada, total: TOTAL, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', padding: '10px 12px 12px', gap: 8, overflow: 'hidden' } },
            React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                    color: '#92400E', textAlign: 'center', margin: 0, lineHeight: 1.3 } },
                "Toca no grupo com ",
                React.createElement("span", { style: { color: '#D97706' } },
                    "mais ",
                    tema.nome,
                    "!"),
                " \uD83D\uDC0A"),
            React.createElement("div", { style: { flex: 1, display: 'flex', alignItems: 'stretch', gap: 8, minHeight: 0 } },
                React.createElement("button", { onClick: () => responder('esq'), disabled: !!resposta, style: {
                        flex: 1, borderRadius: 22, border: `3px solid ${eE.borda}`,
                        background: eE.bg, cursor: resposta ? 'default' : 'pointer',
                        boxShadow: eE.sombra,
                        transform: resposta === 'esq' && esq !== maior ? 'translateY(4px)' : 'none',
                        transition: 'all .18s',
                        animation: resposta && esq === maior ? 'correctPop .4s ease' : resposta === 'esq' && esq !== maior ? 'shake .35s ease' : 'none',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '10px 6px',
                    } },
                    React.createElement(GrupoEmoji, { count: esq, emoji: tema.emoji, pulse: !resposta, shake: resposta === 'esq' && esq !== maior }),
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem',
                            color: resposta && esq === maior ? '#15803D' : resposta && resposta === 'esq' ? '#DC2626' : '#B45309',
                            marginTop: 4 } }, esq)),
                React.createElement("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', gap: 4, flexShrink: 0, width: 44 } },
                    React.createElement("div", { style: {
                            fontSize: '2.2rem',
                            transform: resposta ? (maiorEsq ? 'rotate(-12deg)' : 'scaleX(-1) rotate(-12deg)') : 'none',
                            transition: 'transform .3s cubic-bezier(.34,1.56,.64,1)',
                            filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.25))',
                        } }, "\uD83D\uDC0A"),
                    React.createElement("div", { style: { fontFamily: "'Nunito',sans-serif", fontWeight: 900,
                            fontSize: '.6rem', color: '#B45309', textAlign: 'center', lineHeight: 1.2 } }, resposta ? (maiorEsq ? '←' : '→') : 'VS')),
                React.createElement("button", { onClick: () => responder('dir'), disabled: !!resposta, style: {
                        flex: 1, borderRadius: 22, border: `3px solid ${eD.borda}`,
                        background: eD.bg, cursor: resposta ? 'default' : 'pointer',
                        boxShadow: eD.sombra,
                        transform: resposta === 'dir' && dir !== maior ? 'translateY(4px)' : 'none',
                        transition: 'all .18s',
                        animation: resposta && dir === maior ? 'correctPop .4s ease' : resposta === 'dir' && dir !== maior ? 'shake .35s ease' : 'none',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '10px 6px',
                    } },
                    React.createElement(GrupoEmoji, { count: dir, emoji: tema.emoji, pulse: !resposta, shake: resposta === 'dir' && dir !== maior }),
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.6rem',
                            color: resposta && dir === maior ? '#15803D' : resposta && resposta === 'dir' ? '#DC2626' : '#B45309',
                            marginTop: 4 } }, dir))),
            resposta && (React.createElement("div", { style: {
                    background: acertou ? '#FFF7ED' : '#FEF2F2',
                    border: `2px solid ${acertou ? '#FED7AA' : '#FECACA'}`,
                    borderRadius: 14, padding: '9px 14px', textAlign: 'center',
                    fontFamily: "'Nunito',sans-serif", fontWeight: 800, fontSize: '.88rem',
                    color: acertou ? '#065F46' : '#991B1B',
                    animation: 'popIn .3s ease',
                } }, acertou
                ? `🌟 Correcto! ${maior} ${tema.nome} é mais!`
                : `❌ O jacaré queria os ${maior} ${tema.nome}!`)))));
}
/* JOGO Y4 — Cores */
function JogoCores_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.cores]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => falar(`Que cor é esta?`, .75), 200); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const erradas = shuffle(D_YOUNG.cores.filter(c => c.nome !== it.nome)).slice(0, 2);
    const opts = shuffle([it, ...erradas]);
    const resp = (op) => {
        if (fb)
            return;
        const ok = op.nome === it.nome;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.nome}! Correcto!` : `❌ Era ${it.nome}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Cores", emoji: "\uD83C\uDFA8", cor: "#EF4444", sombra: "#991B1B", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem',
                    color: '#6B7280', textAlign: 'center' } }, "Que cor \u00E9 esta? \uD83C\uDFA8"),
            React.createElement("div", { style: { display: 'flex', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 150, height: 150, borderRadius: '50%', background: it.hex,
                        boxShadow: `0 12px 0 ${it.hex}88,0 16px 40px ${it.hex}55`,
                        animation: 'mascotBreathe 3s ease-in-out infinite',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '4rem' } }, it.emoji)),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement("button", { key: op.nome, disabled: !!fb, onClick: () => resp(op), style: {
                    background: fb && op.nome === it.nome ? it.hex : fb ? '#F1F5F9' : '#fff',
                    border: `3px solid ${fb && op.nome === it.nome ? it.hex : '#E2E8F0'}`,
                    borderRadius: 16, padding: '16px 6px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                    color: fb && op.nome === it.nome ? '#fff' : '#1C1917',
                    cursor: fb ? 'default' : 'pointer',
                    boxShadow: fb ? 'none' : '0 5px 0 #E2E8F0', transition: 'all .2s', textAlign: 'center',
                    animation: fb && op.nome === it.nome ? 'correctPop .35s ease' : 'none',
                } },
                React.createElement("div", { style: { fontSize: '1.8rem', marginBottom: 4 } }, op.emoji),
                op.nome)))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO Y5 — Formas Geométricas */
function JogoFormas_Young({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_YOUNG.formas]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setTimeout(() => falar(`Que forma é esta?`, .75), 200); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 10 + combo * 4, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const erradas = shuffle(D_YOUNG.formas.filter(f => f.nome !== it.nome)).slice(0, 2);
    const opts = shuffle([it, ...erradas]);
    const svgForma = (svg, cor = '#6366F1') => {
        if (svg === 'circle')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("circle", { cx: "50", cy: "50", r: "42", fill: cor }));
        if (svg === 'triangle')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("polygon", { points: "50,8 95,92 5,92", fill: cor }));
        if (svg === 'square')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("rect", { x: "8", y: "8", width: "84", height: "84", rx: "8", fill: cor }));
        if (svg === 'heart')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("path", { d: "M50,85 C20,65 5,48 5,32 A22,22,0,0,1,50,22 A22,22,0,0,1,95,32 C95,48 80,65 50,85Z", fill: cor }));
        if (svg === 'star')
            return React.createElement("svg", { viewBox: "0 0 100 100", style: { width: '100%', height: '100%' } },
                React.createElement("polygon", { points: "50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35", fill: cor }));
        return React.createElement("span", { style: { fontSize: '3.5rem' } }, it.emoji);
    };
    const resp = (op) => {
        if (fb)
            return;
        const ok = op.nome === it.nome;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${it.nome}! Correcto!` : `❌ Era ${it.nome}!` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(10);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Formas", emoji: "\uD83D\uDD3A", cor: "#F97316", sombra: "#C2410C", idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem',
                    color: '#064E3B', textAlign: 'center' } }, "Que forma \u00E9 esta? \uD83D\uDD3A"),
            React.createElement("div", { style: { display: 'flex', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 150, height: 150,
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, svgForma(it.svg, '#F97316'))),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, opts.map(op => (React.createElement("button", { key: op.nome, disabled: !!fb, onClick: () => resp(op), style: {
                    background: fb && op.nome === it.nome ? '#F97316' : fb ? '#F1F5F9' : '#fff',
                    border: `3px solid ${fb && op.nome === it.nome ? '#F97316' : '#E2E8F0'}`,
                    borderRadius: 16, padding: '16px 6px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
                    color: fb && op.nome === it.nome ? '#fff' : '#1C1917',
                    cursor: fb ? 'default' : 'pointer',
                    boxShadow: fb ? 'none' : '0 5px 0 #E2E8F0', transition: 'all .2s', textAlign: 'center',
                    animation: fb && op.nome === it.nome ? 'correctPop .35s ease' : 'none',
                } },
                React.createElement("div", { style: { fontSize: '1.8rem', marginBottom: 4 } }, op.emoji),
                op.nome)))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO Y6 — Memória Young (6 pares, grade 4×3) */
function JogoMemoria_Young({ onFim, onXp, faixa }) {
    const pares = shuffle([...D_YOUNG.memoria, ...D_YOUNG.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })));
    const [cartas, setCartas] = useState(pares);
    const [sel, setSel] = useState([]);
    const [bloq, setBloq] = useState(false);
    const [found, setFound] = useState(0);
    const [tent, setTent] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    const total = D_YOUNG.memoria.length;
    const virar = (uid) => {
        if (bloq || cartas.find(c => c.uid === uid).virado || cartas.find(c => c.uid === uid).encontrado)
            return;
        Som.virar();
        const nsel = [...sel, uid];
        setCartas(cs => cs.map(c => c.uid === uid ? Object.assign(Object.assign({}, c), { virado: true }) : c));
        setSel(nsel);
        if (nsel.length === 2) {
            setBloq(true);
            setTent(t => t + 1);
            const [a, b] = nsel.map(uid => cartas.find(c => c.uid === uid));
            if (a.id === b.id) {
                setTimeout(() => {
                    Som.par();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { encontrado: true }) : c));
                    setSel([]);
                    setBloq(false);
                    const nf = found + 1;
                    setFound(nf);
                    onXp(8);
                    if (nf === total)
                        setDone(true);
                }, 500);
            }
            else {
                setTimeout(() => {
                    Som.erro();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { virado: false }) : c));
                    setSel([]);
                    setBloq(false);
                }, 900);
            }
        }
    };
    const stars = tent <= total + 2 ? 3 : tent <= total + 5 ? 2 : 1;
    if (done)
        return React.createElement(Resultado, { pontos: stars, total: 3, xpGanho: found * 8, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setCartas(shuffle([...D_YOUNG.memoria, ...D_YOUNG.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })))); setSel([]); setBloq(false); setFound(0); setTent(0); setDone(false); }, onMenu: onFim });
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: F.light, overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Mem\u00F3ria", emoji: "\uD83E\uDDE0", cor: F.cor, sombra: F.sombra, idx: found, total: total, combo: 0, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 12px' } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                    color: F.sombra, textAlign: 'center', marginBottom: 12 } },
                "Encontra os pares! \uD83E\uDDE9 Tentativas: ",
                tent),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 } }, cartas.map(c => (React.createElement("button", { key: c.uid, onClick: () => virar(c.uid), style: { aspectRatio: '1', borderRadius: 16, border: 'none', cursor: 'pointer',
                    background: c.encontrado ? '#FFF7ED' : c.virado ? '#fff' : `linear-gradient(135deg,${F.cor},${F.sombra})`,
                    boxShadow: c.encontrado ? '0 3px 0 #FED7AA' : c.virado ? '0 4px 0 #E2E8F0' : `0 5px 0 ${F.sombra}`,
                    fontSize: c.virado || c.encontrado ? '2.2rem' : '1.8rem',
                    transition: 'all .3s cubic-bezier(.34,1.56,.64,1)',
                    transform: c.virado || c.encontrado ? 'scale(1.07)' : 'scale(1)' } }, c.virado || c.encontrado ? c.emoji : '❓')))))));
}
/* ═══════════════════════════════════════════════════════════════
   JOGOS — FAIXA OLDER (7–8 anos)
═══════════════════════════════════════════════════════════════ */
/* JOGO O1 — Soletrar */
function JogoSoletrar_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.soletrar]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [resp, setResp] = useState([]);
    const [dis, setDis] = useState([]);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [letras, setLetras] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => {
        const it = pool[idx];
        if (!it)
            return;
        setLetras(shuffle(it.t.split('')));
        setResp([]);
        setDis([]);
        setFb(null);
        setTimeout(() => falar(it.t, .75), 300);
    }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 15 + combo * 6, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const it = pool[idx];
    const tap = (l, i) => {
        if (dis.includes(i) || fb)
            return;
        const nr = [...resp, l], nd = [...dis, i];
        setResp(nr);
        setDis(nd);
        if (nr.length === it.t.length) {
            const ok = nr.join('') === it.t;
            setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 Perfeito! "${it.t}"!` : `❌ Era "${it.t}"` });
            if (ok) {
                setPts(p => p + 1);
                setCombo(c => c + 1);
                onXp(15);
            }
            else
                setCombo(0);
            setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1800);
        }
    };
    const apagar = () => { if (!resp.length || fb)
        return; setResp(r => r.slice(0, -1)); setDis(d => d.slice(0, -1)); };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#F0F9FF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Soletrar", emoji: "\uD83D\uDD21", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 14px 24px', display: 'flex', flexDirection: 'column', gap: 12 } },
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontSize: '4rem', marginBottom: 6 } }, it.emoji),
                React.createElement("button", { onClick: () => falar(it.t, .7), style: {
                        background: '#E0F2FE', border: 'none', borderRadius: 12, padding: '6px 16px',
                        fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem',
                        color: '#0369A1', cursor: 'pointer'
                    } }, "\uD83D\uDD0A Ouvir palavra")),
            React.createElement("div", { style: { minHeight: 54, background: '#F0F9FF', borderRadius: 14,
                    border: '2.5px solid #BAE6FD', padding: '10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: 4, flexWrap: 'wrap', boxShadow: '0 4px 0 #BAE6FD' } }, resp.length === 0
                ? React.createElement("span", { style: { color: '#94A3B8', fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem' } }, "Toca nas letras abaixo\u2026")
                : resp.map((l, i) => (React.createElement("span", { key: i, style: { width: 38, height: 42, display: 'inline-flex', alignItems: 'center',
                        justifyContent: 'center', borderRadius: 10,
                        background: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : '#0EA5E9',
                        color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.2rem',
                        boxShadow: fb ? 'none' : '0 3px 0 #0174A8', transition: 'background .3s' } }, l.toUpperCase())))),
            React.createElement("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center' } }, letras.map((l, i) => (React.createElement("button", { key: i, disabled: dis.includes(i) || !!fb, onClick: () => tap(l, i), style: { width: 44, height: 44, borderRadius: 12,
                    background: dis.includes(i) ? '#F1F5F9' : '#fff',
                    border: `2.5px solid ${dis.includes(i) ? '#E2E8F0' : '#0EA5E9'}`,
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.15rem',
                    color: dis.includes(i) ? '#CBD5E1' : '#0EA5E9', cursor: dis.includes(i) ? 'not-allowed' : 'pointer',
                    boxShadow: dis.includes(i) ? 'none' : '0 4px 0 #BAE6FD' } }, l.toUpperCase())))),
            resp.length > 0 && !fb && (React.createElement("button", { onClick: apagar, style: { alignSelf: 'center', background: 'none',
                    border: '2px solid #FECACA', borderRadius: 10, padding: '6px 16px',
                    color: '#EF4444', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.8rem', cursor: 'pointer' } }, "\u232B Apagar")),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO O2 — Lacuna na Frase */
function JogoLacuna_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.leitura.lacunas]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [escolha, setEscolha] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); setEscolha(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pool[idx];
    const partes = ex.frase.split('___');
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.certa;
        setEscolha(op);
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? '🌟 Correcto! Muito bem!' : ` ❌ Era: "${ex.certa}"` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#EEF2FF', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Completa a Frase", emoji: "\uD83D\uDCDD", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '16px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { background: '#E0E7FF', borderRadius: 18, border: '2.5px solid #C7D2FE',
                    padding: '22px 20px', textAlign: 'center', boxShadow: '0 6px 0 #C7D2FE55' } },
                React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.85rem',
                        color: '#4338CA', marginBottom: 12 } }, "Escolhe a palavra que falta"),
                React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.4rem',
                        color: '#1C1917', lineHeight: 1.8 } },
                    partes[0],
                    React.createElement("span", { style: { display: 'inline-block', minWidth: 90,
                            borderBottom: `3px solid ${fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor}`,
                            margin: '0 6px', color: fb ? (fb.tipo === 'certo' ? '#F97316' : '#EF4444') : F.cor,
                            transition: 'color .3s,border-color .3s' } }, escolha || '___'),
                    partes[1])),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, ex.opcs.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: fb && op === ex.certa, errado: (fb === null || fb === void 0 ? void 0 : fb.tipo) === 'errado' && op === escolha && op !== ex.certa, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '1.1rem', padding: '20px 10px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}
/* ══════════════════════════════════════
   JOGO O3 — Matemática · O Jacaré Guloso
   Níveis: 1-10 · 10-100 · 100-1000
══════════════════════════════════════ */
/* Configuração dos níveis de dificuldade */
const NIVEIS_JACARE = [
    { id: 1, label: 'Nível 1', intervalo: '1 – 10', min: 1, max: 10, emoji: '🌱', cor: '#F97316', sombra: '#C2410C', desc: 'Números de 1 a 10', xpBase: 10 },
    { id: 2, label: 'Nível 2', intervalo: '10 – 100', min: 10, max: 100, emoji: '🔥', cor: '#F59E0B', sombra: '#B45309', desc: 'Números de 10 a 100', xpBase: 14 },
    { id: 3, label: 'Nível 3', intervalo: '100 – 1000', min: 100, max: 1000, emoji: '🏆', cor: '#6366F1', sombra: '#3730A3', desc: 'Números de 100 a 1000', xpBase: 18 },
];
/* Ecrã de seleção de nível */
function JacareSeletor({ faixa, onNivel, onFim }) {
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
/* Jogo do Jacaré para um nível específico */
function JacareJogo({ nivel, faixa, onFim, onXp, onVoltarNiveis }) {
    const TOTAL_RODADAS = 10;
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
            setCombo(0);
            if (navigator.vibrate)
                navigator.vibrate([100, 50, 100]);
        }
        setTimeout(() => {
            const prox = idxRef.current + 1;
            if (prox >= TOTAL_RODADAS) {
                setDone(true);
            }
            else {
                idxRef.current = prox;
                setIdx(prox);
                setRodada(pares[prox]);
                setFb(null);
                setEscolha(null);
            }
        }, 1000);
    };
    const reiniciar = () => {
        const novosPares = gerarTodosPares();
        idxRef.current = 0;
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
        React.createElement(GameHeader, { titulo: `Jacaré · ${nivel.intervalo}`, emoji: "\uD83D\uDC0A", cor: nivel.cor, sombra: nivel.sombra, idx: idx, total: TOTAL_RODADAS, combo: combo, faixa: faixa, onMenu: onVoltarNiveis }),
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
/* Componente raiz do jogo — gere seletor ↔ jogo */
function JogoMat_Older({ onFim, onXp, faixa }) {
    const [nivelEscolhido, setNivelEscolhido] = useState(null);
    if (!nivelEscolhido)
        return (React.createElement(JacareSeletor, { faixa: faixa, onNivel: setNivelEscolhido, onFim: onFim }));
    return (React.createElement(JacareJogo, { nivel: nivelEscolhido, faixa: faixa, onFim: onFim, onXp: onXp, onVoltarNiveis: () => setNivelEscolhido(null) }));
}
/* JOGO O4 — Calendário (Dias + Meses) */
function JogoCalendario_Older({ onFim, onXp, faixa }) {
    const modo = Math.random() > .5 ? 'dias' : 'meses';
    const lista = modo === 'dias' ? D_OLDER.dias : D_OLDER.meses;
    const pergs = shuffle(lista.map((d, i) => ({
        resp: d, pos: i + 1,
        perg: modo === 'dias' ? `Qual é o ${i + 1}º dia da semana?` : `Qual é o ${i + 1}º mês do ano?`,
        opcs: shuffle([d, ...shuffle(lista.filter(x => x !== d)).slice(0, 3)]),
    }))).slice(0, 5);
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    useEffect(() => { setFb(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pergs.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pergs[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.resp;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 Correcto! ${ex.resp}!` : `❌ Era ${ex.resp}` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pergs.length ? setDone(true) : setIdx(prev => prev + 1); }, 1600);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FFF7ED', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: modo === 'dias' ? 'Dias da Semana' : 'Meses do Ano', emoji: "\uD83D\uDCC5", cor: F.cor, sombra: F.sombra, idx: idx, total: pergs.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 } },
            React.createElement("div", { style: { display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' } }, lista.slice(0, modo === 'dias' ? 7 : 12).map((d, i) => (React.createElement("div", { key: d, style: { textAlign: 'center', padding: '5px 4px', borderRadius: 10,
                    minWidth: modo === 'dias' ? 34 : 28,
                    background: i + 1 === ex.pos ? F.cor : '#F1F5F9',
                    border: `2px solid ${i + 1 === ex.pos ? F.sombra : '#E2E8F0'}`, transition: 'all .3s' } },
                React.createElement("div", { style: { fontSize: '.55rem', fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        color: i + 1 === ex.pos ? '#fff' : '#94A3B8' } }, d.slice(0, 3)),
                React.createElement("div", { style: { fontSize: '.7rem', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        color: i + 1 === ex.pos ? '#fff' : '#CBD5E1' } }, i + 1))))),
            React.createElement("div", { style: { background: '#FED7AA', borderRadius: 18, border: '2.5px solid #FDBA74',
                    padding: '20px 18px', textAlign: 'center', boxShadow: '0 5px 0 #FDBA7455' } },
                React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.25rem', color: '#1C1917', margin: 0 } }, ex.perg)),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, ex.opcs.map(op => (React.createElement(BotaoOp, { key: op, texto: op, correto: !!fb && op === ex.resp, errado: !!fb && fb.tipo === 'errado' && op !== ex.resp, neutro: !fb, cor: F.cor, sombra: F.sombra, fontSize: '1rem', padding: '18px 8px', disabled: !!fb, onClick: () => resp(op) })))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO O5 — Qual é o Diferente */
function JogoDiferente_Older({ onFim, onXp, faixa }) {
    const [pool] = useState(() => shuffle([...D_OLDER.diferente]).slice(0, 5));
    const [idx, setIdx] = useState(0);
    const [fb, setFb] = useState(null);
    const [pts, setPts] = useState(0);
    const [combo, setCombo] = useState(0);
    const [done, setDone] = useState(false);
    const [shuf, setShuf] = useState([]);
    const F = FAIXAS[faixa];
    useEffect(() => { var _a; setShuf(shuffle(((_a = pool[idx]) === null || _a === void 0 ? void 0 : _a.grupo) || [])); setFb(null); }, [idx]);
    if (done)
        return React.createElement(Resultado, { pontos: pts, total: pool.length, xpGanho: pts * 12 + combo * 5, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setIdx(0); setPts(0); setCombo(0); setDone(false); }, onMenu: onFim });
    const ex = pool[idx];
    const resp = (op) => {
        if (fb)
            return;
        const ok = op === ex.certo;
        setFb({ tipo: ok ? 'certo' : 'errado', msg: ok ? `🌟 ${ex.certo} é o intruso! ${ex.dica}` : `❌ Era: ${ex.certo}` });
        if (ok) {
            setPts(p => p + 1);
            setCombo(c => c + 1);
            onXp(12);
        }
        else
            setCombo(0);
        setTimeout(() => { idx + 1 >= pool.length ? setDone(true) : setIdx(prev => prev + 1); }, 1700);
    };
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#FEF2F2', overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "O Intruso", emoji: "\uD83D\uDD0D", cor: F.cor, sombra: F.sombra, idx: idx, total: pool.length, combo: combo, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '14px 12px 24px', display: 'flex', flexDirection: 'column', gap: 12 } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.92rem',
                    color: '#991B1B', textAlign: 'center' } }, "Toca no que n\u00E3o pertence ao grupo!"),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } }, shuf.map((item, i) => (React.createElement("button", { key: i, disabled: !!fb, onClick: () => resp(item), style: {
                    background: fb && item === ex.certo ? '#FFF7ED' : fb ? '#FFF1F2' : '#fff',
                    border: `3px solid ${fb && item === ex.certo ? '#F97316' : fb ? '#FECACA' : '#E2E8F0'}`,
                    borderRadius: 20, padding: '20px 10px', cursor: fb ? 'default' : 'pointer',
                    boxShadow: fb ? 'none' : '0 6px 0 #E2E8F0', transition: 'all .25s',
                    fontSize: '3rem', textAlign: 'center',
                    transform: fb && item === ex.certo ? 'scale(1.08)' : 'scale(1)',
                    animation: fb && item === ex.certo ? 'correctPop .4s ease' : 'none',
                } },
                item,
                fb && item === ex.certo && (React.createElement("div", { style: { fontSize: '.65rem', fontFamily: 'Nunito,sans-serif',
                        fontWeight: 900, color: '#F97316', marginTop: 4 } }, "\u2713 Intruso!")))))),
            React.createElement(FbBox, { fb: fb }))));
}
/* JOGO O6 — Memória Older (8 pares) */
function JogoMemoria_Older({ onFim, onXp, faixa }) {
    const pares = shuffle([...D_OLDER.memoria, ...D_OLDER.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })));
    const [cartas, setCartas] = useState(pares);
    const [sel, setSel] = useState([]);
    const [bloq, setBloq] = useState(false);
    const [found, setFound] = useState(0);
    const [tent, setTent] = useState(0);
    const [done, setDone] = useState(false);
    const F = FAIXAS[faixa];
    const total = D_OLDER.memoria.length;
    const virar = (uid) => {
        if (bloq || cartas.find(c => c.uid === uid).virado || cartas.find(c => c.uid === uid).encontrado)
            return;
        Som.virar();
        const nsel = [...sel, uid];
        setCartas(cs => cs.map(c => c.uid === uid ? Object.assign(Object.assign({}, c), { virado: true }) : c));
        setSel(nsel);
        if (nsel.length === 2) {
            setBloq(true);
            setTent(t => t + 1);
            const [a, b] = nsel.map(uid => cartas.find(c => c.uid === uid));
            if (a.id === b.id) {
                setTimeout(() => {
                    Som.par();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { encontrado: true }) : c));
                    setSel([]);
                    setBloq(false);
                    const nf = found + 1;
                    setFound(nf);
                    onXp(10);
                    if (nf === total)
                        setDone(true);
                }, 500);
            }
            else {
                setTimeout(() => {
                    Som.erro();
                    setCartas(cs => cs.map(c => nsel.includes(c.uid) ? Object.assign(Object.assign({}, c), { virado: false }) : c));
                    setSel([]);
                    setBloq(false);
                }, 900);
            }
        }
    };
    const stars = tent <= total + 3 ? 3 : tent <= total + 6 ? 2 : 1;
    if (done)
        return React.createElement(Resultado, { pontos: stars, total: 3, xpGanho: found * 10, cor: F.cor, sombra: F.sombra, faixa: faixa, onRepetir: () => { setCartas(shuffle([...D_OLDER.memoria, ...D_OLDER.memoria]).map((c, i) => (Object.assign(Object.assign({}, c), { uid: i, virado: false, encontrado: false })))); setSel([]); setBloq(false); setFound(0); setTent(0); setDone(false); }, onMenu: onFim });
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', background: F.light, overflow: 'hidden' } },
        React.createElement(GameHeader, { titulo: "Mem\u00F3ria", emoji: "\uD83E\uDDE0", cor: F.cor, sombra: F.sombra, idx: found, total: total, combo: 0, faixa: faixa, onMenu: onFim }),
        React.createElement("div", { style: { flex: 1, overflowY: 'auto', padding: '12px 10px' } },
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.85rem',
                    color: F.sombra, textAlign: 'center', marginBottom: 10 } },
                "Encontra os 8 pares! Tentativas: ",
                tent),
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 7 } }, cartas.map(c => (React.createElement("button", { key: c.uid, onClick: () => virar(c.uid), style: { aspectRatio: '1', borderRadius: 14, border: 'none', cursor: 'pointer',
                    background: c.encontrado ? '#FFF7ED' : c.virado ? '#fff' : `linear-gradient(135deg,${F.cor},${F.sombra})`,
                    boxShadow: c.encontrado ? '0 3px 0 #FED7AA' : c.virado ? '0 4px 0 #E2E8F0' : `0 4px 0 ${F.sombra}`,
                    fontSize: c.virado || c.encontrado ? '1.8rem' : '1.4rem',
                    transition: 'all .3s cubic-bezier(.34,1.56,.64,1)',
                    transform: c.virado || c.encontrado ? 'scale(1.06)' : 'scale(1)' } }, c.virado || c.encontrado ? c.emoji : '❓')))))));
}
/* ═══════════════════════════════════════════════════════════════
   MENU DE MUNDO (atividade do mundo selecionado)
═══════════════════════════════════════════════════════════════ */
function MenuMundo({ mundo, onJogo, onVoltar, estrelas, faixa }) {
    const F = FAIXAS[faixa];
    /* mapa de detalhes por id de jogo */
    const detalhes = {
        /* young */
        abc: { nome: 'Aprende o ABC', emoji: '🔤', desc: 'Aprende as letras e os seus sons', dica: 'Toca na letra correcta!' },
        vogais: { nome: 'As Vogais', emoji: '🔵', desc: 'Treina as 5 vogais: A · E · I · O · U', dica: 'Ouve e escolhe a vogal certa!' },
        numeros: { nome: 'Números 1–10', emoji: '🔢', desc: 'Conta os objectos e escolhe o número', dica: 'Conta com cuidado!' },
        cores: { nome: 'Cores', emoji: '🎨', desc: 'Aprende os nomes das cores', dica: 'Que cor é esta?' },
        formas: { nome: 'Formas', emoji: '🔺', desc: 'Identifica as formas geométricas', dica: 'Círculo, quadrado ou triângulo?' },
        memoria: { nome: 'Jogo da Memória', emoji: '🧠', desc: 'Encontra os pares de emojis iguais', dica: 'Treina a tua memória!' },
        /* older */
        leitura: { nome: 'Leitura', emoji: '📖', desc: 'Completa as frases com a palavra certa', dica: 'Lê com atenção!' },
        soletrar: { nome: 'Soletrar', emoji: '🔡', desc: 'Ordena as letras para formar a palavra', dica: 'Arrasta as letras na ordem certa!' },
        matematica: { nome: 'O Jacaré Guloso', emoji: '🐊', desc: 'Escolhe o número maior — o jacaré quer comer!', dica: 'O jacaré come sempre o maior!' },
        calendario: { nome: 'Calendário', emoji: '📅', desc: 'Aprende os dias da semana e os meses', dica: 'Qual é o dia ou mês correcto?' },
        diferente: { nome: 'O Intruso', emoji: '🔍', desc: 'Encontra o elemento que não pertence ao grupo', dica: 'Um destes não é como os outros!' },
        memoria2: { nome: 'Memória Avançada', emoji: '🧠', desc: '8 pares para encontrar — mais difícil!', dica: 'Concentra-te e memoriza!' },
    };
    const d = detalhes[mundo.id] || { nome: mundo.nome, emoji: mundo.emoji, desc: mundo.desc, dica: 'Boa sorte!' };
    const pct = Math.min(Math.round((estrelas / mundo.max) * 100), 100);
    const stars = pct >= 90 ? 3 : pct >= 50 ? 2 : pct >= 20 ? 1 : 0;
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' } },
        React.createElement("div", { style: { background: `linear-gradient(135deg,${mundo.cor},${mundo.sombra})`,
                padding: '14px 14px 18px', flexShrink: 0, boxShadow: `0 6px 0 ${mundo.sombra}55` } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 } },
                React.createElement("button", { onClick: onVoltar, style: { background: 'rgba(255,255,255,.22)', border: 'none',
                        borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', cursor: 'pointer', fontSize: '1.1rem', color: '#fff' } }, "\u2190"),
                React.createElement("span", { style: { fontSize: '2.2rem' } }, d.emoji),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                            fontSize: '1.1rem', color: '#fff' } }, d.nome),
                    React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                            fontSize: '.72rem', color: 'rgba(255,255,255,.8)' } }, d.desc))),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 10 } },
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement(ProgressBar, { valor: estrelas, max: mundo.max, cor: "rgba(255,255,255,.9)", h: 8 })),
                React.createElement("span", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        fontSize: '.75rem', color: 'rgba(255,255,255,.9)', whiteSpace: 'nowrap' } },
                    "\u2B50",
                    estrelas,
                    "/",
                    mundo.max))),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', padding: '28px 20px', gap: 20,
                background: faixa === 'young'
                    ? 'linear-gradient(160deg,#FFF3E8,#FEF9C3)'
                    : 'linear-gradient(160deg,#F8FAFC,#EEF2FF)' } },
            React.createElement("div", { style: { fontSize: '5.5rem', lineHeight: 1,
                    filter: `drop-shadow(0 8px 0 ${mundo.sombra}44)`,
                    animation: 'mascotBreathe 3s ease-in-out infinite' } }, d.emoji),
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: '1.6rem', color: '#1C1917', marginBottom: 6 } }, d.nome),
                React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                        fontSize: '.92rem', color: '#64748B', marginBottom: 8 } }, d.desc),
                React.createElement("div", { style: { display: 'inline-flex', alignItems: 'center', gap: 6,
                        background: `${mundo.cor}18`, border: `1.5px solid ${mundo.cor}44`,
                        borderRadius: 20, padding: '6px 16px' } },
                    React.createElement("span", { style: { fontSize: '1rem' } }, "\uD83D\uDCA1"),
                    React.createElement("span", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                            fontSize: '.8rem', color: mundo.sombra } }, d.dica))),
            React.createElement("div", { style: { display: 'flex', gap: 10 } }, [0, 1, 2].map(i => (React.createElement("span", { key: i, style: { fontSize: '2.2rem',
                    filter: i < stars
                        ? 'drop-shadow(0 3px 6px rgba(245,158,11,.6))'
                        : 'grayscale(1) opacity(.25)',
                    animation: i < stars
                        ? `starPop .5s cubic-bezier(.34,1.56,.64,1) ${i * .15}s both`
                        : 'none' } }, "\u2B50")))),
            React.createElement("button", { onClick: () => onJogo(mundo.id), style: {
                    background: `linear-gradient(135deg,${mundo.cor},${mundo.sombra})`,
                    border: 'none', borderRadius: 24,
                    padding: '18px 48px', cursor: 'pointer',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '1.3rem', color: '#fff',
                    boxShadow: `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`,
                    transition: 'transform .1s, box-shadow .1s',
                    WebkitTapHighlightColor: 'transparent',
                    animation: 'popIn .4s cubic-bezier(.34,1.56,.64,1)',
                }, onPointerDown: e => { e.currentTarget.style.transform = 'translateY(5px)'; e.currentTarget.style.boxShadow = `0 2px 0 ${mundo.sombra}`; }, onPointerUp: e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`; }, onPointerLeave: e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`; } }, "\uD83C\uDFAE Jogar Agora!"),
            React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                    fontSize: '.72rem', color: '#94A3B8' } },
                pct,
                "% completo \u00B7 ",
                estrelas,
                " de ",
                mundo.max,
                " pontos"))));
}
/* ═══════════════════════════════════════════════════════════════
   HUB (escolha de mundo) — Menu Principal Adaptativo
═══════════════════════════════════════════════════════════════ */
function Hub({ xp, streak, onMundo, perfil, avatar, faixa, mundosData, daily, onLogout, onSync, onParent, syncStatus }) {
    const F = FAIXAS[faixa];
    const nivel = Math.floor(xp / F.maxXpNivel) + 1;
    const isKids = faixa === 'young';
    const mundos = isKids ? MUNDOS_YOUNG : MUNDOS_OLDER;
    /* tema dinâmico por faixa */
    const tema = {
        fundo: isKids ? 'linear-gradient(135deg,#FFF7ED 0%,#EFF6FF 100%)' : '#0F172A',
        tituloCor: isKids ? '#F97316' : '#FFFFFF',
    };
    return (React.createElement("div", { style: {
            flex: 1, display: 'flex', flexDirection: 'column',
            justifyContent: 'space-between',
            background: tema.fundo,
            padding: '12px', boxSizing: 'border-box',
            overflow: 'hidden',
            fontFamily: "'Baloo 2','Nunito',sans-serif",
        } },
        React.createElement("div", { style: {
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: isKids ? '#FFFFFF' : 'rgba(255,255,255,.07)',
                padding: '10px 14px', borderRadius: 20,
                border: isKids ? '2px solid #E2E8F0' : '1px solid rgba(255,255,255,.12)',
                boxShadow: isKids ? '0 4px 0 #E2E8F0' : 'none',
                flexShrink: 0, gap: 8,
            } },
            React.createElement("button", { onClick: onLogout, style: {
                    background: isKids ? '#F1F5F9' : 'rgba(255,255,255,.1)',
                    border: 'none', borderRadius: 12, padding: '8px 12px',
                    fontSize: '.9rem', fontWeight: 'bold',
                    color: isKids ? '#64748B' : 'rgba(255,255,255,.7)',
                    cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
                } }, "\u21A9 Trocar"),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center' } },
                React.createElement("span", { style: { fontSize: '1.4rem' } }, avatar),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontSize: '1rem', fontFamily: 'inherit' } }, perfil || 'Explorador')),
            React.createElement("button", { onClick: onSync, title: 'Sincronizar com Firebase',
                style: {
                    background: syncStatus === 'ok'    ? (isKids ? '#DCFCE7' : 'rgba(34,197,94,.18)') :
                                syncStatus === 'erro'  ? (isKids ? '#FEE2E2' : 'rgba(239,68,68,.18)') :
                                syncStatus === 'sync'  ? (isKids ? '#DBEAFE' : 'rgba(99,102,241,.18)') :
                                                         (isKids ? '#F1F5F9' : 'rgba(255,255,255,.1)'),
                    border: 'none', borderRadius: 12, padding: '8px 10px',
                    fontSize: '1.1rem', cursor: onSync ? 'pointer' : 'default',
                    fontFamily: 'inherit', flexShrink: 0,
                    transition: 'all .3s',
                    animation: syncStatus === 'sync' ? 'spinSync .8s linear infinite' : 'none',
                },
                onPointerDown: e => { if(onSync) e.currentTarget.style.transform='scale(.92)'; },
                onPointerUp: e => { e.currentTarget.style.transform=''; },
                onPointerLeave: e => { e.currentTarget.style.transform=''; },
            },
            syncStatus === 'sync' ? '🔄' :
            syncStatus === 'ok'   ? '✅' :
            syncStatus === 'erro' ? '❌' : '☁️')),
        /* ── Barra de estado de sincronização ── */
        React.createElement("div", { style: {
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '5px 10px', borderRadius: 10, margin: '4px 0 0', flexShrink: 0,
            background: syncStatus === 'ok'   ? (isKids ? '#DCFCE7' : 'rgba(34,197,94,.1)') :
                        syncStatus === 'erro' ? (isKids ? '#FEE2E2' : 'rgba(239,68,68,.1)') :
                        syncStatus === 'sync' ? (isKids ? '#DBEAFE' : 'rgba(99,102,241,.1)') : 'transparent',
        }},
            React.createElement("span", { style: { fontSize: '.7rem', fontWeight: 700, fontFamily: 'Nunito,sans-serif',
                color: syncStatus === 'ok'   ? '#16A34A' :
                       syncStatus === 'erro' ? '#DC2626' :
                       syncStatus === 'sync' ? '#4F46E5' :
                       (isKids ? '#94A3B8' : 'rgba(255,255,255,.35)') } },
                syncStatus === 'ok'      ? '✅ Guardado na cloud' :
                syncStatus === 'erro'    ? '❌ Falha — verifica a internet' :
                syncStatus === 'sync'    ? '🔄 A sincronizar…' :
                syncStatus === 'offline' ? '📵 Sem internet' : '☁️ Toca em ☁️ para guardar'
            )
        ),
        React.createElement("div", { style: { textAlign: 'center', margin: '10px 0 4px', flexShrink: 0 } },
            React.createElement("h1", { style: {
                    fontSize: isKids ? '1.9rem' : '1.7rem',
                    fontWeight: 900, color: tema.tituloCor,
                    margin: '0 0 4px', lineHeight: 1.1,
                    textShadow: isKids ? 'none' : '2px 3px 0 rgba(0,0,0,.3)',
                } }, isKids ? 'Olá, Amiguinho! 👋' : 'Pronto para o Desafio? 🚀'),
            React.createElement("p", { style: { fontSize: '.88rem',
                    color: isKids ? '#64748B' : 'rgba(255,255,255,.6)',
                    fontWeight: 700, margin: 0 } }, isKids
                ? 'Escolhe um mundo colorido para jogar:'
                : 'Escolhe uma categoria para treinar:')),
        React.createElement("div", { style: {
                flex: 1, display: 'flex', flexDirection: 'column',
                gap: 10,
                overflowY: 'auto', padding: '4px 2px 14px',
            } }, mundos.map((m, i) => (React.createElement("button", { key: m.id, onClick: () => onMundo(m), style: {
                background: isKids ? '#FFFFFF' : `linear-gradient(135deg,${m.cor}22,${m.cor}0d)`,
                border: `3px solid ${m.cor}`,
                borderRadius: 24, padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: 14,
                textAlign: 'left', cursor: 'pointer',
                boxShadow: `0 6px 0 ${m.sombra}`,
                transition: 'transform .1s',
                width: '100%',
                animation: `slideIn .32s ease ${i * 60}ms both`,
                WebkitTapHighlightColor: 'transparent',
            }, onPointerDown: e => e.currentTarget.style.transform = 'translateY(4px)', onPointerUp: e => e.currentTarget.style.transform = '', onPointerLeave: e => e.currentTarget.style.transform = '' },
            React.createElement("div", { style: {
                    fontSize: '2.2rem',
                    background: isKids ? `${m.cor}22` : `linear-gradient(135deg,${m.cor},${m.sombra})`,
                    padding: '10px', borderRadius: 18, lineHeight: 1, flexShrink: 0,
                    boxShadow: isKids ? 'none' : `0 4px 0 ${m.sombra}`,
                } }, m.emoji),
            React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                React.createElement("div", { style: {
                        color: isKids ? m.sombra : '#FFFFFF',
                        fontSize: '1.15rem', fontWeight: 900, lineHeight: 1.1,
                    } }, m.nome),
                React.createElement("div", { style: {
                        color: isKids ? '#64748B' : 'rgba(255,255,255,.55)',
                        fontSize: '.78rem', fontWeight: 700, marginTop: 3,
                    } }, m.desc),
                React.createElement("div", { style: { marginTop: 6, height: 5, borderRadius: 4,
                        background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.12)' } },
                    React.createElement("div", { style: {
                            height: '100%', borderRadius: 4, background: m.cor,
                            width: `${Math.min(((mundosData[m.id] || 0) / m.max) * 100, 100)}%`,
                            transition: 'width .4s ease',
                        } }))),
            React.createElement("div", { style: {
                    background: `${m.cor}22`, color: m.cor,
                    borderRadius: 10, padding: '5px 12px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '.82rem', flexShrink: 0,
                    boxShadow: `0 3px 0 ${m.cor}33`,
                } }, "\u2192"))))),
        React.createElement("div", { style: {
                background: isKids ? '#FFF7ED' : 'rgba(249,115,22,.12)',
                borderRadius: 20, padding: '12px 14px', marginTop: 6, flexShrink: 0,
                border: `2px solid ${isKids ? '#FED7AA' : 'rgba(249,115,22,.35)'}`,
            } },
            React.createElement("div", { style: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 } },
                React.createElement("div", { style: { color: isKids ? '#C2410C' : '#FDBA74', fontWeight:900, fontSize:'.9rem' } }, "🎯 Missão de hoje"),
                React.createElement("div", { style: { color: isKids ? '#64748B' : 'rgba(255,255,255,.65)', fontWeight:800, fontSize:'.72rem' } }, `${Math.min(daily?.activities || 0, 3)}/3 actividades`)),
            React.createElement("div", { style: { color: isKids ? '#64748B' : 'rgba(255,255,255,.65)', fontWeight:700, fontSize:'.75rem', marginBottom:7 } },
                (daily?.activities || 0) >= 3 ? 'Missão concluída! Amanhã há uma nova aventura.' : 'Completa 3 actividades para ganhar um prémio de consistência.'),
            React.createElement("div", { style: { height:7, borderRadius:9, background:isKids ? '#FED7AA' : 'rgba(255,255,255,.14)', overflow:'hidden' } },
                React.createElement("div", { style: { height:'100%', width:`${Math.min(((daily?.activities || 0)/3)*100,100)}%`, background:'#F97316', borderRadius:9, transition:'width .4s' } }))),
        React.createElement("button", { onClick:onParent, style: { width:'100%', borderRadius:14, padding:'9px 12px', marginTop:7, border:`2px solid ${isKids ? '#CBD5E1' : 'rgba(255,255,255,.2)'}`, background:isKids ? '#FFFFFF' : 'rgba(255,255,255,.06)', color:isKids ? '#475569' : '#E2E8F0', fontFamily:'inherit', fontWeight:900, cursor:'pointer' } }, "🔐 Área dos pais"),
        React.createElement("div", { style: {
                background: isKids ? '#FFFFFF' : 'rgba(255,255,255,.07)',
                borderRadius: 20, padding: '10px 16px',
                display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                border: isKids ? '2px solid #E2E8F0' : '1px solid rgba(255,255,255,.12)',
                marginTop: 6, flexShrink: 0,
            } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\u2B50"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FBBF24',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    xp,
                    " XP")),
            React.createElement("div", { style: { width: 2, height: 20,
                    background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.15)' } }),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\uD83C\uDFC5"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    "N\u00EDvel ",
                    nivel)),
            React.createElement("div", { style: { width: 2, height: 20,
                    background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.15)' } }),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\uD83D\uDD25"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    streak,
                    " dias")))));
}
/* ═══════════════════════════════════════════════════════════════
   ECRÃ DE REGISTO — Nome + Idade → Avatar → PIN
═══════════════════════════════════════════════════════════════ */
function Cadastro({ onEntrar, onVoltar }) {
    const [passo, setPasso] = useState(1); // 1=nome+idade  2=avatar  3=PIN
    const [nome, setNome] = useState('');
    const [idade, setIdade] = useState('');
    const [avatar, setAvatar] = useState(0);
    const [erroIdade, setErroIdade] = useState('');
    const [pin, setPin] = useState('');
    const [pinConfirm, setPinConfirm] = useState('');
    const [pinFase, setPinFase] = useState('criar'); // 'criar' | 'confirmar'
    const [pinErro, setPinErro] = useState('');
    const [pinShake, setPinShake] = useState(false);
    /* faixa derivada automaticamente da idade */
    const idadeNum = parseInt(idade, 10);
    const faixaAuto = idadeNum >= 7 ? 'older' : 'young';
    const F = FAIXAS[faixaAuto];
    const avataresYoung = ['🐣', '🐸', '🦊', '🐨', '🐮', '🦄', '🐰', '🐯'];
    const avataresOlder = ['🦅', '🦁', '🐺', '🦋', '🦊', '🐬', '🦉', '🐉'];
    const avatares = faixaAuto === 'young' ? avataresYoung : avataresOlder;
    /* Validar passo 1 */
    const avancar = () => {
        const n = parseInt(idade, 10);
        if (!nome.trim()) {
            setErroIdade('Escreve o teu nome!');
            return;
        }
        if (!idade || isNaN(n)) {
            setErroIdade('Indica a tua idade!');
            return;
        }
        if (n < 4 || n > 12) {
            setErroIdade('A idade deve ser entre 4 e 12 anos.');
            return;
        }
        setErroIdade('');
        setPasso(2);
    };
    /* Lógica do teclado PIN */
    const digitoPin = (d) => {
        if (pinFase === 'criar') {
            if (pin.length >= 4) return;
            const novo = pin + d;
            setPin(novo);
            if (novo.length === 4) {
                setTimeout(() => setPinFase('confirmar'), 300);
            }
        } else {
            if (pinConfirm.length >= 4) return;
            const novo = pinConfirm + d;
            setPinConfirm(novo);
            if (novo.length === 4) {
                setTimeout(() => {
                    if (novo === pin) {
                        onEntrar(nome.trim(), avatares[avatar], faixaAuto, pin);
                    } else {
                        setPinErro('Os PINs não coincidem. Recomeça!');
                        setPinShake(true);
                        setTimeout(() => {
                            setPinShake(false);
                            setPin('');
                            setPinConfirm('');
                            setPinFase('criar');
                            setPinErro('');
                        }, 800);
                    }
                }, 200);
            }
        }
    };
    const apagarPin = () => {
        if (pinFase === 'criar') setPin(p => p.slice(0,-1));
        else setPinConfirm(p => p.slice(0,-1));
    };
    const pinActual = pinFase === 'criar' ? pin : pinConfirm;
    /* Preview da faixa (só mostra se idade for válida) */
    const idadeValida = idadeNum >= 4 && idadeNum <= 12;
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '20px 16px', gap: 14,
            background: 'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)',
            position: 'relative', overflow: 'hidden' } },
        [...Array(14)].map((_, i) => (React.createElement("div", { key: i, style: { position: 'absolute', left: `${rand(2, 98)}%`, top: `${rand(2, 98)}%`,
                width: rand(2, 4), height: rand(2, 4), borderRadius: '50%', background: '#fff',
                opacity: Math.random() * .5 + .1, pointerEvents: 'none',
                animation: `twinkle ${rand(2, 5)}s ease-in-out ${rand(0, 3)}s infinite alternate` } }))),
        React.createElement("div", { style: { textAlign: 'center', position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { fontSize: '3.4rem', animation: 'mascotBreathe 3s ease-in-out infinite',
                    filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.4))' } }, "\uD83E\uDD89"),
            React.createElement("h1", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.9rem',
                    color: '#fff', margin: '4px 0 2px', textShadow: '3px 3px 0 rgba(0,0,0,.3)', letterSpacing: -1 } },
                "Ler",
                React.createElement("span", { style: { color: '#FBBF24' } }, "Bem")),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.78rem',
                    color: 'rgba(255,255,255,.6)', margin: 0 } }, "Ler bem \u00E9 o come\u00E7o! \uD83D\uDCDA")),
        passo === 1 && (React.createElement("div", { style: { width: '100%', maxWidth: 320, position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { background: 'rgba(255,255,255,.08)', borderRadius: 24, padding: '20px 16px',
                    border: '1px solid rgba(255,255,255,.15)' } },
                React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.05rem',
                        color: '#fff', textAlign: 'center', marginBottom: 16, margin: '0 0 16px' } }, "Como te chamas? \uD83D\uDC4B"),
                React.createElement("label", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.78rem',
                        color: 'rgba(255,255,255,.6)', display: 'block', marginBottom: 5 } }, "O teu nome"),
                React.createElement("input", { value: nome, onChange: e => setNome(e.target.value), onKeyDown: e => { var _a; return e.key === 'Enter' && ((_a = document.getElementById('inp-idade')) === null || _a === void 0 ? void 0 : _a.focus()); }, placeholder: "Ex: Matilde", maxLength: 18, autoFocus: true, style: { width: '100%', padding: '12px 16px', borderRadius: 14, boxSizing: 'border-box',
                        border: `2px solid ${nome.trim() ? '#FBBF24' : 'rgba(255,255,255,.18)'}`,
                        background: 'rgba(255,255,255,.1)', color: '#fff',
                        fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1rem',
                        outline: 'none', marginBottom: 14, transition: 'border-color .2s', display: 'block' } }),
                React.createElement("label", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.78rem',
                        color: 'rgba(255,255,255,.6)', display: 'block', marginBottom: 5 } }, "A tua idade \uD83C\uDF82"),
                React.createElement("input", { id: "inp-idade", type: "number", min: 4, max: 12, value: idade, onChange: e => { setIdade(e.target.value); setErroIdade(''); }, onKeyDown: e => e.key === 'Enter' && avancar(), placeholder: "Ex: 7", style: { width: '100%', padding: '12px 16px', borderRadius: 14, boxSizing: 'border-box',
                        border: `2px solid ${idadeValida ? F.cor : 'rgba(255,255,255,.18)'}`,
                        background: 'rgba(255,255,255,.1)', color: '#fff',
                        fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '1.1rem',
                        outline: 'none', marginBottom: 10, transition: 'border-color .2s', display: 'block' } }),
                idadeValida && (React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8,
                        background: `${F.cor}22`, borderRadius: 12, padding: '8px 12px',
                        border: `1.5px solid ${F.cor}44`, marginBottom: 12,
                        animation: 'popIn .3s cubic-bezier(.34,1.56,.64,1)' } },
                    React.createElement("span", { style: { fontSize: '1.4rem' } }, F.emoji),
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                                fontSize: '.85rem', color: F.cor, lineHeight: 1.2 } },
                            F.nome,
                            " \u00B7 ",
                            F.label),
                        React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                                fontSize: '.7rem', color: 'rgba(255,255,255,.55)' } }, F.desc)),
                    React.createElement("span", { style: { marginLeft: 'auto', fontFamily: 'Nunito,sans-serif',
                            fontWeight: 900, fontSize: '.65rem', color: F.cor,
                            background: `${F.cor}22`, padding: '3px 8px', borderRadius: 8 } }, F.tag))),
                erroIdade && (React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.8rem',
                        color: '#FCA5A5', textAlign: 'center', marginBottom: 10, animation: 'shake .3s ease' } },
                    "\u26A0\uFE0F ",
                    erroIdade)),
                React.createElement("button", { onClick: avancar, disabled: !nome.trim() || !idadeValida, style: { width: '100%', padding: '13px', borderRadius: 16, border: 'none',
                        background: nome.trim() && idadeValida
                            ? `linear-gradient(135deg,${F.cor},${F.sombra})`
                            : 'rgba(255,255,255,.1)',
                        color: nome.trim() && idadeValida ? '#fff' : 'rgba(255,255,255,.28)',
                        fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.05rem',
                        cursor: nome.trim() && idadeValida ? 'pointer' : 'not-allowed',
                        boxShadow: nome.trim() && idadeValida ? `0 5px 0 ${F.sombra}` : 'none',
                        transition: 'all .25s' } }, "Continuar \u2192")))),
        passo === 2 && (React.createElement("div", { style: { width: '100%', maxWidth: 320, position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { background: 'rgba(255,255,255,.08)', borderRadius: 24, padding: '18px 16px',
                    border: '1px solid rgba(255,255,255,.15)' } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
                        background: `${F.cor}22`, borderRadius: 14, padding: '8px 12px',
                        border: `1.5px solid ${F.cor}44` } },
                    React.createElement("span", { style: { fontSize: '1.3rem' } }, F.emoji),
                    React.createElement("div", { style: { flex: 1 } },
                        React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                                fontSize: '.88rem', color: F.cor } },
                            nome,
                            " \u00B7 ",
                            idadeNum,
                            " anos"),
                        React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                                fontSize: '.68rem', color: 'rgba(255,255,255,.5)' } },
                            F.label,
                            " \u2014 ",
                            F.nome)),
                    React.createElement("button", { onClick: () => setPasso(1), style: { background: 'none', border: 'none', color: 'rgba(255,255,255,.4)',
                            cursor: 'pointer', fontSize: '.7rem', fontFamily: 'Nunito,sans-serif',
                            fontWeight: 700, padding: '2px 6px' } }, "\u270F\uFE0F Editar")),
                React.createElement("p", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '.95rem',
                        color: '#fff', textAlign: 'center', marginBottom: 12 } },
                    "Escolhe o teu mascote! ",
                    F.mascote),
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 12 } }, avatares.map((a, i) => (React.createElement("button", { key: i, onClick: () => setAvatar(i), style: { aspectRatio: '1', borderRadius: 14,
                        border: `2.5px solid ${avatar === i ? F.cor : 'rgba(255,255,255,.15)'}`,
                        background: avatar === i ? `${F.cor}33` : 'rgba(255,255,255,.06)',
                        fontSize: '1.7rem', cursor: 'pointer',
                        transform: avatar === i ? 'scale(1.12)' : 'scale(1)',
                        transition: 'all .2s',
                        boxShadow: avatar === i ? `0 4px 0 ${F.sombra}55` : 'none' } }, a)))),
                React.createElement("div", { style: { textAlign: 'center', fontSize: '2.6rem', marginBottom: 12,
                        animation: 'mascotBreathe 3s ease-in-out infinite' } }, avatares[avatar]),
                React.createElement("button", { onClick: () => onEntrar(nome.trim(), avatares[avatar], faixaAuto, ''), style: { width: '100%', padding: '13px', borderRadius: 16, border: 'none',
                        background: `linear-gradient(135deg,${F.cor},${F.sombra})`,
                        color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.1rem',
                        cursor: 'pointer', boxShadow: `0 6px 0 ${F.sombra}`, transition: 'all .25s' } }, "Continuar →")))),
        passo === 3 && React.createElement("div", { style: { width: '100%', maxWidth: 300, position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { background: 'rgba(255,255,255,.08)', borderRadius: 24, padding: '22px 18px',
                    border: '1px solid rgba(255,255,255,.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 } },
                React.createElement("div", { style: { fontSize: '2.2rem' } }, "🔐"),
                React.createElement("div", { style: { textAlign: 'center' } },
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.05rem', color: '#fff' } },
                        pinFase === 'criar' ? 'Cria o teu PIN secreto' : 'Confirma o teu PIN'),
                    React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.75rem',
                            color: 'rgba(255,255,255,.5)', marginTop: 4 } },
                        pinFase === 'criar' ? 'Escolhe 4 números que só tu sabes' : 'Repete o PIN para confirmar')),
                React.createElement("div", { style: { display: 'flex', gap: 14,
                        animation: pinShake ? 'shake .4s ease' : 'none' } },
                    [0,1,2,3].map(i => React.createElement("div", { key: i, style: {
                        width: 18, height: 18, borderRadius: '50%',
                        background: i < pinActual.length ? F.cor : 'rgba(255,255,255,.2)',
                        border: `2.5px solid ${i < pinActual.length ? F.cor : 'rgba(255,255,255,.35)'}`,
                        transition: 'all .15s',
                        transform: i < pinActual.length ? 'scale(1.2)' : 'scale(1)',
                    }}))),
                pinErro && React.createElement("div", { style: { color: '#FCA5A5', fontFamily: 'Nunito,sans-serif',
                        fontWeight: 800, fontSize: '.8rem', textAlign: 'center' } }, "❌ " + pinErro),
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, width: '100%' } },
                    ['1','2','3','4','5','6','7','8','9','','0','⌫'].map((d, i) =>
                        React.createElement("button", { key: i,
                            onClick: d === '' ? undefined : d === '⌫' ? apagarPin : () => digitoPin(d),
                            disabled: d === '',
                            style: {
                                aspectRatio: '1', borderRadius: 16, border: 'none',
                                background: d === '' ? 'transparent' : d === '⌫' ? 'rgba(239,68,68,.25)' : 'rgba(255,255,255,.10)',
                                color: d === '⌫' ? '#EF4444' : '#fff',
                                fontSize: '1.4rem', fontWeight: 900,
                                fontFamily: "'Baloo 2',cursive",
                                cursor: d === '' ? 'default' : 'pointer',
                                boxShadow: d === '' ? 'none' : '0 4px 0 rgba(0,0,0,.3)',
                                transition: 'transform .1s',
                                WebkitTapHighlightColor: 'transparent',
                            },
                            onPointerDown: d && d !== '' ? e => { e.currentTarget.style.transform = 'scale(.93) translateY(3px)'; } : undefined,
                            onPointerUp: d && d !== '' ? e => { e.currentTarget.style.transform = ''; } : undefined,
                            onPointerLeave: d && d !== '' ? e => { e.currentTarget.style.transform = ''; } : undefined,
                        }, d)
                    )),
                React.createElement("button", { onClick: () => { setPasso(2); setPin(''); setPinConfirm(''); setPinFase('criar'); setPinErro(''); },
                    style: { background: 'none', border: 'none', color: 'rgba(255,255,255,.4)',
                        fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: '.8rem', cursor: 'pointer' } },
                    "← Voltar ao avatar")))));
}
/* ── Toast de subida de nível (imperativo, fora do React) ── */
const mostrarToastNivel = (n) => {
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
/* ═══════════════════════════════════════════════════════════════
   HELPERS DE PERFIS — localStorage + Firebase
═══════════════════════════════════════════════════════════════ */
const PERFIS_KEY = 'lerbem_perfis_v2';
const carregarPerfisLocal = () => {
    const iniciais = [
        { id: 'kenny_4_6', nome: 'Kenny', idade: 5, avatar: '🐣', faixa: 'young', pinHash: '' },
        { id: 'wyston_7_8', nome: 'Wyston', idade: 7, avatar: '🦅', faixa: 'older', pinHash: '' },
    ];
    try {
        const guardados = JSON.parse(localStorage.getItem(PERFIS_KEY) || '[]');
        const lista = Array.isArray(guardados) ? guardados : [];
        iniciais.forEach(base => { if (!lista.some(p => p.id === base.id)) lista.unshift(base); });
        localStorage.setItem(PERFIS_KEY, JSON.stringify(lista));
        return lista;
    } catch(_) { return iniciais; }
};
const guardarPerfisLocal = (lista) => {
    try { localStorage.setItem(PERFIS_KEY, JSON.stringify(lista)); } catch(_){}
};
/* hash PIN simples (não criptográfico, apenas ofuscação) */
const hashPin = (pin) => {
    let h = 0;
    for(let i=0;i<pin.length;i++) h=(h*31+pin.charCodeAt(i))>>>0;
    return h.toString(16);
};

/* ═══════════════════════════════════════════════════════════════
   ECRÃ DE SELECÇÃO DE PERFIL — lista + novo + PIN
═══════════════════════════════════════════════════════════════ */
function EcranPerfis({ onSelecionar, onNovoPerfil }) {
    const [perfis, setPerfis] = useState(carregarPerfisLocal);
    const [pinTarget, setPinTarget] = useState(null); // perfil a desbloquear
    const [pinDigits, setPinDigits] = useState('');
    const [pinErro, setPinErro] = useState(false);
    const [shake, setShake] = useState(false);

    // Sync Firebase na montagem
    useEffect(() => {
        if(typeof FB === 'undefined') return;
        FB.carregarPerfis().then(lista => {
            if(lista && lista.length > 0) {
                // Merge: Firebase prevalece para perfis existentes, mantém locais extras
                const merged = [...lista];
                carregarPerfisLocal().forEach(lp => {
                    if(!merged.find(fp => fp.id === lp.id)) merged.push(lp);
                });
                guardarPerfisLocal(merged);
                setPerfis(merged);
            }
        }).catch(()=>{});
    }, []);

    const tentarPin = (p, digits) => {
        if(digits.length < 4) return;
        if(hashPin(digits) === p.pinHash) {
            setPinTarget(null);
            setPinDigits('');
            setPinErro(false);
            onSelecionar(p);
        } else {
            setPinErro(true);
            setShake(true);
            setTimeout(()=>{ setShake(false); setPinDigits(''); setPinErro(false); }, 700);
        }
    };

    const digitoPin = (d) => {
        if(pinDigits.length >= 4) return;
        const novo = pinDigits + d;
        setPinDigits(novo);
        if(novo.length === 4) tentarPin(pinTarget, novo);
    };

    const apagar = () => setPinDigits(p => p.slice(0,-1));

    // ── Ecrã de PIN ──────────────────────────────────────────
    if(pinTarget) {
        const F = FAIXAS[pinTarget.faixa || 'young'];
        return React.createElement('div', { style:{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center',
            justifyContent:'center', gap:20, padding:'24px 20px',
            background:'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)',
            position:'relative', overflow:'hidden'
        }},
            [...Array(10)].map((_,i)=>React.createElement('div',{key:i,style:{
                position:'absolute', left:`${rand(2,98)}%`, top:`${rand(2,98)}%`,
                width:rand(2,3), height:rand(2,3), borderRadius:'50%', background:'#fff',
                opacity:Math.random()*.3+.08, pointerEvents:'none',
                animation:`twinkle ${rand(2,5)}s ease-in-out ${rand(0,3)}s infinite alternate`
            }})),
            React.createElement('div',{style:{textAlign:'center',zIndex:1}},
                React.createElement('div',{style:{fontSize:'3.5rem',marginBottom:8,
                    animation:'mascotBreathe 3s ease-in-out infinite'}}, pinTarget.avatar),
                React.createElement('div',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,
                    fontSize:'1.4rem',color:'#fff'}}, pinTarget.nome),
                React.createElement('div',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,
                    fontSize:'.8rem',color:'rgba(255,255,255,.5)',marginTop:4}}, 'Introduz o teu PIN 🔐')
            ),
            // Pontos do PIN
            React.createElement('div',{style:{
                display:'flex', gap:14, zIndex:1,
                animation: shake ? 'shake .4s ease' : 'none'
            }},
                [0,1,2,3].map(i=>React.createElement('div',{key:i,style:{
                    width:18, height:18, borderRadius:'50%',
                    background: i < pinDigits.length ? F.cor : 'rgba(255,255,255,.2)',
                    border:`2.5px solid ${i < pinDigits.length ? F.cor : 'rgba(255,255,255,.35)'}`,
                    transition:'all .15s',
                    transform: i < pinDigits.length ? 'scale(1.2)' : 'scale(1)',
                }}))
            ),
            pinErro && React.createElement('div',{style:{color:'#EF4444',fontFamily:'Nunito,sans-serif',
                fontWeight:800,fontSize:'.85rem',zIndex:1}}, '❌ PIN errado, tenta outra vez!'),
            // Teclado numérico
            React.createElement('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',
                gap:10,zIndex:1,width:'100%',maxWidth:260}},
                ['1','2','3','4','5','6','7','8','9','','0','⌫'].map((d,i)=>
                    React.createElement('button',{key:i,
                        onClick: d==='' ? undefined : d==='⌫' ? apagar : ()=>digitoPin(d),
                        disabled: d==='',
                        style:{
                            aspectRatio:'1', borderRadius:18, border:'none',
                            background: d==='' ? 'transparent' : d==='⌫' ? 'rgba(239,68,68,.25)' : 'rgba(255,255,255,.10)',
                            color: d==='⌫' ? '#EF4444' : '#fff',
                            fontSize:'1.5rem', fontWeight:900,
                            fontFamily:"'Baloo 2',cursive",
                            cursor: d==='' ? 'default' : 'pointer',
                            boxShadow: d==='' ? 'none' : `0 4px 0 rgba(0,0,0,.3)`,
                            transition:'transform .1s',
                            WebkitTapHighlightColor:'transparent',
                        },
                        onPointerDown: d&&d!=='' ? e=>{e.currentTarget.style.transform='scale(.93) translateY(3px)'} : undefined,
                        onPointerUp: d&&d!=='' ? e=>{e.currentTarget.style.transform=''} : undefined,
                        onPointerLeave: d&&d!=='' ? e=>{e.currentTarget.style.transform=''} : undefined,
                    }, d)
                )
            ),
            React.createElement('button',{
                onClick:()=>{setPinTarget(null);setPinDigits('');},
                style:{background:'none',border:'none',color:'rgba(255,255,255,.45)',
                    fontFamily:'Nunito,sans-serif',fontWeight:800,fontSize:'.85rem',
                    cursor:'pointer',zIndex:1,marginTop:4}
            }, '← Voltar aos perfis')
        );
    }

    // ── Lista de perfis ──────────────────────────────────────
    return React.createElement('div',{style:{
        flex:1, display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', gap:16, padding:'24px 16px',
        background:'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)',
        position:'relative', overflow:'hidden'
    }},
        [...Array(12)].map((_,i)=>React.createElement('div',{key:i,style:{
            position:'absolute', left:`${rand(2,98)}%`, top:`${rand(2,98)}%`,
            width:rand(2,4), height:rand(2,4), borderRadius:'50%', background:'#fff',
            opacity:Math.random()*.35+.08, pointerEvents:'none',
            animation:`twinkle ${rand(2,5)}s ease-in-out ${rand(0,3)}s infinite alternate`
        }})),
        // Título
        React.createElement('div',{style:{textAlign:'center',zIndex:1}},
            React.createElement('div',{style:{fontSize:'3rem',animation:'mascotBreathe 3s ease-in-out infinite',
                filter:'drop-shadow(0 8px 16px rgba(0,0,0,.4))'}}, '🦉'),
            React.createElement('h1',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,fontSize:'1.9rem',
                color:'#fff',margin:'4px 0 2px',textShadow:'3px 3px 0 rgba(0,0,0,.3)',letterSpacing:-1}},
                'Ler', React.createElement('span',{style:{color:'#FBBF24'}},'Bem')),
            React.createElement('p',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,fontSize:'.78rem',
                color:'rgba(255,255,255,.55)',margin:0}}, 'Quem vai jogar hoje? 👋')
        ),
        // Cartões de perfis
        perfis.length > 0 && React.createElement('div',{style:{
            display:'flex', flexWrap:'wrap', gap:12, justifyContent:'center',
            zIndex:1, width:'100%', maxWidth:340
        }},
            perfis.map(p => {
                const F = FAIXAS[p.faixa || 'young'];
                return React.createElement('div',{key:p.id,
                    onClick:()=>onSelecionar(p),
                    style:{
                        background:`linear-gradient(135deg,${F.cor}22,rgba(255,255,255,.06))`,
                        border:`2.5px solid ${F.cor}66`,
                        borderRadius:22, padding:'16px 12px', textAlign:'center',
                        cursor:'pointer', width:100, flexShrink:0,
                        boxShadow:`0 6px 0 ${F.sombra}55`,
                        transition:'transform .15s',
                        WebkitTapHighlightColor:'transparent',
                    },
                    onPointerDown:e=>{e.currentTarget.style.transform='translateY(4px)';e.currentTarget.style.boxShadow=`0 2px 0 ${F.sombra}55`},
                    onPointerUp:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow=`0 6px 0 ${F.sombra}55`},
                    onPointerLeave:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow=`0 6px 0 ${F.sombra}55`},
                },
                    React.createElement('div',{style:{fontSize:'2.8rem',animation:'mascotBreathe 3s ease-in-out infinite'}}, p.avatar),
                    React.createElement('div',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,fontSize:'1rem',
                        color:'#fff',marginTop:6,lineHeight:1.2}}, p.nome),
                    React.createElement('div',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,fontSize:'.68rem',
                        color:F.cor,marginTop:4}}, F.label),
                );
            })
        ),
        // Botão novo perfil
        React.createElement('button',{
            onClick: onNovoPerfil,
            style:{
                background:'linear-gradient(135deg,#F97316,#EA580C)',
                border:'none', borderRadius:20, padding:'14px 32px',
                color:'#fff', fontFamily:"'Baloo 2',cursive", fontWeight:900,
                fontSize:'1.05rem', cursor:'pointer',
                boxShadow:'0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)',
                zIndex:1, transition:'transform .1s',
                WebkitTapHighlightColor:'transparent',
            },
            onPointerDown:e=>{e.currentTarget.style.transform='translateY(4px)';e.currentTarget.style.boxShadow='0 2px 0 #C2410C'},
            onPointerUp:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'},
            onPointerLeave:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'},
        }, perfis.length === 0 ? '🌟 Criar Primeiro Perfil' : '+ Novo Perfil')
    );
}

/* ═══════════════════════════════════════════════════════════════
   APP — RAIZ  (com múltiplos perfis + PIN + Firebase)
═══════════════════════════════════════════════════════════════ */
function App() {
    const [tela, setTela] = useState('perfis'); // 'perfis' | 'novo' | 'jogo'
    const [perfilActivo, setPerfilActivo] = useState(null);

    const entrarComPerfil = (p) => {
        setPerfilActivo(p);
        setTela('jogo');
    };

    const criarPerfil = (nome, avatarEmoji, faixa, pin) => {
        const id = nome.toLowerCase().replace(/\s+/g,'_') + '_' + Date.now();
        const novoPerfil = { id, nome, avatar: avatarEmoji, faixa, pinHash: hashPin(pin) };
        const lista = carregarPerfisLocal();
        lista.push(novoPerfil);
        guardarPerfisLocal(lista);
        // 🔥 Firebase
        if(typeof FB !== 'undefined') FB.salvarPerfis(lista).catch(()=>{});
        setTela('perfis');
    };

    const logout = () => {
        setPerfilActivo(null);
        setTela('perfis');
    };

    if(tela === 'jogo' && perfilActivo) {
        return React.createElement(AppJogo, { perfilSelecionado: perfilActivo, onLogout: logout });
    }

    return React.createElement('div',{style:{height:'100vh',display:'flex',flexDirection:'column',overflow:'hidden'}},
        React.createElement('style', null, `
          @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800;900&family=Nunito:wght@600;700;800;900&display=swap');
          *{box-sizing:border-box;margin:0;padding:0;}
          @keyframes mascotBreathe{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.04) translateY(-6px)}}
          @keyframes twinkle{0%{opacity:.12}100%{opacity:.8}}
          @keyframes popIn{from{transform:scale(.3) rotate(-15deg);opacity:0}70%{transform:scale(1.15) rotate(4deg)}to{transform:scale(1) rotate(0);opacity:1}}
          @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
        `),
        tela === 'perfis'
            ? React.createElement(EcranPerfis, { onSelecionar: entrarComPerfil, onNovoPerfil: ()=>setTela('novo') })
            : React.createElement(Cadastro, { onEntrar: criarPerfil, onVoltar: ()=>setTela('perfis') })
    );
}
function PainelParental({ perfil, faixa, xp, streak, mundosData, daily, onVoltar }) {
    const [fase, setFase] = useState('dados');
    const [pin, setPin] = useState('');
    const [erro, setErro] = useState('');
    const confirmar = () => {
        if (hashPin(pin) === perfil.pinHash) { setFase('dados'); setErro(''); }
        else { setErro('PIN incorrecto.'); setPin(''); }
    };
    const mundos = faixa === 'young' ? MUNDOS_YOUNG : MUNDOS_OLDER;
    const total = mundos.reduce((a,m) => a + (mundosData[m.id] || 0), 0);
    const melhor = [...mundos].sort((a,b) => (mundosData[b.id]||0) - (mundosData[a.id]||0))[0];
    const precisa = [...mundos].sort((a,b) => (mundosData[a.id]||0) - (mundosData[b.id]||0))[0];
    const card = { background:'#fff', borderRadius:18, padding:'12px 14px', border:'2px solid #E2E8F0', boxShadow:'0 4px 0 #E2E8F0' };
    if (fase === 'pin') return React.createElement('div',{style:{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,background:'linear-gradient(160deg,#1E1B4B,#312E81)',color:'#fff'}},
        React.createElement('div',{style:{fontSize:'3rem'}},'🔐'),
        React.createElement('h2',{style:{fontFamily:"'Baloo 2',cursive",margin:'8px 0'}},'Área dos pais'),
        React.createElement('p',{style:{fontFamily:'Nunito,sans-serif',fontSize:'.8rem',opacity:.7,textAlign:'center'}},'Introduz o PIN criado para este perfil.'),
        React.createElement('input',{type:'password',inputMode:'numeric',maxLength:4,value:pin,onChange:e=>setPin(e.target.value.replace(/\\D/g,'').slice(0,4)),onKeyDown:e=>e.key==='Enter'&&confirmar(),placeholder:'••••',style:{width:150,textAlign:'center',letterSpacing:10,fontSize:'1.6rem',padding:12,borderRadius:14,border:'none',margin:'12px 0'}}),
        erro && React.createElement('div',{style:{color:'#FCA5A5',fontFamily:'Nunito,sans-serif',fontWeight:800,marginBottom:8}},erro),
        React.createElement('button',{onClick:confirmar,disabled:pin.length!==4,style:{padding:'12px 28px',border:0,borderRadius:14,background:'#F97316',color:'#fff',fontFamily:'inherit',fontWeight:900,cursor:'pointer'}},'Ver progresso'),
        React.createElement('button',{onClick:onVoltar,style:{marginTop:15,background:'none',border:0,color:'rgba(255,255,255,.55)',fontFamily:'Nunito,sans-serif',cursor:'pointer'}},'← Voltar'));
    return React.createElement('div',{style:{flex:1,overflowY:'auto',padding:18,background:'linear-gradient(160deg,#F8FAFC,#EEF2FF)',fontFamily:"'Nunito',sans-serif"}},
        React.createElement('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}},
            React.createElement('h2',{style:{margin:0,color:'#1E293B',fontFamily:"'Baloo 2',cursive"}},'Progresso de '+perfil.nome),
            React.createElement('button',{onClick:onVoltar,style:{border:0,borderRadius:12,padding:'8px 12px',background:'#fff',color:'#64748B',fontWeight:900,cursor:'pointer'}},'Fechar')),
        React.createElement('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}},
            React.createElement('div',{style:card},React.createElement('b',null,xp+' XP'),React.createElement('div',{style:{fontSize:'.72rem',color:'#64748B'}},'experiência')),
            React.createElement('div',{style:card},React.createElement('b',null,streak+' dias'),React.createElement('div',{style:{fontSize:'.72rem',color:'#64748B'}},'sequência actual'))),
        React.createElement('div',{style:{...card,marginTop:10}},React.createElement('b',null,'Missão diária'),React.createElement('div',{style:{color:'#64748B',fontSize:'.8rem',marginTop:5}},`${Math.min(daily?.activities||0,3)}/3 actividades concluídas hoje`)),
        React.createElement('div',{style:{...card,marginTop:10}},React.createElement('b',null,'Áreas praticadas'),React.createElement('div',{style:{color:'#64748B',fontSize:'.8rem',marginTop:5}},total+' pontos acumulados.'),React.createElement('div',{style:{marginTop:8}},linhas)),
        React.createElement('div',{style:{...card,marginTop:10,color:'#475569',fontSize:'.8rem'}},'Sugestão: praticar mais ',React.createElement('b',null,precisa?.nome||'uma actividade'),' e continuar a reforçar ',React.createElement('b',null,melhor?.nome||'as competências actuais'),'.'));
}
function AppJogo({ perfilSelecionado, onLogout }) {
    const storageKey = `lerbem_v1_${perfilSelecionado.id}`;
    const faixaInicial = perfilSelecionado.faixa || 'young';
    const [dadosInicio] = useState(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            const def = { xp: 0, streak: 0, lastDay: null, mundos: {}, perfil: perfilSelecionado.nome, avatar: perfilSelecionado.avatar, faixa: faixaInicial };
            return raw ? Object.assign(Object.assign({}, def), JSON.parse(raw)) : def;
        }
        catch (_a) {
            return { xp: 0, streak: 0, lastDay: null, mundos: {}, perfil: perfilSelecionado.nome, avatar: perfilSelecionado.avatar, faixa: faixaInicial };
        }
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [tela, setTela] = useState('hub');
    const [perfil, setPerfil] = useState(dadosInicio.perfil || '');
    const [avatar, setAvatar] = useState(dadosInicio.avatar || '🦉');
    const [faixa, setFaixa] = useState(dadosInicio.faixa || 'young');
    const [xp, setXp] = useState(dadosInicio.xp || 0);
    const [streak, setStreak] = useState(dadosInicio.streak || 0);
    const [lastDay, setLastDay] = useState(dadosInicio.lastDay || null);
    const hojeInicial = new Date().toISOString().slice(0,10);
    const [daily, setDaily] = useState(() => (dadosInicio.daily && dadosInicio.daily.date === hojeInicial) ? dadosInicio.daily : { date: hojeInicial, activities: 0 });
    const [parental, setParental] = useState(false);
    const [mundosData, setMundosData] = useState(dadosInicio.mundos || {});
    // Streak baseada em dias civis locais, e não em blocos de 24 horas.
    const diaLocal = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    };
    const diaAnterior = (dia) => {
        const d = new Date(`${dia}T12:00:00`);
        d.setDate(d.getDate() - 1);
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    };
    useEffect(() => {
        const hoje = diaLocal();
        const anterior = diaAnterior(hoje);
        setStreak(prev => lastDay === hoje ? Math.max(prev, 1) : lastDay === anterior ? prev + 1 : 1);
        setLastDay(hoje);
    }, []);
    const [mundoAtual, setMundoAtual] = useState(null);
    const [jogoAtual, setJogoAtual] = useState(null);
    const [showXp, setShowXp] = useState(false);
    const [xpVal, setXpVal] = useState(0);
    const [combo, setCombo] = useState(0);
    const [showCombo, setShowCombo] = useState(false);
    const [parts, setParts] = useState(false);
    const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'sync' | 'ok' | 'erro'
    // ── Guardar sempre que XP ou mundos mudam ────────────────
    // Guardar por perfil individual
    const saveData = (overrides = {}) => {
        const dados = Object.assign({ xp, streak, lastDay, daily, mundos: mundosData, perfil, avatar, faixa, lastModified: Date.now() }, overrides);
        try { localStorage.setItem(storageKey, JSON.stringify(dados)); } catch (_a) { }
        // 🔥 Firebase sync automático (silencioso)
        if (typeof FB !== 'undefined') FB.salvar(perfilSelecionado.id, dados).catch(() => {});
    };
    // ── Sincronização manual ─────────────────────────────────
    const sincronizar = async () => {
        if (syncStatus === 'sync') return;
        setSyncStatus('sync');
        try {
            if (typeof FB === 'undefined') throw new Error('FB não disponível');
            const pronto = await FB.pronto();
            if (!pronto) throw new Error('Firebase não inicializado');
            const dados = { xp, streak, lastDay: dadosInicio.lastDay, mundos: mundosData, perfil, avatar, faixa, lastModified: Date.now() };
            await FB.salvar(perfilSelecionado.id, dados);
            const fbDados = await FB.carregar(perfilSelecionado.id);
            if (fbDados) {
                const localTs = dados.lastModified || 0;
                const fbTs    = fbDados.lastModified || 0;
                const fbVence = fbTs > localTs || (fbTs === localTs && (fbDados.xp || 0) > xp);
                if (fbVence) {
                    setXp(fbDados.xp || 0);
                    setStreak(fbDados.streak || 0);
                    setMundosData(fbDados.mundos || {});
                    localStorage.setItem(storageKey, JSON.stringify(fbDados));
                }
            }
            setSyncStatus('ok');
            setTimeout(() => setSyncStatus('idle'), 3000);
        } catch(e) {
            console.warn('[Sync] Erro:', e.message);
            setSyncStatus('erro');
            setTimeout(() => setSyncStatus('idle'), 3000);
        }
    };
    // 🔥 Carregar dados do Firebase na primeira montagem (override do localStorage se mais recente)
    useEffect(() => {
        if (!perfil) return;
        if (typeof FB !== 'undefined') {
            FB.carregar(perfilSelecionado.id).then(fbDados => {
                if (!fbDados) return;
                // Usa Firebase se tiver XP maior (dispositivo diferente)
                if ((fbDados.xp || 0) > xp) {
                    setXp(fbDados.xp || 0);
                    setStreak(fbDados.streak || 0);
                    setMundosData(fbDados.mundos || {});
                    localStorage.setItem(storageKey, JSON.stringify(fbDados));
                }
            }).catch(() => {});
        }
    }, []); // só na montagem
    useEffect(() => {
        if (!perfil)
            return;
        saveData();
    }, [xp, mundosData, streak, lastDay, daily, perfil, avatar, faixa]);
    // ── Mascote ao entrar no hub ──────────────────────────────
    useEffect(() => {
        if (tela === 'hub')
            setTimeout(() => Mascote.entrada(), 600);
    }, [tela === 'hub' && perfil]);
    // ── Verificar nível subido ────────────────────────────────
    const F = FAIXAS[faixa];
    const nivelAnterior = useRef(Math.floor((xp - 0) / ((F === null || F === void 0 ? void 0 : F.maxXpNivel) || 60)) + 1);
    useEffect(() => {
        const nivelAtual = Math.floor(xp / ((F === null || F === void 0 ? void 0 : F.maxXpNivel) || 60)) + 1;
        if (nivelAtual > nivelAnterior.current) {
            nivelAnterior.current = nivelAtual;
            mostrarToastNivel(nivelAtual);
            Mascote.nivel();
        }
    }, [xp]);
    const ganharXp = useCallback((val) => {
        Som.xp();
        Mascote.acerto();
        setXp(x => {
            const novo = x + val;
            const dados = { xp: novo, streak, lastDay, mundos: mundosData, perfil, avatar, faixa, lastModified: Date.now() };
            try {
                localStorage.setItem(storageKey, JSON.stringify(dados));
            }
            catch (_a) { }
            // 🔥 Firebase sync
            if (typeof FB !== 'undefined') FB.salvar(perfilSelecionado.id, dados).catch(() => {});
            return novo;
        });
        setXpVal(val);
        setShowXp(true);
        setTimeout(() => setShowXp(false), 1200);
        setCombo(c => {
            const nc = c + 1;
            if (nc >= 3) {
                Som.combo(nc);
                Mascote.combo(nc);
                if (navigator.vibrate)
                    navigator.vibrate(nc >= 10 ? [50, 30, 50, 30, 100] : nc >= 5 ? [50, 30, 50] : [60]);
                if (typeof confetti === 'function') {
                    const p = nc >= 10 ? 220 : nc >= 5 ? 130 : 75;
                    confetti({ particleCount: p, spread: nc >= 5 ? 95 : 72, origin: { y: 0.55 }, startVelocity: nc >= 5 ? 38 : 28, ticks: nc >= 10 ? 130 : 80, colors: ['#F97316', '#FBBF24', '#F59E0B', '#6366F1', '#EF4444', '#EC4899'] });
                }
                setShowCombo(true);
                setTimeout(() => setShowCombo(false), 1500);
            }
            if (nc >= 6) {
                setParts(true);
                setTimeout(() => setParts(false), 1500);
            }
            return nc;
        });
        if (mundoAtual)
            setMundosData(md => {
                const novo = Object.assign(Object.assign({}, md), { [mundoAtual.id]: (md[mundoAtual.id] || 0) + 1 });
                return novo;
            });
    }, [mundoAtual, streak, perfil, avatar, faixa]);
    const terminarJogo = () => {
        setDaily(d => ({ ...d, activities: Math.min((d.activities || 0) + 1, 3), lastPlayed: Date.now() }));
        setTela('mundo');
    };
    const props = { onFim: terminarJogo, onXp: ganharXp, faixa };
    const JOGOS_YOUNG = {
        abc: () => React.createElement(JogoABC_Young, Object.assign({}, props)),
        vogais: () => React.createElement(JogoVogais_Young, Object.assign({}, props)),
        numeros: () => React.createElement(JogoNumeros_Young, Object.assign({}, props)),
        cores: () => React.createElement(JogoCores_Young, Object.assign({}, props)),
        formas: () => React.createElement(JogoFormas_Young, Object.assign({}, props)),
        memoria: () => React.createElement(JogoMemoria_Young, Object.assign({}, props)),
    };
    const JOGOS_OLDER = {
        leitura: () => React.createElement(JogoLacuna_Older, Object.assign({}, props)),
        soletrar: () => React.createElement(JogoSoletrar_Older, Object.assign({}, props)),
        matematica: () => React.createElement(JogoMat_Older, Object.assign({}, props)),
        calendario: () => React.createElement(JogoCalendario_Older, Object.assign({}, props)),
        diferente: () => React.createElement(JogoDiferente_Older, Object.assign({}, props)),
        memoria2: () => React.createElement(JogoMemoria_Older, Object.assign({}, props)),
    };
    const jogoFn = faixa === 'young' ? (JOGOS_YOUNG[jogoAtual] || null) : (JOGOS_OLDER[jogoAtual] || null);
    const jogoRender = jogoFn ? jogoFn() : null;
    return (React.createElement("div", { style: { minHeight: '100vh', background: '#030712', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', padding: '16px' } },
        React.createElement("style", null, `
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800;900&family=Nunito:wght@600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        input::placeholder{color:rgba(255,255,255,.38);}
        @keyframes slideIn{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
        @keyframes popIn{from{transform:scale(.3) rotate(-15deg);opacity:0}70%{transform:scale(1.15) rotate(4deg)}to{transform:scale(1) rotate(0);opacity:1}}
        @keyframes starPop{0%{transform:scale(0) rotate(-30deg);opacity:0}60%{transform:scale(1.4) rotate(8deg)}100%{transform:scale(1);opacity:1}}
        @keyframes mascotBreathe{0%,100%{transform:scale(1) translateY(0) rotate(-2deg)}50%{transform:scale(1.03) translateY(-6px) rotate(2deg)}}
        @keyframes correctPop{0%{transform:scale(1)}40%{transform:scale(1.1)}100%{transform:scale(1)}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
        @keyframes xpBurst{0%{transform:translate(-50%,-50%) scale(0);opacity:1}50%{transform:translate(-50%,-60%) scale(1.1);opacity:1}100%{transform:translate(-50%,-80%) scale(.8);opacity:0}}
        @keyframes comboPop{0%{transform:translate(-50%,-50%) scale(0) rotate(-8deg);opacity:1}30%{transform:translate(-50%,-50%) scale(1.15) rotate(3deg);opacity:1}70%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-70%) scale(.8);opacity:0}}
        @keyframes particleUp{0%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(-210px) scale(.3) rotate(360deg);opacity:0}}
        @keyframes twinkle{0%{opacity:.12}100%{opacity:.8}}
        @keyframes comboPulse{0%{transform:scale(1);filter:brightness(1)}100%{transform:scale(1.22);filter:brightness(1.5) drop-shadow(0 0 6px rgba(255,255,255,.7))}}
        @keyframes hintGlow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.4) drop-shadow(0 0 14px rgba(249,115,22,.85))}}
        @keyframes owlReact{0%{transform:scale(1)}30%{transform:scale(1.55) rotate(-12deg)}70%{transform:scale(1.15) rotate(6deg)}100%{transform:scale(1)}}
        @keyframes owlScratch{0%,100%{transform:translateX(0) rotate(0) scale(1)}15%{transform:translateX(-6px) rotate(-5deg) scale(.97)}35%{transform:translateX(5px) rotate(4deg) scale(1.03)}55%{transform:translateX(-4px) rotate(-3deg) scale(.98)}75%{transform:translateX(3px) rotate(2deg) scale(1.01)}}
        @keyframes mascotCelebrate{0%{transform:scale(1) rotate(0)}25%{transform:scale(1.55) rotate(-15deg) translateY(-8px)}55%{transform:scale(1.35) rotate(12deg) translateY(-12px)}80%{transform:scale(1.1) rotate(-5deg) translateY(-4px)}100%{transform:scale(1) rotate(0) translateY(0)}}
        @keyframes toastSlideIn{0%{opacity:0;transform:translateX(-50%) translateY(-80px)}18%{opacity:1;transform:translateX(-50%) translateY(0)}70%{opacity:1;transform:translateX(-50%) translateY(0)}100%{opacity:0;transform:translateX(-50%) translateY(-80px)}}
        @keyframes spinSync{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
        @keyframes levelFlash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
      `),
        React.createElement(Particulas, { ativo: parts }),
        React.createElement(XpBurst, { val: xpVal, show: showXp }),
        showCombo && React.createElement(ComboBadge, { count: combo, faixa: faixa }),
        React.createElement("div", { style: { width: 375, maxWidth: '100%', background: '#1A1A2E', borderRadius: 46, padding: 10,
                boxShadow: '0 32px 90px rgba(0,0,0,.95),inset 0 0 0 1px rgba(251,191,36,.1)' } },
            React.createElement("div", { style: { background: '#111', borderRadius: '14px 14px 0 0', height: 28, display: 'flex',
                    alignItems: 'center', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 72, height: 6, background: '#1A1A2E', borderRadius: 8 } })),
            React.createElement("div", { style: { background: '#0F172A', borderRadius: '0 0 8px 8px', height: 665,
                    overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' } },
                React.createElement("div", { key: tela + jogoAtual, style: { flex: 1, display: 'flex', flexDirection: 'column',
                        overflow: 'hidden', animation: 'slideIn .22s ease both' } },
                    parental && (React.createElement(PainelParental, { perfil: perfilSelecionado, faixa: faixa, xp: xp, streak: streak, mundosData: mundosData, daily: daily, onVoltar: () => setParental(false) })),
                    !parental && tela === 'hub' && (React.createElement(Hub, { xp: xp, streak: streak, perfil: perfil, avatar: avatar, faixa: faixa, mundosData: mundosData, daily: daily, onMundo: (m) => { setMundoAtual(m); setTela('mundo'); }, onLogout: onLogout, onParent: () => setParental(true), onSync: sincronizar, syncStatus: syncStatus })),
                    tela === 'mundo' && mundoAtual && (React.createElement(MenuMundo, { mundo: mundoAtual, faixa: faixa, estrelas: mundosData[mundoAtual.id] || 0, onJogo: (id) => { setJogoAtual(id); setCombo(0); setTela('jogo'); }, onVoltar: () => setTela('hub') })),
                    tela === 'jogo' && jogoRender)),
            React.createElement("div", { style: { background: '#111', borderRadius: '0 0 36px 36px', height: 22, display: 'flex',
                    alignItems: 'center', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 82, height: 4, background: '#1A1A2E', borderRadius: 4 } }))),
        React.createElement("p", { style: { marginTop: 12, color: 'rgba(100,80,60,.45)', fontFamily: 'Nunito,sans-serif',
                fontWeight: 700, fontSize: '.68rem', textAlign: 'center' } }, "LerBem \u00B7 v1.0 \u00B7 XP persistente \u00B7 Sons \u00B7 Mascote \uD83E\uDD89")));
}


export function mountLegacyApp(rootElement) {
  createRoot(rootElement).render(React.createElement(App, null));
}
