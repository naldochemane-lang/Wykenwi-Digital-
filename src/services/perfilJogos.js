// Diz aos jogos quem está a jogar. A separação por criança é feita em public/jogos/comum.js.
export function entrarPerfil(id) {
  try {
    sessionStorage.setItem('wk-perfil', id);
    // Repõe o que a versão anterior deste ficheiro possa ter guardado à parte.
    Object.keys(localStorage).filter(k => k.startsWith('g:')).forEach(k => {
      const [, dono, ...resto] = k.split(':');
      const novo = `p:${dono}:${resto.join(':')}`;
      if (localStorage.getItem(novo) === null) localStorage.setItem(novo, localStorage.getItem(k));
      localStorage.removeItem(k);
    });
  } catch (e) { /* armazenamento indisponível */ }
}
