import { useEffect, useState } from 'react';

// Os jogos contam o progresso em p:<perfil>:wk-missoes; aqui mostra-se e paga-se o prémio.
export const MISSOES = {
  young: [['baloes', '🎈 Estoura 15 balões', 15], ['peixes', '🎣 Apanha 5 peixes', 5], ['acertos', '⭐ Acerta 5 respostas', 5]],
  older: [['tabuada', '✖️ Acerta 3 contas na Tabuada', 3], ['trocos', '🛒 Faz 2 trocos no Mercado do Zé', 2], ['acertos', '⭐ Acerta 10 respostas nos jogos', 10]],
};
const PREMIO = 100;
const chave = k => `p:${sessionStorage.getItem('wk-perfil') || '_'}:${k}`;
const hoje = () => new Date().toDateString();
export const lerMissoes = () => {
  try { const m = JSON.parse(localStorage.getItem(chave('wk-missoes'))); if (m?.d === hoje()) return m; } catch { /* começa de novo */ }
  return { d: hoje(), c: {} };
};

export default function Missoes({ faixa }) {
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState(lerMissoes);
  const lista = MISSOES[faixa === 'older' ? 'older' : 'young'];
  const feitas = lista.filter(([id, , meta]) => (estado.c[id] || 0) >= meta).length;

  useEffect(() => {
    const t = setInterval(() => setEstado(lerMissoes()), 2000);
    return () => clearInterval(t);
  }, []);

  const receber = () => {
    const m = lerMissoes();
    if (m.pago || feitas < lista.length) return;
    const mt = Number(localStorage.getItem(chave('wykenwi_saldo_mt'))) || 0;
    localStorage.setItem(chave('wykenwi_saldo_mt'), String(mt + PREMIO));
    localStorage.setItem(chave('wk-carteira-ts'), String(Date.now()));
    m.pago = true;
    localStorage.setItem(chave('wk-missoes'), JSON.stringify(m));
    setEstado(m);
    window.dispatchEvent(new Event('storage')); // o mapa actualiza já os MT e a Loja
  };
  const porReceber = feitas === lista.length && !estado.pago;
  const botao = { border: 0, borderRadius: 16, padding: '10px 14px', fontWeight: 900, fontSize: '1rem', background: '#DBEAFE', color: '#1E3A8A', cursor: 'pointer' };

  return (
    <>
      <button type="button" className={porReceber ? 'mp-alerta' : undefined} onClick={() => setAberto(true)} style={{ ...botao, position: 'fixed', left: 12, bottom: 90, zIndex: 50, boxShadow: '0 4px 0 #2563EB' }}>
        {porReceber ? '🎁 Prémio!' : `🎯 Missões ${feitas}/3`}
      </button>
      {aberto && (
        <div role="dialog" aria-label="Missões de hoje" style={{ position: 'fixed', inset: 0, zIndex: 200, overflowY: 'auto', background: '#EFF6FF', color: '#1E293B', padding: 16, textAlign: 'center' }}>
          <button type="button" style={botao} onClick={() => setAberto(false)}>← Voltar</button>
          <h2>🎯 Missões de hoje</h2>
          {lista.map(([id, nome, meta]) => {
            const n = Math.min(estado.c[id] || 0, meta);
            return (
              <div key={id} style={{ background: '#fff', borderRadius: 16, padding: 12, margin: '10px 0', fontWeight: 800 }}>
                {n >= meta ? '✅ ' : ''}{nome}
                <progress value={n} max={meta} style={{ width: '100%', height: 16 }} />
                <div>{n}/{meta}</div>
              </div>
            );
          })}
          {estado.pago
            ? <h3>Prémio recebido! Volta amanhã 👋</h3>
            : <button type="button" disabled={feitas < lista.length} onClick={receber} style={{ ...botao, fontSize: '1.3rem', background: '#FACC15', opacity: feitas < lista.length ? .5 : 1 }}>🎁 Prémio: {PREMIO} MT</button>}
        </div>
      )}
    </>
  );
}
