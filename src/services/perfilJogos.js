// Os jogos guardam estrelas, níveis e carteira em chaves "wk..." comuns ao aparelho.
// Ao entrar um perfil, guardamos as do anterior (g:<id>:<chave>) e repomos as dele.
const doJogo = k => /^(wk-|wykenwi_)/.test(k) && !/^(wk-dono|wk-offline|wykenwi_pwa)/.test(k) || k === 'lerbem_v1';

export function entrarPerfil(id) {
  try {
    sessionStorage.setItem('wk-perfil', id);
    const ls = localStorage;
    const chaves = () => Array.from({ length: ls.length }, (_, i) => ls.key(i));
    const dono = ls.getItem('wk-dono');
    // Carteira gravada antes sem perfil: fica com o primeiro que entrar.
    chaves().filter(k => k.startsWith('p:_:')).forEach(k => {
      const novo = `p:${id}:${k.slice(4)}`;
      if (ls.getItem(novo) === null) ls.setItem(novo, ls.getItem(k));
      ls.removeItem(k);
    });
    // Na primeira vez (sem dono), o que já existe fica para quem entrar.
    if (dono && dono !== id) {
      chaves().filter(doJogo).forEach(k => {
        ls.setItem(`g:${dono}:${k}`, ls.getItem(k));
        ls.removeItem(k);
      });
      const meu = `g:${id}:`;
      chaves().filter(k => k.startsWith(meu)).forEach(k => {
        ls.setItem(k.slice(meu.length), ls.getItem(k));
        ls.removeItem(k);
      });
    }
    ls.setItem('wk-dono', id);
  } catch (e) { /* armazenamento indisponível */ }
}
