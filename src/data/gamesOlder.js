export const D_OLDER = {
    leitura: {
        palavras: [
            { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
            { t: 'tartaruga', emoji: '🐢' }, { t: 'pássaro', emoji: '🐦' }, { t: 'cogumelo', emoji: '🍄' },
            { t: 'floresta', emoji: '🌲' }, { t: 'sereia', emoji: '🧜' }, { t: 'chapéu', emoji: '🎩' },
        ],
        lacunas: [
            { frase: 'O sol nasce de ___.', certa: 'manhã', opcs: ['manhã', 'noite', 'tarde', 'chuva'] },
            { frase: 'A ___ voa no céu.', certa: 'borboleta', opcs: ['borboleta', 'pedra', 'mesa', 'banana'] },
            { frase: 'O ___ ladra forte.', certa: 'cão', opcs: ['cão', 'leão', 'peixe', 'livro'] },
            { frase: 'A menina come uma ___.', certa: 'maçã', opcs: ['maçã', 'cadeira', 'lápis', 'janela'] },
            { frase: 'O livro está na ___.', certa: 'mesa', opcs: ['mesa', 'nuvem', 'rio', 'floresta'] },
            { frase: 'A ___ brilha à noite.', certa: 'lua', opcs: ['lua', 'areia', 'chuva', 'vento'] },
            { frase: 'O ___ mora no mar.', certa: 'peixe', opcs: ['peixe', 'gato', 'lápis', 'chapéu'] },
            { frase: 'A criança bebe ___.', certa: 'água', opcs: ['água', 'pedra', 'areia', 'madeira'] },
        ],
    },
    soletrar: [
        { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
        { t: 'tartaruga', emoji: '🐢' }, { t: 'chapéu', emoji: '🎩' }, { t: 'pássaro', emoji: '🐦' },
        { t: 'floresta', emoji: '🌲' }, { t: 'cogumelo', emoji: '🍄' }, { t: 'sereia', emoji: '🧜' },
    ],
    matematica: {
        adicao: () => { const a = rand(1, 15), b = rand(1, 15); return { a, b, op: '+', res: a + b }; },
        subtracao: () => { const a = rand(5, 15), b = rand(1, a - 1); return { a, b, op: '-', res: a - b }; },
        mult: () => { const a = rand(2, 5), b = rand(2, 5); return { a, b, op: '×', res: a * b }; },
    },
    dias: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
    meses: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    diferente: [
        { grupo: ['🍎', '🍊', '🍌', '🚗'], certo: '🚗', dica: '3 frutas + 1 veículo' },
        { grupo: ['🐶', '🐱', '🐹', '📚'], certo: '📚', dica: '3 animais de estimação + 1 livro' },
        { grupo: ['✏️', '📏', '📐', '🎵'], certo: '🎵', dica: '3 materiais escolares + 1 nota musical' },
        { grupo: ['🔴', '🔵', '🟢', '⭐'], certo: '⭐', dica: '3 círculos coloridos + 1 estrela' },
        { grupo: ['🍕', '🍔', '🌮', '🎸'], certo: '🎸', dica: '3 comidas + 1 instrumento musical' },
        { grupo: ['⚽', '🏀', '🎾', '🎹'], certo: '🎹', dica: '3 bolas de desporto + 1 teclado' },
        { grupo: ['🌧️', '⛈️', '🌨️', '☀️'], certo: '☀️', dica: '3 tipos de chuva/frio + 1 sol' },
    ],
    memoria: [
        { id: 1, emoji: '🦁' }, { id: 2, emoji: '🐸' }, { id: 3, emoji: '🦊' }, { id: 4, emoji: '🐨' },
        { id: 5, emoji: '🐯' }, { id: 6, emoji: '🦄' }, { id: 7, emoji: '🐮' }, { id: 8, emoji: '🐧' },
    ],
};
