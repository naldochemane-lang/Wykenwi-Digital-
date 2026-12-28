// Regras para juntar o progresso de dois aparelhos sem perder nada (funções puras).
const num = v => Number(v) || 0;

export function juntarProgresso(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  const maisNovo = num(a.lastModified) >= num(b.lastModified) ? a : b;
  const mundos = {};
  for (const k of new Set([...Object.keys(a.mundos || {}), ...Object.keys(b.mundos || {})])) {
    mundos[k] = Math.max(num((a.mundos || {})[k]), num((b.mundos || {})[k]));
  }
  return { ...maisNovo, xp: Math.max(num(a.xp), num(b.xp)), mundos, lastModified: Math.max(num(a.lastModified), num(b.lastModified)) };
}

// local / nuvem: { progresso, niveis, itens, bola, carteira: { estrelas, mt, contadas, resto, ts } }
export function juntar(local, nuvem) {
  if (!nuvem) return local;
  const niveis = {};
  const jogos = new Set([...Object.keys(local.niveis || {}), ...Object.keys(nuvem.niveis || {})]);
  for (const jogo of jogos) {
    const x = local.niveis[jogo] || [], y = nuvem.niveis[jogo] || [];
    niveis[jogo] = Array.from({ length: Math.max(x.length, y.length) }, (_, i) => Math.max(num(x[i]), num(y[i])));
  }
  const itens = [...new Set([...(local.itens || []), ...(nuvem.itens || [])])];
  const maisNova = num(local.carteira.ts) >= num((nuvem.carteira || {}).ts) ? local : nuvem;
  return {
    progresso: juntarProgresso(local.progresso, nuvem.progresso),
    niveis,
    itens,
    bola: maisNova.bola != null ? maisNova.bola : (local.bola != null ? local.bola : nuvem.bola),
    // saldo (estrelas, MT): ganha o aparelho que mexeu na carteira por último;
    // as estrelas de níveis de outro aparelho entram depois, pela conta "ganhas − contadas" do economia.js
    carteira: { ...maisNova.carteira, ts: Math.max(num(local.carteira.ts), num((nuvem.carteira || {}).ts)) },
  };
}
