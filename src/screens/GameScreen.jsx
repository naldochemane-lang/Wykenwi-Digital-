import React from 'react';
const { useState, useEffect, useCallback, useRef } = React;
import { FB } from '../services/firebase.js';
import { useProgress } from '../hooks/useProgress.js';
import HubScreen from './HubScreen.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { FAIXAS, Mascote, Som, mostrarToastNivel, Particulas, XpBurst, ComboBadge } from '../games/shared.js';
import { MUNDOS_YOUNG, MUNDOS_OLDER } from '../data/worlds.js';
import MenuMundo from '../components/WorldMenu.jsx';
import ParentsScreen from './ParentsScreen.jsx';
import { enviarAgendado } from '../services/sincronizacao.js';
import { loadProfiles, saveProfiles } from '../services/storage.js';
import AvisoMissao from '../components/AvisoMissao.jsx';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import JogoABC_Young from '../games/young/ABCGame.jsx';
import JogoVogais_Young from '../games/young/VowelsGame.jsx';
import JogoNumeros_Young from '../games/young/NumbersGame.jsx';
import JogoCores_Young from '../games/young/ColorsGame.jsx';
import JogoFormas_Young from '../games/young/ShapesGame.jsx';
import JogoMemoria_Young from '../games/young/MemoryGame.jsx';
import ContaComigo from '../ContaComigo.jsx';
import JogoNovo from '../games/JogoNovo.jsx';
import JogoLacuna_Older from '../games/older/ReadingGame.jsx';
import JogoSoletrar_Older from '../games/older/SpellingGame.jsx';
import JogoMat_Older from '../games/older/MathsGame.jsx';
import JogoCalendario_Older from '../games/older/CalendarGame.jsx';
import JogoDiferente_Older from '../games/older/OddOneOutGame.jsx';
import JogoMemoria_Older from '../games/older/MemoryGame.jsx';
import JogoFrases_Older from '../games/older/SentencesGame.jsx';
import JogoQuiz_Older from '../games/older/MozQuizGame.jsx';
import JogoRelogio_Older from '../games/older/ClockGame.jsx';
import JogoSilabas_Older from '../games/older/SyllablesGame.jsx';
import JogoDesafio_Older from '../games/older/DailyChallengeGame.jsx';
import { SettingsDialog } from '../components/PrototypeDialogs.jsx';

// Em telemóveis (ecrã estreito) a app ocupa o ecrã todo; em ecrãs grandes mantém a moldura de telefone.
function useMovel() {
    const q = '(max-width: 600px), (pointer: coarse)';
    const [movel, setMovel] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
    useEffect(() => {
        const mq = window.matchMedia(q);
        const h = e => setMovel(e.matches);
        if (mq.addEventListener) mq.addEventListener('change', h); else mq.addListener(h);
        return () => { if (mq.removeEventListener) mq.removeEventListener('change', h); else mq.removeListener(h); };
    }, []);
    // Em telemóvel a página não desliza: o ecrã fica fixo e só o mapa se move.
    useEffect(() => {
        if (!movel) return undefined;
        const antes = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = antes; };
    }, [movel]);
    return movel;
}

// Estrelas da Loja: cada acerto dá uma estrela, em todos os jogos.
const ACERTOS_POR_ESTRELA = 1;
function creditarAcerto(idPerfil) {
    try {
        const k = n => `p:${idPerfil}:${n}`;
        const c = (Number(localStorage.getItem(k('wk-acertos-estrela'))) || 0) + 1;
        if (c >= ACERTOS_POR_ESTRELA) {
            localStorage.setItem(k('wk-acertos-estrela'), '0');
            localStorage.setItem(k('wykenwi_estrelas'), String((Number(localStorage.getItem(k('wykenwi_estrelas'))) || 0) + 1));
            localStorage.setItem(k('wk-carteira-ts'), String(Date.now()));
            return true;
        }
        localStorage.setItem(k('wk-acertos-estrela'), String(c));
        localStorage.setItem(k('wk-carteira-ts'), String(Date.now()));
    } catch (e) { /* sem armazenamento */ }
    return false;
}

export default function GameScreen({ perfilSelecionado, onLogout }) {
    const movel = useMovel();
    const storageKey = `lerbem_v1_${perfilSelecionado.id}`;
    const faixaInicial = perfilSelecionado.faixa || 'young';
    const { progress: dadosInicio, save: persistProgress } = useProgress(perfilSelecionado.id, {
        xp: 0, streak: 0, lastDay: null, mundos: {},
        perfil: perfilSelecionado.nome, avatar: perfilSelecionado.avatar, faixa: faixaInicial
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [tela, setTela] = useState('hub');
    const [settingsOpen, setSettingsOpen] = useState(false);
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [animationsEnabled, setAnimationsEnabled] = useState(!prefersReducedMotion);
    const [perfil, setPerfil] = useState(dadosInicio.perfil || '');
    const [avatar, setAvatar] = useState(dadosInicio.avatar || '🦉');
    const [avatarOriginal] = useState(() => {
        const v = loadProfiles(DEFAULT_PROFILES).find(p => p.id === perfilSelecionado.id)?.avatarEmoji || perfilSelecionado.avatar;
        return v && !v.startsWith('img:') ? v : (faixaInicial === 'young' ? '🐣' : '🦅');
    });
    // Animal da coleção como foto: fica no progresso e na lista de perfis.
    const escolherAvatar = v => {
        setAvatar(v);
        saveProfiles(loadProfiles(DEFAULT_PROFILES).map(p => p.id === perfilSelecionado.id ? { ...p, avatar: v, avatarEmoji: avatarOriginal } : p));
    };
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
    useEffect(() => {
        const syncHash = () => {
            if (faixa !== 'young') return;
            setTela(window.location.hash === '#jogo' ? 'jogo' : 'hub');
            if (window.location.hash === '#jogo') { setMundoAtual(MUNDOS_YOUNG[0]); setJogoAtual('abc'); }
        };
        syncHash();
        window.addEventListener('hashchange', syncHash);
        return () => window.removeEventListener('hashchange', syncHash);
    }, [faixa]);
    const [showXp, setShowXp] = useState(false);
    const [xpVal, setXpVal] = useState(0);
    const [estrelaLoja, setEstrelaLoja] = useState(false);
    // Jogos com "+1 ⭐" próprio (comum.js) avisam com "wk-juice": a app não repete o aviso nesses.
    const juiceRef = useRef(false);
    useEffect(() => {
        const ouvir = e => { if (e.data && e.data.tipo === 'wk-juice') juiceRef.current = true; };
        window.addEventListener('message', ouvir);
        return () => window.removeEventListener('message', ouvir);
    }, []);
    const [combo, setCombo] = useState(0);
    const [showCombo, setShowCombo] = useState(false);
    const [parts, setParts] = useState(false);
    const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'sync' | 'ok' | 'erro'
    useEffect(() => { juiceRef.current = false; }, [jogoAtual]);
    // Enviar para a nuvem ao voltar ao mapa e quando a app passa para segundo plano.
    useEffect(() => {
        const aoSair = () => { if (document.visibilityState === 'hidden') enviarAgendado(perfilSelecionado, 0); };
        document.addEventListener('visibilitychange', aoSair);
        window.addEventListener('pagehide', aoSair);
        return () => { document.removeEventListener('visibilitychange', aoSair); window.removeEventListener('pagehide', aoSair); };
    }, [perfilSelecionado.id]);
    useEffect(() => { if (tela === 'hub') enviarAgendado(perfilSelecionado, 1500); }, [tela]);
    // ── Guardar sempre que XP ou mundos mudam ────────────────
    // Guardar por perfil individual
    const saveData = (overrides = {}) => {
        const dados = Object.assign({ xp, streak, lastDay, daily, mundos: mundosData, perfil, avatar, faixa, lastModified: Date.now() }, overrides);
        persistProgress(dados);
        // 🔥 Firebase sync automático (silencioso)
        if (typeof FB !== 'undefined') FB.salvar(perfilSelecionado.id, dados).catch(() => {});
        enviarAgendado(perfilSelecionado); // código do perfil: leva o progresso para outros aparelhos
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
                    persistProgress(fbDados);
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
                    persistProgress(fbDados);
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
        if (jogoAtual && creditarAcerto(perfilSelecionado.id) && !juiceRef.current) {
            setEstrelaLoja(true);
            setTimeout(() => setEstrelaLoja(false), 1700);
        }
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
    }, [mundoAtual, jogoAtual, streak, perfil, avatar, faixa]);
    const terminarJogo = () => {
        setDaily(d => ({ ...d, activities: Math.min((d.activities || 0) + 1, 3), lastPlayed: Date.now() }));
        if (faixa === 'young') {
            window.location.hash = 'inicio';
            setTela('hub');
        } else setTela('mundo');
    };
    const iniciarABC = () => {
        setMundoAtual(MUNDOS_YOUNG[0]);
        setJogoAtual('abc');
        setTela('jogo');
        window.location.hash = 'jogo';
    };
    const props = { onFim: terminarJogo, onXp: ganharXp, faixa, soundEnabled, animationsEnabled };
    const JOGOS_YOUNG = {
        abc: () => React.createElement(JogoABC_Young, Object.assign({}, props)),
        vogais: () => React.createElement(JogoVogais_Young, Object.assign({}, props)),
        numeros: () => React.createElement(JogoNumeros_Young, Object.assign({}, props)),
        cores: () => React.createElement(JogoCores_Young, Object.assign({}, props)),
        formas: () => React.createElement(JogoFormas_Young, Object.assign({}, props)),
        pescaria: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'pescaria' })),
        memoria: () => React.createElement(JogoMemoria_Young, Object.assign({}, props)),
        contar: () => React.createElement(ContaComigo, Object.assign({}, props)),
        baloes: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'baloes' })),
        animais: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'animais' })),
        frutos: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'frutos' })),
        sombras: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'sombras' })),
        mesa: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'mesa' })),
        musica: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'musica46' })),
        pontos: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'pontos46' })),
    };
    const JOGOS_OLDER = {
        leitura: () => React.createElement(JogoLacuna_Older, Object.assign({}, props)),
        soletrar: () => React.createElement(JogoSoletrar_Older, Object.assign({}, props)),
        matematica: () => React.createElement(JogoMat_Older, Object.assign({}, props)),
        calendario: () => React.createElement(JogoCalendario_Older, Object.assign({}, props)),
        diferente: () => React.createElement(JogoDiferente_Older, Object.assign({}, props)),
        memoria2: () => React.createElement(JogoMemoria_Older, Object.assign({}, props)),
        tabuada: () => React.createElement(ContaComigo, Object.assign({}, props, { ficheiro: 'numeros-tabuada.html' })),
        salto: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'salto' })),
        ze: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'ze' })),
        voo: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'voo' })),
        corrida: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'corrida' })),
        frases: () => React.createElement(JogoFrases_Older, Object.assign({}, props)),
        quiz: () => React.createElement(JogoQuiz_Older, Object.assign({}, props)),
        relogio: () => React.createElement(JogoRelogio_Older, Object.assign({}, props)),
        silabas: () => React.createElement(JogoSilabas_Older, Object.assign({}, props)),
        desafio: () => React.createElement(JogoDesafio_Older, Object.assign({}, props)),
        musica: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'musica' })),
        pontos: () => React.createElement(JogoNovo, Object.assign({}, props, { jogo: 'pontos' })),
    };
    const jogoFn = faixa === 'young' ? (JOGOS_YOUNG[jogoAtual] || null) : (JOGOS_OLDER[jogoAtual] || null);
    const jogoRender = jogoFn ? jogoFn() : null;
    return (React.createElement("div", { style: movel
            ? { position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, background: '#0F172A', display: 'flex', flexDirection: 'column', overflow: 'hidden', overscrollBehavior: 'none' }
            : { minHeight: '100vh', background: '#030712', display: 'flex', flexDirection: 'column',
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
        estrelaLoja && React.createElement("div", { role: 'status', style: { position: 'fixed', top: 64, left: '50%', transform: 'translateX(-50%)', zIndex: 60,
            background: '#FBBF24', color: '#713F12', borderRadius: 999, padding: '6px 16px', fontWeight: 900, fontSize: 15, boxShadow: '0 3px 0 rgba(0,0,0,.2)', pointerEvents: 'none' } }, "\u2B50 +1 para a Loja!"),
        React.createElement(AvisoMissao, { faixa: faixa, activo: tela === 'jogo' }),
        showCombo && React.createElement(ComboBadge, { count: combo, faixa: faixa }),
        React.createElement("div", { style: movel
                ? { flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', background: '#0F172A' }
                : { width: 375, maxWidth: '100%', background: '#1A1A2E', borderRadius: 46, padding: 10,
                boxShadow: '0 32px 90px rgba(0,0,0,.95),inset 0 0 0 1px rgba(251,191,36,.1)' } },
            !movel && React.createElement("div", { style: { background: '#111', borderRadius: '14px 14px 0 0', height: 28, display: 'flex',
                    alignItems: 'center', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 72, height: 6, background: '#1A1A2E', borderRadius: 8 } })),
            React.createElement("div", { style: { background: '#0F172A', borderRadius: movel ? 0 : '0 0 8px 8px',
                    height: movel ? undefined : 665, flex: movel ? 1 : undefined, minHeight: movel ? 0 : undefined,
                    overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' } },
                React.createElement("div", { key: tela + jogoAtual, style: { flex: 1, display: 'flex', flexDirection: 'column',
                        overflow: 'hidden', animation: 'slideIn .22s ease both' } },
                    parental && (React.createElement(ParentsScreen, { perfil: perfilSelecionado, faixa: faixa, xp: xp, streak: streak, mundosData: mundosData, daily: daily, onVoltar: () => setParental(false) })),
                    !parental && tela === 'hub' && (React.createElement(HubScreen, { xp: xp, streak: streak, perfil: perfil, avatar: avatar, avatarOriginal: avatarOriginal, onAvatar: escolherAvatar, faixa: faixa, mundosData: mundosData, daily: daily, onStartAbc: iniciarABC, onOpenSettings: () => setSettingsOpen(true), soundEnabled: soundEnabled, animationsEnabled: animationsEnabled, onMundo: (m) => { setMundoAtual(m); setTela('mundo'); }, onLogout: onLogout, onParent: () => setParental(true), onSync: sincronizar, syncStatus: syncStatus, faixas: FAIXAS, mundosYoung: MUNDOS_YOUNG, mundosOlder: MUNDOS_OLDER, ProgressBarComponent: ProgressBar })),
                    tela === 'mundo' && mundoAtual && (React.createElement(MenuMundo, { mundo: mundoAtual, faixa: faixa, estrelas: mundosData[mundoAtual.id] || 0, onJogo: (id) => { setJogoAtual(id); setCombo(0); setTela('jogo'); }, onVoltar: () => setTela('hub') })),
                    tela === 'jogo' && jogoRender)),
            !movel && React.createElement("div", { style: { background: '#111', borderRadius: '0 0 36px 36px', height: 22, display: 'flex',
                    alignItems: 'center', justifyContent: 'center' } },
                React.createElement("div", { style: { width: 82, height: 4, background: '#1A1A2E', borderRadius: 4 } }))),
        React.createElement(SettingsDialog, { open: settingsOpen, onClose: () => setSettingsOpen(false), soundEnabled: soundEnabled, animationsEnabled: animationsEnabled, onSoundChange: () => setSoundEnabled(value => !value), onAnimationsChange: () => setAnimationsEnabled(value => !value) }),
        !movel && React.createElement("p", { style: { marginTop: 12, color: 'rgba(100,80,60,.45)', fontFamily: 'Nunito,sans-serif',
                fontWeight: 700, fontSize: '.68rem', textAlign: 'center' } }, "Wykenwi School \u00B7 v1.0 \u00B7 XP persistente \u00B7 Sons \u00B7 Mascote \uD83E\uDD89")));
}
