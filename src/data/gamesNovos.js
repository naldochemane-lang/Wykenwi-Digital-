// Dados dos jogos novos (protótipo "Jogos novos"). Cada lista tem 3 níveis.

/* ---------- 4–6 anos ---------- */

// Sons dos animais: [emoji, som, nome, artigo]
export const ANIMAIS = {
    1: [['🐄', 'Muuu', 'vaca', 'a'], ['🐔', 'Cocorocó', 'galo', 'o'], ['🐶', 'Au-au', 'cão', 'o'], ['🐱', 'Miau', 'gato', 'o'], ['🐑', 'Béé', 'ovelha', 'a']],
    2: [['🦁', 'Roarrr', 'leão', 'o'], ['🐘', 'Pruuum', 'elefante', 'o'], ['🐊', 'Nham-nham', 'crocodilo', 'o'], ['🐒', 'Uh-uh-ah', 'macaco', 'o'], ['🐸', 'Croac', 'sapo', 'o']],
};

// Mercado dos frutos: [emoji, plural]
export const FRUTOS = [['🥭', 'mangas'], ['🍌', 'bananas'], ['🍍', 'ananases'], ['🍉', 'melancias'], ['🥥', 'cocos'], ['🍊', 'laranjas']];

// Sombras
export const SOMBRAS = ['🦒', '🐘', '🦁', '🍍', '🥭', '🚗', '⭐', '🏠', '🐢', '🦋', '🐟', '🌳'];

/* ---------- 7–9 anos ---------- */

// Mercado do Zé: [artigo + nome, preço em MT]
export const PRECOS = [['um pão', 10], ['um ovo', 5], ['uma manga', 15], ['um sumo', 35], ['um quilo de arroz', 60], ['um leite', 45], ['uma banana', 5], ['um caderno', 25]];

// Frases desordenadas (3 níveis: 3–4 palavras · 5 palavras · 6–7 palavras)
export const FRASES = {
    1: ['O gato dorme', 'Eu bebo água', 'O sol brilha', 'A bola é redonda', 'O Zé vai à escola', 'A flor é bonita'],
    2: ['A mãe cozinha arroz com feijão', 'O leão dorme na savana', 'Eu gosto de manga doce', 'As crianças brincam no quintal', 'A avó vende bananas no mercado', 'O professor escreve no quadro'],
    3: ['O mar de Maputo é azul', 'O pai vai à machamba de manhã', 'Nós vamos de chapa para a cidade', 'As crianças comem manga depois da escola', 'O Zé joga bola com os amigos', 'A menina lê um livro na biblioteca'],
};

// Quiz de Moçambique: [pergunta, certa, [erradas]]
export const QUIZ = {
    1: [
        ['Qual é a capital de Moçambique?', 'Maputo', ['Beira', 'Nampula']],
        ['Em que oceano fica Moçambique?', 'Índico', ['Atlântico', 'Pacífico']],
        ['Qual é a moeda de Moçambique?', 'Metical', ['Rand', 'Euro']],
        ['Qual é a língua oficial do país?', 'Português', ['Inglês', 'Swahili']],
        ['Em que continente fica Moçambique?', 'África', ['Europa', 'Ásia']],
        ['Qual destes animais vive na savana moçambicana?', 'Elefante', ['Pinguim', 'Urso polar']],
    ],
    2: [
        ['Qual é a capital da província de Gaza?', 'Xai-Xai', ['Tete', 'Lichinga']],
        ['Qual é a capital da província de Sofala?', 'Beira', ['Quelimane', 'Lichinga']],
        ['Qual é a capital da Zambézia?', 'Quelimane', ['Beira', 'Tete']],
        ['Qual é a capital da província de Inhambane?', 'Inhambane', ['Maxixe', 'Xai-Xai']],
        ['Qual é a capital de Cabo Delgado?', 'Pemba', ['Nacala', 'Lichinga']],
        ['Qual é a capital da província do Niassa?', 'Lichinga', ['Cuamba', 'Tete']],
        ['Qual é a capital da província de Nampula?', 'Nampula', ['Nacala', 'Angoche']],
        ['Qual é a capital da província de Tete?', 'Tete', ['Moatize', 'Chimoio']],
        ['Qual é a capital da província de Manica?', 'Chimoio', ['Beira', 'Tete']],
    ],
    3: [
        ['Em que ano Moçambique ficou independente?', '1975', ['1960', '1990']],
        ['Em que província fica o Parque da Gorongosa?', 'Sofala', ['Cabo Delgado', 'Maputo']],
        ['Em que província fica a Ilha de Moçambique?', 'Nampula', ['Inhambane', 'Zambézia']],
        ['Em que rio fica a barragem de Cahora Bassa?', 'Zambeze', ['Limpopo', 'Save']],
        ['Quem foi o primeiro presidente de Moçambique independente?', 'Samora Machel', ['Joaquim Chissano', 'Armando Guebuza']],
        ['Qual é o grande lago do norte de Moçambique?', 'Lago Niassa', ['Lago Vitória', 'Lago Tanganica']],
        ['Em que dia se celebra a Independência?', '25 de Junho', ['3 de Fevereiro', '7 de Abril']],
        ['Em que dia se celebra o Dia dos Heróis Moçambicanos?', '3 de Fevereiro', ['25 de Junho', '4 de Outubro']],
    ],
};

// Sílabas: 1–2 sílabas · 2–3 sílabas · 3–4 sílabas (s = palavra separada em sílabas)
export const SILABAS = {
    1: [
        { p: 'sol', s: 'sol', n: 1, emoji: '☀️' }, { p: 'pão', s: 'pão', n: 1, emoji: '🍞' },
        { p: 'flor', s: 'flor', n: 1, emoji: '🌸' }, { p: 'mar', s: 'mar', n: 1, emoji: '🌊' },
        { p: 'bola', s: 'bo-la', n: 2, emoji: '⚽' }, { p: 'gato', s: 'ga-to', n: 2, emoji: '🐱' },
        { p: 'casa', s: 'ca-sa', n: 2, emoji: '🏠' }, { p: 'peixe', s: 'pei-xe', n: 2, emoji: '🐟' },
        { p: 'pato', s: 'pa-to', n: 2, emoji: '🦆' },
    ],
    2: [
        { p: 'bolo', s: 'bo-lo', n: 2, emoji: '🎂' }, { p: 'livro', s: 'li-vro', n: 2, emoji: '📖' },
        { p: 'leão', s: 'le-ão', n: 2, emoji: '🦁' }, { p: 'banana', s: 'ba-na-na', n: 3, emoji: '🍌' },
        { p: 'cavalo', s: 'ca-va-lo', n: 3, emoji: '🐴' }, { p: 'sapato', s: 'sa-pa-to', n: 3, emoji: '👟' },
        { p: 'macaco', s: 'ma-ca-co', n: 3, emoji: '🐒' }, { p: 'girafa', s: 'gi-ra-fa', n: 3, emoji: '🦒' },
        { p: 'abelha', s: 'a-be-lha', n: 3, emoji: '🐝' }, { p: 'tomate', s: 'to-ma-te', n: 3, emoji: '🍅' },
    ],
    3: [
        { p: 'guitarra', s: 'gui-tar-ra', n: 3, emoji: '🎸' }, { p: 'borboleta', s: 'bor-bo-le-ta', n: 4, emoji: '🦋' },
        { p: 'elefante', s: 'e-le-fan-te', n: 4, emoji: '🐘' }, { p: 'telefone', s: 'te-le-fo-ne', n: 4, emoji: '📞' },
        { p: 'tartaruga', s: 'tar-ta-ru-ga', n: 4, emoji: '🐢' }, { p: 'computador', s: 'com-pu-ta-dor', n: 4, emoji: '💻' },
        { p: 'bicicleta', s: 'bi-ci-cle-ta', n: 4, emoji: '🚲' }, { p: 'cogumelo', s: 'co-gu-me-lo', n: 4, emoji: '🍄' },
    ],
};
