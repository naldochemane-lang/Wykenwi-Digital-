# LerBem

Aplicação educativa em português europeu para crianças dos 4 aos 8 anos. Funciona como PWA, guarda progresso localmente e pode sincronizar dados com Firebase.

## Estrutura

- `src/main.jsx` é a entrada React e carrega os estilos da aplicação.
- `src/App.jsx` coordena a seleção de perfil, os ecrãs e o ciclo de vida PWA.
- `src/screens/` contém os ecrãs de perfis, Hub, jogo e área parental.
- `src/components/` reúne componentes de perfil, PWA, cabeçalho e elementos visuais reutilizáveis.
- `src/games/young/` e `src/games/older/` contêm os jogos separados por faixa etária.
- `src/games/shared.js` concentra interações e componentes comuns aos jogos.
- `src/data/` contém perfis, mundos e dados dos jogos.
- `src/hooks/` gere perfis, progresso e instalação da PWA.
- `src/services/` trata armazenamento local, Firebase, PWA e PINs.
- `src/styles/` contém estilos globais e de componentes.

Os componentes comunicam por propriedades e os dados persistentes passam pelos serviços. A configuração pública do Firebase não substitui regras de segurança: as regras do Firestore devem limitar leitura e escrita aos dados autorizados.

## Desenvolvimento e validação

```bash
npm ci
npm run dev
npm run build
npm run preview
```

O GitHub Actions executa o build e publica a pasta `dist` no GitHub Pages quando há alterações em `main`.
