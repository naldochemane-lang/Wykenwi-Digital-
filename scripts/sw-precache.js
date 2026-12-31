// Plugin do Vite: depois do build, comprime e escreve no sw.js o que guardar na instalação e o que guardar a pedido.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import comprimirPesados from './comprimir-pesados.js';

// Só o essencial para a aplicação abrir; o resto é guardado quando a criança o abrir.
const ESSENCIAL = /^(index\.html$|assets\/|manifest\.json$|icon-[^/]+\.png$)/;
const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f =>
  f.isDirectory() ? listar(path.join(d, f.name)) : [path.join(d, f.name)]);
const hash = dados => crypto.createHash('sha1').update(dados).digest('hex').slice(0, 10);

// Para cada jogo, a lista do que ele usa (scripts, sons, imagens), para ficar tudo guardado
// logo na primeira abertura e não faltar nada sem internet.
function juntos(pasta, ficheiros) {
  const ler = f => fs.readFileSync(path.join(pasta, f), 'utf8')
    .replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
  const media = ficheiros.filter(f => /\.(webp|png|jpe?g|mp3|wav|ogg)$/.test(f));
  const listas = {};
  for (const pagina of ficheiros.filter(f => /^[^/]+\.html$/.test(f) && f !== 'index.html')) {
    const usa = new Set(), fila = [pagina];
    while (fila.length) {
      const texto = ler(fila.pop());
      for (const f of ficheiros) {
        if (/\.(js|css)$/.test(f) && f !== 'sw.js' && !usa.has(f) && texto.includes(f) &&
            new RegExp('(src|href)=["\']' + f.replace(/\./g, '\\.')).test(texto)) { usa.add(f); fila.push(f); }
      }
      // ficheiros escritos por inteiro no código
      for (const f of media) if (texto.includes(f)) usa.add(f);
      // nomes montados em tempo real ("animais/" + nome): guarda a pasta toda
      for (const m of texto.matchAll(/((?:sons\/agua|sons|animais|dinheiro|produtos|fundos)\/)([\w-]*)(?![\w.-])/g)) {
        for (const f of media) if (f.startsWith(m[1] + m[2]) && !f.slice(m[1].length).includes('/')) usa.add(f);
      }
    }
    listas[encodeURI(pagina)] = [...usa].sort().map(f => encodeURI(f));
  }
  return listas;
}

function escrever(pasta) {
  const essenciais = [], pedido = {}, total = crypto.createHash('sha1');
  for (const f of listar(pasta).sort()) {
    const nome = path.relative(pasta, f).split(path.sep).join('/');
    if (nome === 'sw.js' || nome.endsWith('.map') || path.basename(nome).startsWith('.')) continue;
    const h = hash(fs.readFileSync(f));
    if (ESSENCIAL.test(nome)) { essenciais.push('./' + encodeURI(nome)); total.update(nome + h); }
    else pedido[encodeURI(nome)] = h;
  }
  const listas = juntos(pasta, Object.keys(pedido).map(decodeURI));
  const sw = path.join(pasta, 'sw.js');
  let s = fs.readFileSync(sw, 'utf8');
  total.update(s.replace(/^const (VERSAO|BUILD|PEDIDO|JUNTOS) = .*$/gm, '') + JSON.stringify(pedido) + JSON.stringify(listas));
  const por = (nome, valor) => {
    const re = new RegExp('^const ' + nome + ' = .*$', 'm');
    if (!re.test(s)) throw new Error('sw.js sem a linha ' + nome);
    s = s.replace(re, () => 'const ' + nome + ' = ' + JSON.stringify(valor) + ';');
  };
  por('VERSAO', total.digest('hex').slice(0, 10)); por('BUILD', essenciais); por('PEDIDO', pedido); por('JUNTOS', listas);
  fs.writeFileSync(sw, s);
  console.log(`sw.js: ${essenciais.length} essenciais, ${Object.keys(pedido).length} a pedido`);
}

export default function swPrecache() {
  let dist;
  return {
    name: 'sw-precache',
    apply: 'build',
    configResolved(c) { dist = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      comprimirPesados(dist);   // antes de calcular as marcas dos ficheiros
      escrever(dist);
    }
  };
}
