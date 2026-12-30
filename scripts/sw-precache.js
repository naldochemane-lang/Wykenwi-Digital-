// Depois do build, escreve no sw.js a lista de TODOS os ficheiros, para funcionarem sem internet.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, relative, sep } from 'node:path';
import comprimirPesados from './comprimir-pesados.js';

export default function swPrecache() {
  let dist;
  return {
    name: 'sw-precache',
    apply: 'build',
    configResolved(c) { dist = resolve(c.root, c.build.outDir); },
    closeBundle() {
      comprimirPesados(dist);   // antes de listar e calcular a versão
      const andar = d => readdirSync(d, { withFileTypes: true })
        .flatMap(e => e.isDirectory() ? andar(join(d, e.name)) : [join(d, e.name)]);
      const ficheiros = andar(dist)
        .map(f => relative(dist, f).split(sep).join('/'))
        .filter(f => f !== 'sw.js' && !f.endsWith('.map') && !/(^|\/)[.#]/.test(f))
        .sort();
      const sw = join(dist, 'sw.js');
      const texto = readFileSync(sw, 'utf8');
      const hash = createHash('sha256').update(texto);
      ficheiros.forEach(f => hash.update(f).update(readFileSync(join(dist, f))));
      const lista = ficheiros.map(f => './' + f.split('/').map(encodeURIComponent).join('/'));
      writeFileSync(sw, texto
        .replace('const BUILD = [];', `const BUILD = ${JSON.stringify(lista)};`)
        .replace("const VERSAO = 'dev';", `const VERSAO = '${hash.digest('hex').slice(0, 10)}';`));
    }
  };
}
