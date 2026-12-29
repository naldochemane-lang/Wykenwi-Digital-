// Encolhe os ficheiros JavaScript pesados da pasta dist (os originais em public/ não mudam).
// Só tira espaços e comentários e simplifica o código: não muda nomes nem arredonda números.
import * as vite from 'vite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ALVOS = [
  'carro/dados3d.js', 'carro/media.js', 'carro/jogo.js', 'carro/motor3d.js',
  'peixes-mais.js', 'peixes.js', 'jogos/carros-salto.js', 'jogos/older/corrida.js'
];

export default function comprimirPesados(dist) {
  if (typeof vite.minifySync !== 'function') {
    console.warn('⚠️ Compressão ignorada: esta versão do Vite não tem minifySync.');
    return;
  }
  let poupado = 0;
  for (const nome of ALVOS) {
    const ficheiro = join(dist, nome);
    if (!existsSync(ficheiro)) continue;
    const original = readFileSync(ficheiro, 'utf8');
    // se um ficheiro der erro, fica como está e o build continua
    try {
      const r = vite.minifySync(nome, original, { module: false, mangle: false });
      if (r.errors?.length || !r.code) throw new Error(r.errors?.[0]?.message || 'resultado vazio');
      const ganho = Buffer.byteLength(original) - Buffer.byteLength(r.code);
      if (ganho <= 0) continue;
      writeFileSync(ficheiro, r.code);
      poupado += ganho;
      console.log(`✅ ${nome}: menos ${Math.round(ganho / 1024)} KB`);
    } catch (e) {
      console.warn(`⚠️ ${nome} ficou sem compressão: ${e.message}`);
    }
  }
  console.log(`🚀 Compressão: menos ${Math.round(poupado / 1024)} KB`);
}
