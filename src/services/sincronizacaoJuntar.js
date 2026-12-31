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
/* Carteira: a nuvem + o que ESTE aparelho ganhou ou gastou desde a última sincronização (base).
   As estrelas dos níveis (contadas) só entram uma vez. Sem base (1.ª vez): fica o maior de cada. */
export function juntarCarteira(local, nuvem, base) {
  const l = local || {}, c = nuvem || {};
  const contadas = Math.max(num(l.contadas), num(c.contadas));
  let estrelas, mt;
  if (base) {
    const niveisAqui = num(l.contadas) - num(base.contadas);
    estrelas = num(c.estrelas) + (num(l.estrelas) - num(base.estrelas) - niveisAqui) + Math.max(0, num(l.contadas) - num(c.contadas));
    mt = num(c.mt) + num(l.mt) - num(base.mt);
  } else {
    estrelas = Math.max(num(l.estrelas), num(c.estrelas));
    mt = Math.max(num(l.mt), num(c.mt));
  }
  return { estrelas: Math.max(0, estrelas), mt: Math.max(0, mt), contadas, resto: num(l.resto), ts: Math.max(num(l.ts), num(c.ts)) };
}
export function juntar(local, nuvem, base) {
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
    carteira: juntarCarteira(local.carteira, nuvem.carteira, base),
  };
}

/* Se a nuvem mostra um envio nosso que ficou por confirmar, ele passa a ser a base (uma só vez). */
export function escolherBase(base, pendentes, revNaNuvem) {
  const l = pendentes || [], i = l.findIndex(p => p.rev === revNaNuvem);
  return i < 0 ? { base, pendentes: l } : { base: l[i].carteira, pendentes: l.slice(i + 1) };
}
