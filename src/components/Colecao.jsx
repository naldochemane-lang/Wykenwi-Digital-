import { useEffect, useState } from 'react';

const PEIXES = Array.from({ length: 12 }, (_, i) => `f${i}`);

const ANIMAIS = ['cao','crocodilo','elefante','galo','gato','girafa','leao','macaco','ovelha','pato','peixe','sapo','tartaruga','vaca'];
const ADORNOS = [
  ['chapeu', '🎩', 40], ['coroa', '👑', 150], ['oculos', '🕶️', 60], ['laco', '🎀', 30],
  ['ouro', '🟡 Moldura de ouro', 100], ['arco', '🌈 Moldura arco-íris', 200],
];
const perfil = () => sessionStorage.getItem('wk-perfil') || '_';
const chave = k => `p:${perfil()}:${k}`;
const ler = (k, vazio) => { try { return JSON.parse(localStorage.getItem(chave(k))) ?? vazio; } catch { return vazio; } };
const gravar = (k, v) => { try { localStorage.setItem(chave(k), JSON.stringify(v)); } catch { /* sem espaço */ } };

export function lerAdorno() { return ler('wk-adorno', null); }
export function estiloMoldura(a) {
  if (a === 'ouro') return { borderRadius: '50%', boxShadow: '0 0 0 4px #FACC15' };
  if (a === 'arco') return { borderRadius: '50%', boxShadow: '0 0 0 3px #EF4444,0 0 0 6px #FACC15,0 0 0 9px #3B82F6' };
  return {};
}
export const chapeu = a => ADORNOS.find(([id, i]) => id === a && !i.includes(' '))?.[1];

export default function Colecao({ onAdorno }) {
  const [aberto, setAberto] = useState(false);
  const [novo, setNovo] = useState(null);
  const [, redesenhar] = useState(0);
  const todos = ler('wk-album', []);
  const tidos = todos.filter(a => ANIMAIS.includes(a));
  // As imagens dos peixes são as da Pescaria (public/peixes.js).
  useEffect(() => {
    if (!aberto || document.getElementById('wk-peixes')) return;
    const s = Object.assign(document.createElement('script'), { id: 'wk-peixes', src: 'peixes.js', onload: () => redesenhar(n => n + 1) });
    document.head.appendChild(s);
  }, [aberto]);
  const folhas = typeof FOLHAS !== 'undefined' ? FOLHAS : []; // eslint-disable-line no-undef
  const comprados = ler('wk-adornos', []);
  const mt = Number(localStorage.getItem(chave('wykenwi_saldo_mt'))) || 0;
  // Um ovo por cada 3 estrelas ganhas a completar níveis.
  const estrelas = Object.values(ler('wk-niveis', {})).flat().reduce((a, b) => a + (+b || 0), 0);
  const ovos = Math.max(0, Math.min(Math.floor(estrelas / 3), ANIMAIS.length) - tidos.length);

  const abrirOvo = () => {
    const faltam = ANIMAIS.filter(a => !tidos.includes(a));
    if (!ovos || !faltam.length) return;
    const a = faltam[Math.floor(Math.random() * faltam.length)];
    gravar('wk-album', [...todos, a]);
    setNovo(a);
  };
  const usar = (id, preco) => {
    if (!comprados.includes(id)) {
      if (mt < preco) return;
      localStorage.setItem(chave('wykenwi_saldo_mt'), String(mt - preco));
      localStorage.setItem(chave('wk-carteira-ts'), String(Date.now()));
      gravar('wk-adornos', [...comprados, id]);
    }
    const a = lerAdorno() === id ? null : id;
    gravar('wk-adorno', a);
    onAdorno?.(a);
    redesenhar(n => n + 1);
  };
  const botao = { border: 0, borderRadius: 16, padding: '10px 14px', fontWeight: 900, fontSize: '1rem', background: '#FEF3C7', color: '#78350F', cursor: 'pointer' };
  const grelha = { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, margin: '10px 0' };

  if (!aberto) return (
    <button type="button" onClick={() => setAberto(true)} style={{ ...botao, position: 'fixed', right: 12, bottom: 90, zIndex: 50, boxShadow: '0 4px 0 #D97706' }}>
      {ovos ? `🥚 ${ovos} surpresa${ovos > 1 ? 's' : ''}!` : '📒 Álbum'}
    </button>
  );
  return (
    <div role="dialog" aria-label="Álbum" style={{ position: 'fixed', inset: 0, zIndex: 200, overflowY: 'auto', background: '#FFFBEB', color: '#1E293B', padding: 16, textAlign: 'center' }}>
      <button type="button" style={botao} onClick={() => { setAberto(false); setNovo(null); }}>← Voltar</button>
      <h2>📒 O meu álbum ({tidos.length}/{ANIMAIS.length})</h2>
      {ovos > 0 && <button type="button" style={{ ...botao, fontSize: '1.3rem' }} onClick={abrirOvo}>🥚 Abrir surpresa ({ovos})</button>}
      {novo && <p><img src={`animais/${novo}.webp`} alt={novo} style={{ width: 160 }} /><br /><b>Novo animal! 🎉</b></p>}
      {!ovos && <p>Ganha mais estrelas nos níveis para receber um ovo.</p>}
      <div style={grelha}>
        {ANIMAIS.map(a => tidos.includes(a)
          ? <img key={a} src={`animais/${a}.webp`} alt={a} style={{ width: '100%', aspectRatio: '1', objectFit: 'contain' }} />
          : <div key={a} style={{ position: 'relative', aspectRatio: '1', background: '#E2E8F0', borderRadius: 12 }}>
              <img src={`animais/${a}.webp`} alt="por descobrir" style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'brightness(0)', opacity: .8 }} />
              <b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '2rem', color: '#fff' }}>?</b>
            </div>)}
      </div>
      {tidos.length < ANIMAIS.length && <p><b>Passa níveis nos jogos para descobrir!</b></p>}
      <h2>🐟 Os meus peixes ({PEIXES.filter(p => todos.includes(p)).length}/{PEIXES.length})</h2>
      <div style={grelha}>
        {PEIXES.map((p, i) => (
          <div key={p} style={{ position: 'relative', aspectRatio: '4/3', background: '#E0F2FE', borderRadius: 12 }}>
            {folhas[i] && <div style={{ width: '100%', height: '100%', background: `url(${folhas[i]}) 0 0/800% 100%`, filter: todos.includes(p) ? 'none' : 'brightness(0)' }} />}
            {!todos.includes(p) && <b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '1.8rem', color: '#fff', textShadow: '0 0 4px #000' }}>?</b>}
          </div>
        ))}
      </div>
      <p><b>🎣 Joga a Pescaria para descobrir! Um ovo por cada 10 peixes.</b></p>
      <h2>🎨 O meu avatar · {mt} MT</h2>
      <div style={grelha}>
        {ADORNOS.map(([id, nome, preco]) => (
          <button type="button" key={id} style={{ ...botao, outline: lerAdorno() === id ? '3px solid #16A34A' : 'none', opacity: comprados.includes(id) || mt >= preco ? 1 : .5 }} onClick={() => usar(id, preco)}>
            {nome}<br /><small>{comprados.includes(id) ? 'Usar / tirar' : `${preco} MT`}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
