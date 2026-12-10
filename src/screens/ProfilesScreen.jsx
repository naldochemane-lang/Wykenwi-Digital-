import React from 'react';
import ProfileScreen from '../components/ProfileScreen.jsx';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import { FAIXAS, rand } from '../games/shared.js';
import { FB } from '../services/firebase.js';
import { loadProfiles, saveProfiles } from '../services/storage.js';
import { hashPin } from '../services/profiles.js';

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

export default function ProfilesScreen({ onSelect }) {
  const [creating, setCreating] = React.useState(false);
  const createProfile = (nome, avatarEmoji, faixa, pin) => {
    const id = nome.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
    const profile = { id, nome, avatar: avatarEmoji, faixa, pinHash: hashPin(pin) };
    const list = loadProfiles(DEFAULT_PROFILES);
    list.push(profile);
    saveProfiles(list);
    FB.salvarPerfis(list).catch(() => {});
    onSelect(profile);
  };
  return creating
    ? React.createElement('div', { style: { minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' } }, React.createElement(Cadastro, { onEntrar: createProfile, onVoltar: () => setCreating(false) }))
    : React.createElement('div', { style: { minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' } }, React.createElement(ProfileScreen, { onSelecionar: onSelect, onNovoPerfil: () => setCreating(true), faixas: FAIXAS, firebaseApi: FB }));
}
