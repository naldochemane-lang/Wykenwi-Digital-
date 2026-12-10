# LerBem

Aplicação educativa em React para crianças dos 4 aos 8 anos, com actividades de leitura, soletração, matemática, calendário, atenção e memória.

## Arquitectura

O ponto de entrada é o `src/main.jsx`. A aplicação está dividida em:

- `src/App.jsx`: composição da aplicação e ciclo de vida;
- `src/components/`: interface transversal, incluindo o aviso de instalação, o ecrã de perfis e o Hub;
- `src/services/`: Firebase, armazenamento local e comportamento PWA;
- `src/data/`: perfis e dados estáticos reutilizáveis;
- `src/legacy/lerbem-app.js`: jogos e fluxos existentes, isolados durante a migração gradual;
- `src/styles/`: estilos da interface;
- `index.html`: apenas metadados, dependências externas e o elemento `root`.

A lógica legada foi isolada num módulo próprio para preservar os jogos enquanto os componentes são migrados individualmente. Os novos componentes devem comunicar através de propriedades e não através de variáveis globais.

O ecrã de perfis está em `src/components/ProfileScreen.jsx` e o Hub de escolha de mundos está em `src/components/Hub.jsx`. O catálogo de mundos foi separado para `src/data/worlds.js`. Estes componentes recebem o estado e os callbacks por propriedades, enquanto `src/legacy/lerbem-app.js` mantém a coordenação dos jogos durante a migração gradual.

O armazenamento de perfis e progresso está centralizado em `src/services/storage.js`. Os jogos continuam a ser migrados por grupos, começando pela separação dos dados e dos serviços para reduzir o risco de regressões.

## Desenvolvimento

```bash
npm install
npm run dev
```

Para validar uma versão de produção:

```bash
npm run build
npm run preview
```

## Dados e privacidade

O progresso é guardado localmente e pode ser sincronizado com o Firebase. A configuração pública do Firebase não substitui regras de segurança: as regras do Firestore devem limitar leitura e escrita aos dados autorizados.
