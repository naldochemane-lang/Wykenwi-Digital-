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

function escrever(pasta) {
  const essenciais = [], pedido = {}, total = crypto.createHash('sha1');
  for (const f of listar(pasta).sort()) {
    const nome = path.relative(pasta, f).split(path.sep).join('/');
    if (nome === 'sw.js' || nome.endsWith('.map') || path.basename(nome).startsWith('.')) continue;
    const h = hash(fs.readFileSync(f));
    if (ESSENCIAL.test(nome)) { essenciais.push('./' + encodeURI(nome)); total.update(nome + h); }
    else pedido[encodeURI(nome)] = h;
  }
  const sw = path.join(pasta, 'sw.js');
  let s = fs.readFileSync(sw, 'utf8');
  total.update(s.replace(/^const (VERSAO|BUILD|PEDIDO) = .*$/gm, '') + JSON.stringify(pedido));
  const por = (nome, valor) => {
    const re = new RegExp('^const ' + nome + ' = .*$', 'm');
    if (!re.test(s)) throw new Error('sw.js sem a linha ' + nome);
    s = s.replace(re, () => 'const ' + nome + ' = ' + JSON.stringify(valor) + ';');
  };
  por('VERSAO', total.digest('hex').slice(0, 10)); por('BUILD', essenciais); por('PEDIDO', pedido);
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
