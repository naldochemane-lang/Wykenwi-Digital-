import { useEffect, useMemo, useRef, useState } from 'react';
import { AdultGateDialog } from './PrototypeDialogs.jsx';
import { ligarTelaInteira } from '../services/telaInteira.js';
import BotaoInstalar from './BotaoInstalar.jsx';
import './mapa-magico.css';
import Missoes from './Missoes.jsx';
import Colecao, { chapeu, estiloMoldura, lerAdorno } from './Colecao.jsx';
import Avatar from './Avatar.jsx';

// Menu inicial das duas faixas: ilhas (4–6 anos) e planetas (7–9 anos).
// Os mundos vêm de worlds.js (props mundosYoung / mundosOlder).
// Faixa 4–6: só os ids em DISPONIVEIS_YOUNG abrem; os outros mostram "Em breve".
// Faixa 7–9: todos os mundos estão activos.
const DISPONIVEIS_YOUNG = ['baloes', 'animais', 'frutos', 'sombras', 'musica', 'pontos', 'mesa', 'pescaria'];

// Jogos de contas (7–9 anos): saem do mapa e ficam juntos em "Treino Rápido".
const TREINO = ['matematica', 'tabuada'];

const PASSO = 170;
const TOPO = 150;
const MASCOTE = { young: '🦉', older: '🚀' };
const DESVIO = { young: 108, older: 96 };
const CEU = ['manha', 'dia', 'tarde', 'noite'];
const ORB = ['🌅', '☀️', '🌇', '🌙'];
const CONFETES = ['⭐', '✨', '🎈', '💛', '🟣', '🌟'];
const FALA = { abc: 'Vamos aprender as letras!', contar: 'Vamos contar!' };
const ESTRELAS = Array.from({ length: 34 }, (_, i) => ({ l: (i * 53) % 100, t: (i * 29 + 13) % 100, d: (i % 7) * 0.35 }));

const horaDoDia = () => {
  const h = new Date().getHours();
  return h < 6 || h >= 19 ? 3 : h < 11 ? 0 : h < 17 ? 1 : 2;
};

let audio;
function beep(freq, dur = 0.13) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.05, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + dur);
  } catch (e) { /* sem som */ }
}

// Brinquedos da Loja (os mesmos preços de loja.html e jogos/economia.js).
const BRINQUEDOS = [['bola', 200], ['carro', 35], ['lousa', 50]];

// Estrelas e meticais da carteira da criança: os mesmos valores que a Loja mostra.
// Ficam guardados por perfil (ver economia.js): p:<id do perfil>:<chave>.
function lerCarteira() {
  try {
    const id = sessionStorage.getItem('wk-perfil') || '_';
    const n = k => Number(localStorage.getItem(`p:${id}:${k}`)) || 0;
    const estrelas = n('wykenwi_estrelas'), mt = n('wykenwi_saldo_mt');
    let tem = [];
    try { tem = JSON.parse(localStorage.getItem(`p:${id}:wykenwi_itens_comprados`)) || []; } catch (e) { /* lista vazia */ }
    // as estrelas contam porque se trocam por MT no banco da Loja (1 ⭐ = 5 MT)
    const podeComprar = BRINQUEDOS.some(([b, preco]) => mt + estrelas * 5 >= preco && !tem.includes(b) && !tem.includes('brinq_' + b));
    return { estrelas, mt, podeComprar };
  } catch (e) {
    return { estrelas: 0, mt: 0 };
  }
}

export default function MapaMagico({
  perfil, avatar, faixa = 'young', mundosData = {}, mundosYoung = [], mundosOlder = [],
  onStartAbc, onMundo, onParent, onLogout, onOpenSettings,
  soundEnabled = true, animationsEnabled = true,
  avatarOriginal, onAvatar,
}) {
  const older = faixa === 'older';
  const [adorno, setAdorno] = useState(lerAdorno);
  const tipo = older ? 'older' : 'young';
  const lista = (older ? mundosOlder : mundosYoung) || [];
  const noMapa = older ? lista.filter(m => !TREINO.includes(m.id)) : lista;
  const treino = older ? lista.filter(m => TREINO.includes(m.id)) : [];
  const [verTreino, setVerTreino] = useState(false);
  const nome = perfil || 'Amigo';

  const [sel, setSel] = useState(0);
  const [folha, setFolha] = useState(false);
  const [fala, setFala] = useState(`Olá, ${nome}! 👋`);
  const [ceu, setCeu] = useState(horaDoDia);
  const [gate, setGate] = useState(null);
  const [abanar, setAbanar] = useState(-1);
  const [conf, setConf] = useState([]);
  const [pulo, setPulo] = useState(0);
  const [menu, setMenu] = useState(false);
  const [pagina, setPagina] = useState(null); // 'loja' | 'brincar'
  const [fundoPagina, setFundoPagina] = useState('#FFF7ED');
  const [semVoltar, setSemVoltar] = useState(false);
  const [carteira, setCarteira] = useState(lerCarteira);
  // Actualiza ao fechar a Loja/Hora de brincar, ao voltar à app e quando um jogo grava estrelas.
  useEffect(() => {
    const ler = () => setCarteira(lerCarteira());
    ler();
    window.addEventListener('focus', ler);
    window.addEventListener('storage', ler);
    return () => { window.removeEventListener('focus', ler); window.removeEventListener('storage', ler); };
  }, [pagina]);
  // "← Voltar" dentro da Loja / Hora de brincar fecha a janela e volta ao mapa.
  useEffect(() => {
    if (!pagina) return undefined;
    const ouvir = e => { if (e.data && e.data.tipo === 'wk-sair') setPagina(null); };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, [pagina]);
  const mundoRef = useRef(null);
  const raizRef = useRef(null);
  const timers = useRef([]);
  const agendar = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Ao mudar de faixa, recomeça no primeiro mundo, com o mapa em baixo.
  useEffect(() => {
    setSel(0);
    setFolha(false);
    setFala(`Olá, ${nome}! 👋`);
    setCeu(older ? 0 : horaDoDia());
    if (mundoRef.current) mundoRef.current.scrollTop = 1e5;
  }, [faixa]); // eslint-disable-line react-hooks/exhaustive-deps

  const nos = useMemo(() => noMapa.map((m, i) => ({
    ...m,
    x: i % 2 ? 0.68 : 0.32,
    y: TOPO + (noMapa.length - 1 - i) * PASSO,
    on: older || DISPONIVEIS_YOUNG.includes(m.id),
  })), [lista, older]);
  const altura = TOPO + Math.max(0, nos.length - 1) * PASSO + 300;

  let d = '';
  nos.forEach((n, i) => {
    const p = [n.x * 100, n.y - 10];
    if (i === 0) { d = `M${p[0]},${p[1]}`; return; }
    const a = [nos[i - 1].x * 100, nos[i - 1].y - 10];
    const my = (a[1] + p[1]) / 2;
    d += ` C${a[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`;
  });

  const estrelas = n => Math.min(Number(mundosData[n.id] || 0), n.max || 15);
  const cheias = n => Math.floor(estrelas(n) / ((n.max || 15) / 3));

  const escolher = i => {
    const n = nos[i];
    setSel(i);
    setMenu(false);
    setVerTreino(false);
    setPulo(p => p + 1);
    setFala(n.on ? (FALA[n.id] || n.desc || n.nome) : 'Em breve! 🔒');
    if (soundEnabled) beep(380 + i * 90);
    if (n.on) setFolha(true);
    else { setFolha(false); setAbanar(i); agendar(() => setAbanar(-1), 450); }
    const w = mundoRef.current;
    if (w) w.scrollTo({ top: n.y - w.clientHeight / 2, behavior: 'smooth' });
  };

  const abrir = n => {
    const mundo = lista.find(m => m.id === n.id);
    if (!older && n.id === 'abc') onStartAbc && onStartAbc();
    else if (mundo && onMundo) onMundo(mundo);
  };

  const jogar = e => {
    const n = nos[sel];
    if (!n || !n.on) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = raizRef.current.getBoundingClientRect();
    const x = r.left - p.left + r.width / 2;
    const y = r.top - p.top;
    setConf(Array.from({ length: 22 }, (_, k) => {
      const a = Math.random() * Math.PI;
      const dist = 60 + Math.random() * 110;
      return { id: `${Date.now()}-${k}`, x, y, e: CONFETES[k % CONFETES.length],
        dx: Math.cos(a) * dist * (Math.random() < 0.5 ? -1 : 1), dy: -Math.sin(a) * dist - 20, r: Math.random() * 540 - 270 };
    }));
    if (soundEnabled) { beep(784, 0.2); agendar(() => beep(1046, 0.25), 120); }
    agendar(() => setConf([]), 1000);
    agendar(() => abrir(n), 650);
  };

  const confirmar = label => {
    setGate(null);
    if (label === 'Área dos pais' && onParent) onParent();
    if (label === 'Trocar criança' && onLogout) onLogout();
  };

  // Loja e Hora de brincar abrem por cima do mapa, dentro da app.
  const PAGINAS = { loja: ['🛍️ Loja', 'loja.html'], brincar: ['⚽ Hora de brincar', 'brincar.html'], surpresa: ['🎲 Jogar Surpresa', `surpresa.html?faixa=${faixa}${soundEnabled ? '' : '&som=0'}`] };
  // A página ocupa o ecrã todo, com a cor do próprio jogo. O "← Voltar" do jogo faz o resto:
  // se veio da Loja volta à Loja; se veio do mapa volta ao mapa.
  const aoCarregarPagina = e => {
    const f = e.currentTarget;
    ligarTelaInteira(f);
    try {
      const d = f.contentDocument;
      const cor = d.defaultView.getComputedStyle(d.body).backgroundColor;
      if (cor && cor !== 'rgba(0, 0, 0, 0)') setFundoPagina(cor);
      const eLoja = /loja\.html/.test(d.location.pathname);
      const daLoja = /loja\.html/.test(d.referrer || '');
      let achou = false;
      d.querySelectorAll('a, button').forEach(x => {
        if (!/voltar/i.test(x.textContent)) return;
        achou = true;
        x.addEventListener('click', ev => {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (!eLoja && daLoja) d.location.href = 'loja.html'; else setPagina(null);
        }, true);
      });
      setSemVoltar(!achou);
    } catch (err) { setSemVoltar(true); }
  };

  const cur = nos[sel];
  const classe = `mp-root ${older ? 'mp-w-older mp-t-espaco' : `mp-t-${CEU[ceu]}`}${animationsEnabled ? '' : ' mp-noanim'}`;

  return (
    <main ref={raizRef} className={classe} aria-label="Mapa das actividades">
      <div className="mp-sky" aria-hidden="true">
        <div className="mp-tw">
          {ESTRELAS.map((s, i) => <i key={i} style={{ left: `${s.l}%`, top: `${s.t}%`, animationDelay: `${s.d}s` }} />)}
        </div>
        {older
          ? <div className="mp-orb">🪐</div>
          : <button type="button" className="mp-orb" style={{ pointerEvents: 'auto' }} aria-label="Mudar a hora do dia"
              onClick={() => { setCeu(c => (c + 1) % 4); if (soundEnabled) beep(600); }}>{ORB[ceu]}</button>}
        <span className="mp-cl" style={{ top: 130, animationDuration: '38s' }}>☁️</span>
        <span className="mp-cl" style={{ top: 330, animationDuration: '55s', animationDelay: '-20s' }}>☁️</span>
        <span className="mp-cl" style={{ top: 520, animationDuration: '46s', animationDelay: '-35s' }}>☁️</span>
      </div>

      <header className="mp-hud">
        <div className="mp-esq">
          <div className="mp-who">
            <b aria-hidden="true" style={{ position: 'relative', ...estiloMoldura(adorno) }}><Avatar valor={avatar || MASCOTE[tipo]} />
              {chapeu(adorno) && <span style={{ position: 'absolute', left: 0, right: 0, top: adorno === 'oculos' ? '15%' : '-45%', fontSize: '.65em', textAlign: 'center' }}>{chapeu(adorno)}</span>}
            </b>
            <span className="mp-pill mp-nome">{nome}</span>
          </div>
          <div className="mp-atalhos">
            <button type="button" className={`mp-atalho mp-loja${carteira.podeComprar ? ' mp-alerta' : ''}`}
              aria-label={carteira.podeComprar ? 'Loja: já podes comprar um brinquedo' : 'Loja'} onClick={() => setPagina('loja')}>🛍️{carteira.mt > 0 ? ` ${carteira.mt} MT` : ''}</button>
            <button type="button" className="mp-atalho mp-brincar" aria-label="Hora de brincar" onClick={() => setPagina('brincar')}>⚽</button>
            <button type="button" className="mp-atalho mp-surpresa" aria-label="Jogar surpresa" onClick={() => setPagina('surpresa')}>🎲</button>
            {treino.length > 0 && (
              <button type="button" className="mp-atalho" style={{ background: '#FDE68A' }} aria-label="Treino Rápido" aria-expanded={verTreino}
                onClick={() => { setFolha(false); setVerTreino(v => !v); }}>⚡</button>
            )}
          </div>
        </div>
        <div className="mp-who">
          <span className="mp-pill" aria-label={`${carteira.estrelas} estrelas`}>⭐ {carteira.estrelas}</span>
          <button type="button" className="mp-ib" aria-label="Abrir definições de som e animação" onClick={onOpenSettings}>⚙️</button>
          <button type="button" className="mp-ib" aria-label="Menu dos pais" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}>👪</button>
        </div>
      </header>

      {menu && (
        <div className="mp-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => { setMenu(false); setGate('Área dos pais'); }}>🔐 Área dos pais</button>
          <button type="button" role="menuitem" onClick={() => { setMenu(false); setGate('Trocar criança'); }}>↩ Trocar criança</button>
        </div>
      )}

      <div className="mp-world" ref={mundoRef}>
        <div className="mp-map" style={{ height: altura }}>
          <svg viewBox={`0 0 100 ${altura}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={d} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 16" vectorEffect="non-scaling-stroke" />
          </svg>

          {nos.map((n, i) => (
            <button key={n.id} type="button"
              className={`mp-isl mp-pop${n.on ? '' : ' mp-lk'}${i === sel ? ' mp-sel' : ''}${abanar === i ? ' mp-shake' : ''}`}
              style={{ left: `${n.x * 100}%`, top: n.y, '--c': n.cor, '--d': `${i * 0.5}s`, '--p': `${i * 0.12}s` }}
              aria-label={`${n.nome}${n.on ? `, ${cheias(n)} de 3 estrelas` : ', em breve'}`}
              onClick={() => escolher(i)}>
              <span className="mp-fl">
                {!n.on && <span className="mp-lock">🔒</span>}
                <span className="mp-em">{n.emoji}</span>
                <span className="mp-ground" />
                <span className="mp-lab">{n.nome}</span>
                {n.on && (
                  <span className="mp-sr">
                    {[0, 1, 2].map(k => <span key={k} className={k < cheias(n) ? 'mp-f' : 'mp-e'}>★</span>)}
                  </span>
                )}
              </span>
            </button>
          ))}

          {cur && (
            <div className="mp-mascot" style={{ left: `${cur.x * 100}%`, top: cur.y - DESVIO[tipo] }}>
              <span className="mp-bub">{fala}</span>
              <span key={pulo} className="mp-mm mp-jump">{MASCOTE[tipo]}</span>
            </div>
          )}
        </div>
      </div>

      <section className={`mp-sheet${folha && cur && cur.on ? ' mp-on' : ''}`} style={{ '--c': cur ? cur.cor : '#F97316' }} aria-live="polite">
        {cur && (
          <>
            <div className="mp-sh-top">
              <div className="mp-sh-ico" style={{ background: `${cur.cor}22` }} aria-hidden="true">{cur.emoji}</div>
              <div className="mp-sh-tx">
                <h3>{cur.nome}</h3>
                <div className="mp-bar"><i style={{ width: `${(estrelas(cur) / (cur.max || 15)) * 100}%` }} /></div>
                <small>⭐ {estrelas(cur)} de {cur.max || 15}</small>
              </div>
              <button type="button" className="mp-x" aria-label="Fechar" onClick={() => setFolha(false)}>✕</button>
            </div>
            <button type="button" className="mp-play" onClick={jogar}>▶ Jogar</button>
          </>
        )}
      </section>

      {verTreino && treino.length > 0 && (
        <section className="mp-sheet mp-on" aria-label="Treino Rápido" style={{ zIndex: 60 }}>
          <div className="mp-sh-top">
            <div className="mp-sh-tx"><h3>⚡ Treino Rápido</h3></div>
            <button type="button" className="mp-x" aria-label="Fechar" onClick={() => setVerTreino(false)}>✕</button>
          </div>
          {treino.map(m => (
            <button key={m.id} type="button" className="mp-play" style={{ '--c': m.cor }}
              onClick={() => onMundo && onMundo(m)}>{m.emoji} {m.nome}</button>
          ))}
        </section>
      )}

      {conf.map(c => (
        <span key={c.id} className="mp-cf" aria-hidden="true"
          style={{ left: c.x, top: c.y, '--dx': `${c.dx}px`, '--dy': `${c.dy}px`, '--r': `${c.r}deg` }}>{c.e}</span>
      ))}

      <BotaoInstalar posicao="absolute" zIndex={11} />

      {pagina && (
        <div className="mp-pagina" role="dialog" aria-label={PAGINAS[pagina][0]} style={{ background: fundoPagina }}>
          <iframe key={pagina} title={PAGINAS[pagina][0]} src={`${import.meta.env.BASE_URL}${PAGINAS[pagina][1]}`}
            allow="autoplay" onLoad={aoCarregarPagina} />
          {semVoltar && <button type="button" className="mp-fechar" aria-label="Voltar ao mapa" onClick={() => setPagina(null)}>✕</button>}
        </div>
      )}

      <AdultGateDialog open={Boolean(gate)} label={gate} onClose={() => setGate(null)} onSuccess={confirmar} />
      <Colecao onAdorno={setAdorno} avatar={avatar} avatarOriginal={avatarOriginal} onAvatar={onAvatar}
        soundEnabled={soundEnabled} animationsEnabled={animationsEnabled} />
      <Missoes faixa={faixa} />
    </main>
  );
}
