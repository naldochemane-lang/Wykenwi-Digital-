// Guardar o progresso de um perfil na nuvem e levá-lo para outros aparelhos com um CÓDIGO.
// Códigos padrão: KENNY (4–6 anos) e WYSTON (7–9 anos). Outros perfis recebem NOME-XXXX.
import { FB } from './firebase.js';
import { loadProfiles, saveProfiles } from './storage.js';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import { juntar } from './sincronizacaoJuntar.js';

export const CODIGOS_PADRAO = { kenny_4_6: 'KENNY', wyston_7_8: 'WYSTON' };
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const semAcentos = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const normalizarCodigo = c => semAcentos(c).toUpperCase().trim().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').slice(0, 20);
const sufixo = () => Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
const comTempo = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(undefined), ms))]);
const json = (s, def) => { try { const v = JSON.parse(s); return v == null ? def : v; } catch (e) { return def; } };
const n = v => Number(v) || 0;

export const codigoLocal = perfil => (perfil && (perfil.codigo || CODIGOS_PADRAO[perfil.id])) || null;

// ── ler e gravar os dados do perfil neste aparelho ───────────
export function lerLocal(perfil) {
  const id = perfil.id, g = k => localStorage.getItem(`p:${id}:${k}`);
  return {
    progresso: json(localStorage.getItem(`lerbem_v1_${id}`), null),
    niveis: json(g('wk-niveis'), {}),
    itens: json(g('wykenwi_itens_comprados'), []),
    bola: g('bola-loja'),
    carteira: { estrelas: n(g('wykenwi_estrelas')), mt: n(g('wykenwi_saldo_mt')), contadas: n(g('wykenwi_estrelas_contadas')), resto: n(g('wk-acertos-estrela')), ts: n(g('wk-carteira-ts')) },
  };
}
export function gravarLocal(perfil, d) {
  const id = perfil.id, s = (k, v) => localStorage.setItem(`p:${id}:${k}`, v), c = d.carteira;
  if (d.progresso) localStorage.setItem(`lerbem_v1_${id}`, JSON.stringify(d.progresso));
  s('wk-niveis', JSON.stringify(d.niveis));
  s('wykenwi_itens_comprados', JSON.stringify(d.itens));
  s('wykenwi_estrelas', String(c.estrelas));
  s('wykenwi_saldo_mt', String(c.mt));
  s('wykenwi_estrelas_contadas', String(c.contadas));
  s('wk-acertos-estrela', String(c.resto));
  s('wk-carteira-ts', String(c.ts));
  if (d.bola != null) s('bola-loja', d.bola);
}
const paraNuvem = (perfil, d) => ({ nome: perfil.nome, faixa: perfil.faixa, avatar: perfil.avatar || '', atualizadoEm: Date.now(), dados: JSON.stringify(d) });
const deNuvem = doc => (doc && doc.dados ? json(doc.dados, null) : null);

// ── código do perfil ─────────────────────────────────────────
function guardarCodigoNoPerfil(perfil, codigo) {
  const lista = loadProfiles(DEFAULT_PROFILES).map(p => (p.id === perfil.id ? { ...p, codigo } : p));
  saveProfiles(lista);
  return { ...perfil, codigo };
}
async function garantirCodigo(perfil) {
  const ja = codigoLocal(perfil);
  if (ja) return ja;
  const base = (normalizarCodigo(perfil.nome).replace(/-/g, '').slice(0, 8)) || 'PERFIL';
  let c = `${base}-${sufixo()}`;
  for (let i = 0; i < 5; i += 1) {
    const existe = await FB.carregarCodigo(c);
    if (typeof existe !== 'object' || existe === null) break; // sem rede ou livre
    c = `${base}-${sufixo()}`;
  }
  return c;
}

// ── sincronizar ──────────────────────────────────────────────
// Junta este aparelho com a nuvem, grava o resultado NOS DOIS e lembra o que a nuvem tem (base).
const chaveBase = id => `p:${id}:wk-carteira-base`;
const lerBase = id => json(localStorage.getItem(chaveBase(id)), null);
const porBase = (id, c) => { if (c) localStorage.setItem(chaveBase(id), JSON.stringify(c)); };
export async function sincronizarAoEntrar(perfil) {
  const codigo = codigoLocal(perfil);
  if (!codigo) return 'sem-codigo';
  const doc = await FB.carregarCodigo(codigo);
  if (doc === undefined || doc === 'negado') return 'offline';
  // daqui até gravar não há esperas: o jogo não pode mexer na carteira pelo meio
  const nuvem = deNuvem(doc);
  const junto = juntar(lerLocal(perfil), nuvem, lerBase(perfil.id));
  gravarLocal(perfil, junto);
  porBase(perfil.id, nuvem && nuvem.carteira); // se o envio falhar, o que é só daqui continua por enviar
  const ok = await FB.salvarCodigo(codigo, paraNuvem(perfil, junto));
  if (ok) porBase(perfil.id, junto.carteira);
  return ok ? 'ok' : 'offline';
}
// Durante o jogo faz o mesmo, para os dois aparelhos não se afastarem.
export const enviar = sincronizarAoEntrar;
let temporizador = 0;
export function enviarAgendado(perfil, ms = 4000) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { enviar(perfil).catch(() => {}); }, ms);
}

// Ao escolher um perfil: garante o código e traz o progresso da nuvem (máx. ~3,5 s; sem rede segue na mesma).
export async function prepararPerfil(perfil) {
  let p = perfil;
  try {
    const codigo = await comTempo(garantirCodigo(perfil), 3500);
    if (codigo && codigo !== perfil.codigo) p = guardarCodigoNoPerfil(perfil, codigo);
    await comTempo(sincronizarAoEntrar(p), 3500);
  } catch (e) { /* segue com os dados deste aparelho */ }
  return p;
}

// "Já tenho um código": encontra ou cria o perfil neste aparelho e traz o progresso.
export async function entrarComCodigo(bruto) {
  const codigo = normalizarCodigo(bruto);
  if (codigo.length < 3) return { ok: false, erro: 'Escreve o código completo.' };
  const nuvem = await comTempo(FB.carregarCodigo(codigo), 6000);
  if (nuvem === undefined) return { ok: false, erro: 'Sem internet. Tenta outra vez quando tiveres rede.' };
  if (nuvem === 'negado') return { ok: false, erro: 'A nuvem recusou o acesso. Os pais têm de publicar as regras no Firebase.' };
  if (nuvem === null) return { ok: false, erro: 'Não encontrei esse código. Confirma com os pais.' };
  const lista = loadProfiles(DEFAULT_PROFILES);
  let perfil = lista.find(p => p.codigo === codigo || CODIGOS_PADRAO[p.id] === codigo)
    || lista.find(p => semAcentos(p.nome).toLowerCase() === semAcentos(nuvem.nome).toLowerCase() && p.faixa === nuvem.faixa);
  if (perfil) perfil = guardarCodigoNoPerfil(perfil, codigo);
  else {
    perfil = { id: codigo.toLowerCase().replace(/-/g, '_'), nome: nuvem.nome, avatar: nuvem.avatar || '🐣', faixa: nuvem.faixa, pinHash: '', codigo };
    saveProfiles([...lista, perfil]);
  }
  await comTempo(sincronizarAoEntrar(perfil), 5000);
  return { ok: true, perfil };
}
