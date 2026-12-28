import React from 'react';
import ProfileScreen from '../components/ProfileScreen.jsx';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import { FAIXAS, rand } from '../games/shared.js';
import { FB } from '../services/firebase.js';
import { loadProfiles, saveProfiles } from '../services/storage.js';
import { hashPin } from '../services/profiles.js';
import { prepararPerfil, entrarComCodigo } from '../services/sincronizacao.js';

const { useState } = React;

function Cadastro({ onEntrar, onVoltar, onEncontrar, onSelect, onCodigo }) {
    const [passo, setPasso] = useState(1); // 1=nome+idade  2=avatar  3=PIN
    const [verCodigo, setVerCodigo] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [msgCodigo, setMsgCodigo] = useState('');
    const [nome, setNome] = useState('');
    const [faixaSel, setFaixaSel] = useState(''); // 'young' | 'older'
    const [avatar, setAvatar] = useState(0);
    const [erroIdade, setErroIdade] = useState('');
    const [pin, setPin] = useState('');
    const [pinConfirm, setPinConfirm] = useState('');
    const [pinFase, setPinFase] = useState('criar'); // 'criar' | 'confirmar'
    const [pinErro, setPinErro] = useState('');
    const [pinShake, setPinShake] = useState(false);
    /* faixa derivada automaticamente da idade */
    const faixaAuto = faixaSel || 'young';
    const F = FAIXAS[faixaAuto];
    const avataresYoung = ['🐣', '🐸', '🦊', '🐨', '🐮', '🦄', '🐰', '🐯'];
    const avataresOlder = ['🦅', '🦁', '🐺', '🦋', '🦊', '🐬', '🦉', '🐉'];
    const avatares = faixaAuto === 'young' ? avataresYoung : avataresOlder;
    /* Validar passo 1 */
    const usarCodigo = async () => {
        setMsgCodigo('A procurar…');
        const r = await onCodigo(codigo);
        if (!r.ok) setMsgCodigo(r.erro);
    };
    const avancar = () => {
        if (!nome.trim()) {
            setErroIdade('Escreve o teu nome!');
            return;
        }
        if (!faixaSel) {
            setErroIdade('Escolhe a tua idade!');
            return;
        }
        setErroIdade('');
        const existente = onEncontrar ? onEncontrar(nome, faixaSel) : null;
        if (existente && onSelect) {
            onSelect(existente);
            return;
        }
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
    const idadeValida = Boolean(faixaSel);
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '20px 16px', gap: 14,
            background: 'linear-gradient(160deg,#F97316,#EC4899 55%,#6366F1)',
            position: 'relative', overflow: 'hidden' } },
        passo !== 1 && [...Array(14)].map((_, i) => (React.createElement("div", { key: i, style: { position: 'absolute', left: `${rand(2, 98)}%`, top: `${rand(2, 98)}%`,
                width: rand(2, 4), height: rand(2, 4), borderRadius: '50%', background: '#fff',
                opacity: Math.random() * .5 + .1, pointerEvents: 'none',
                animation: `twinkle ${rand(2, 5)}s ease-in-out ${rand(0, 3)}s infinite alternate` } }))),
        passo !== 1 && React.createElement("div", { style: { textAlign: 'center', position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { fontSize: '3.4rem', animation: 'mascotBreathe 3s ease-in-out infinite',
                    filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.4))' } }, "\uD83E\uDD89"),
            React.createElement("h1", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.9rem',
                    color: '#fff', margin: '4px 0 2px', textShadow: '3px 3px 0 rgba(0,0,0,.3)', letterSpacing: -1 } },
                "Wykenwi ",
                React.createElement("span", { style: { color: '#FBBF24' } }, "School")),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.78rem',
                    color: 'rgba(255,255,255,.6)', margin: 0 } }, "Ler bem \u00E9 o come\u00E7o! \uD83D\uDCDA")),
        passo === 1 && (React.createElement("div", { style: { width: '100%', maxWidth: 330, display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 14, textAlign: 'center', color: '#fff', position: 'relative', zIndex: 1 } },
            React.createElement("h1", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 30, margin: 0, color: '#fff' } }, "Wykenwi School \uD83C\uDF08"),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 18, margin: 0 } }, "Como te chamas?"),
            React.createElement("input", { value: nome, maxLength: 14, autoComplete: 'off', placeholder: 'O teu nome', 'aria-label': 'O teu nome',
                onChange: e => { setNome(e.target.value); setErroIdade(''); },
                onKeyDown: e => e.key === 'Enter' && avancar(),
                style: { width: '100%', maxWidth: 300, border: 0, borderRadius: 18, padding: 14, fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                    fontSize: 20, textAlign: 'center', color: '#1C1917', background: '#fff', outline: 'none', boxShadow: '0 4px 0 rgba(0,0,0,.2)' } }),
            React.createElement("p", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 18, margin: 0 } }, "Quantos anos tens?"),
            React.createElement("div", { role: 'radiogroup', 'aria-label': 'Faixa de idade', style: { display: 'flex', gap: 12, width: '100%' } },
                ['young', 'older'].map(k => {
                    const FK = FAIXAS[k];
                    const on = faixaSel === k;
                    return React.createElement("button", { key: k, type: 'button', role: 'radio', 'aria-checked': on,
                        onClick: () => { setFaixaSel(k); setAvatar(0); setErroIdade(''); },
                        style: { flex: 1, border: `4px solid ${on ? '#FBBF24' : 'transparent'}`, borderRadius: 24, background: '#fff', color: '#1C1917',
                            padding: '14px 6px', boxShadow: '0 5px 0 rgba(0,0,0,.2)', cursor: 'pointer', textAlign: 'center',
                            fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 17,
                            transform: on ? 'scale(1.05)' : 'scale(1)', transition: 'transform .2s' } },
                        React.createElement("div", { style: { fontSize: 44, lineHeight: 1.1 } }, k === 'young' ? '\uD83C\uDFDD\uFE0F' : '\uD83E\uDE90'),
                        React.createElement("div", null, FK.label),
                        React.createElement("small", { style: { display: 'block', color: '#64748B', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 12, marginTop: 2 } },
                            k === 'young' ? 'Mundo das Ilhas' : 'Mundo dos Planetas'));
                })),
            erroIdade && (React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 15, color: '#FEF3C7', animation: 'shake .3s ease' } },
                "\u26A0\uFE0F ", erroIdade)),
            React.createElement("button", { type: 'button', onClick: avancar, disabled: !nome.trim() || !faixaSel,
                style: { width: '100%', maxWidth: 300, minHeight: 58, border: 0, borderRadius: 20, background: '#fff', color: '#C2410C',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 24, boxShadow: '0 5px 0 rgba(0,0,0,.25)',
                    opacity: (!nome.trim() || !faixaSel) ? .5 : 1, cursor: (!nome.trim() || !faixaSel) ? 'not-allowed' : 'pointer' } }, "Entrar \u25B6"),
            verCodigo
                ? React.createElement("div", { style: { width: '100%', maxWidth: 300, display: 'flex', flexDirection: 'column', gap: 8 } },
                    React.createElement("input", { value: codigo, maxLength: 20, autoCapitalize: 'characters', autoComplete: 'off', placeholder: 'Ex.: KENNY', 'aria-label': 'Código do perfil',
                        onChange: e => { setCodigo(e.target.value.toUpperCase()); setMsgCodigo(''); },
                        onKeyDown: e => e.key === 'Enter' && usarCodigo(),
                        style: { border: 0, borderRadius: 16, padding: 12, fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 20, textAlign: 'center', letterSpacing: 2,
                            color: '#1C1917', background: '#fff', outline: 'none', boxShadow: '0 4px 0 rgba(0,0,0,.2)' } }),
                    React.createElement("button", { type: 'button', onClick: usarCodigo, disabled: !codigo.trim(),
                        style: { minHeight: 50, border: 0, borderRadius: 16, background: '#FBBF24', color: '#78350F', fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 18,
                            boxShadow: '0 4px 0 rgba(0,0,0,.25)', opacity: codigo.trim() ? 1 : .5, cursor: codigo.trim() ? 'pointer' : 'not-allowed' } }, "Buscar o meu perfil"),
                    msgCodigo && React.createElement("div", { style: { color: '#FEF3C7', fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 14 } }, msgCodigo))
                : React.createElement("button", { type: 'button', onClick: () => setVerCodigo(true),
                    style: { background: 'rgba(255,255,255,.22)', border: '2px solid rgba(255,255,255,.6)', borderRadius: 14, color: '#fff', fontFamily: 'Nunito,sans-serif',
                        fontWeight: 800, fontSize: 15, padding: '8px 16px', cursor: 'pointer' } }, "\uD83D\uDD11 Já tenho um código"),
            onVoltar && React.createElement("button", { type: 'button', onClick: onVoltar, style: { background: 'none', border: 'none', color: 'rgba(255,255,255,.85)',
                    fontFamily: 'Nunito,sans-serif', fontWeight: 800, fontSize: 15, cursor: 'pointer', padding: 6 } }, "\u2190 Voltar"))),
        passo === 2 && (React.createElement("div", { style: { width: '100%', maxWidth: 320, position: 'relative', zIndex: 1 } },
            React.createElement("div", { style: { background: 'rgba(15,23,42,.38)', borderRadius: 24, padding: '18px 16px',
                    border: '1px solid rgba(255,255,255,.15)' } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
                        background: `${F.cor}22`, borderRadius: 14, padding: '8px 12px',
                        border: `1.5px solid ${F.cor}44` } },
                    React.createElement("span", { style: { fontSize: '1.3rem' } }, F.emoji),
                    React.createElement("div", { style: { flex: 1 } },
                        React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                                fontSize: '.88rem', color: F.cor } },
                            nome),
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
            React.createElement("div", { style: { background: 'rgba(15,23,42,.38)', borderRadius: 24, padding: '22px 18px',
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

const normalizar = t => String(t || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// A app abre directamente no ecrã de nome + idade (sem lista de perfis).
// Quem já tem perfil com o mesmo nome e faixa entra nele e mantém o progresso.
export default function ProfilesScreen({ onSelect }) {
  const [aEntrar, setAEntrar] = useState(false);
  // Antes de entrar: garante o código do perfil e traz o progresso da nuvem (se houver rede).
  const entrar = async perfil => {
    setAEntrar(true);
    const pronto = await prepararPerfil(perfil);
    onSelect(pronto);
  };
  const createProfile = (nome, avatarEmoji, faixa, pin) => {
    const id = nome.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
    const profile = { id, nome, avatar: avatarEmoji, faixa, pinHash: hashPin(pin) };
    const list = loadProfiles(DEFAULT_PROFILES);
    list.push(profile);
    saveProfiles(list);
    FB.salvarPerfis(list).catch(() => {});
    entrar(profile);
  };
  const procurar = (nome, faixa) =>
    loadProfiles(DEFAULT_PROFILES).find(p => normalizar(p.nome) === normalizar(nome) && p.faixa === faixa) || null;
  const comCodigo = async codigo => {
    const r = await entrarComCodigo(codigo);
    if (r.ok) onSelect(r.perfil);
    return r;
  };
  return React.createElement('div', { style: { minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' } },
    React.createElement(Cadastro, { onEntrar: createProfile, onEncontrar: procurar, onSelect: entrar, onCodigo: comCodigo }),
    aEntrar && React.createElement('div', { role: 'status', style: { position: 'absolute', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(15,23,42,.55)', color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 22, textAlign: 'center', padding: 20 } }, '\u2601\uFE0F A buscar o teu progresso\u2026'));
}
