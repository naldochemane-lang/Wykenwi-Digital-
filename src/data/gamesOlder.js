const rand = (mn, mx) => Math.floor(Math.random() * (mx - mn + 1)) + mn;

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
        // 3 níveis de frases (o nível 1 reaproveita as frases que já existiam)
        niveis: [
            [
                { frase: 'O sol nasce de ___.', certa: 'manhã', opcs: ['manhã', 'noite', 'tarde', 'chuva'] },
                { frase: 'A ___ voa no céu.', certa: 'borboleta', opcs: ['borboleta', 'pedra', 'mesa', 'banana'] },
                { frase: 'O ___ ladra forte.', certa: 'cão', opcs: ['cão', 'leão', 'peixe', 'livro'] },
                { frase: 'A menina come uma ___.', certa: 'maçã', opcs: ['maçã', 'cadeira', 'lápis', 'janela'] },
                { frase: 'A ___ brilha à noite.', certa: 'lua', opcs: ['lua', 'areia', 'chuva', 'vento'] },
                { frase: 'O ___ mora no mar.', certa: 'peixe', opcs: ['peixe', 'gato', 'lápis', 'chapéu'] },
                { frase: 'O livro está na ___.', certa: 'mesa', opcs: ['mesa', 'nuvem', 'rio', 'floresta'] },
                { frase: 'A criança bebe ___.', certa: 'água', opcs: ['água', 'pedra', 'areia', 'madeira'] },
            ],
            [
                { frase: 'A mamã cozinha a xima na ___.', certa: 'panela', opcs: ['panela', 'nuvem', 'estrada', 'bola'] },
                { frase: 'O meu pai vai à machamba plantar ___.', certa: 'mandioca', opcs: ['mandioca', 'televisão', 'sapatos', 'caneta'] },
                { frase: 'Os alunos escrevem no ___.', certa: 'caderno', opcs: ['caderno', 'rio', 'prato', 'chapéu'] },
                { frase: 'A mamã veste uma ___ muito bonita.', certa: 'capulana', opcs: ['capulana', 'panela', 'enxada', 'pedra'] },
                { frase: 'Vamos de chapa para a ___.', certa: 'escola', opcs: ['escola', 'lua', 'manga', 'bola'] },
                { frase: 'O professor escreve no ___ com giz.', certa: 'quadro', opcs: ['quadro', 'mar', 'pão', 'chinelo'] },
            ],
            [
                { frase: 'O elefante é muito ___, mas o rato é pequeno.', certa: 'grande', opcs: ['grande', 'rápido', 'frio', 'doce'] },
                { frase: 'Ontem, nós ___ à escola a pé.', certa: 'fomos', opcs: ['fomos', 'vamos', 'iremos', 'vais'] },
                { frase: 'As crianças ___ no pátio da escola.', certa: 'brincam', opcs: ['brincam', 'brinca', 'brincamos', 'brincar'] },
                { frase: 'O contrário de "alto" é ___.', certa: 'baixo', opcs: ['baixo', 'grande', 'longo', 'forte'] },
                { frase: 'Está a chover, por isso levo o ___.', certa: 'guarda-chuva', opcs: ['guarda-chuva', 'caderno', 'ventilador', 'boné'] },
                { frase: 'Moçambique fica no continente ___.', certa: 'africano', opcs: ['africano', 'europeu', 'asiático', 'americano'] },
                { frase: 'A Maria é minha irmã; ___ gosta de ler.', certa: 'ela', opcs: ['ela', 'eu', 'tu', 'eles'] },
            ],
        ],
    },
    soletrar: [
        { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
        { t: 'tartaruga', emoji: '🐢' }, { t: 'chapéu', emoji: '🎩' }, { t: 'pássaro', emoji: '🐦' },
        { t: 'floresta', emoji: '🌲' }, { t: 'cogumelo', emoji: '🍄' }, { t: 'sereia', emoji: '🧜' },
    ],
    // Soletrar por níveis: 4–5 letras · 6–7 letras · 8–9 letras
    soletrarNiveis: [
        [
            { t: 'gato', emoji: '🐱' }, { t: 'bola', emoji: '⚽' }, { t: 'casa', emoji: '🏠' },
            { t: 'sapo', emoji: '🐸' }, { t: 'peixe', emoji: '🐟' }, { t: 'flor', emoji: '🌸' },
            { t: 'pato', emoji: '🦆' },
        ],
        [
            { t: 'banana', emoji: '🍌' }, { t: 'cavalo', emoji: '🐴' }, { t: 'girafa', emoji: '🦒' },
            { t: 'abelha', emoji: '🐝' }, { t: 'chapéu', emoji: '🎩' }, { t: 'pássaro', emoji: '🐦' },
            { t: 'laranja', emoji: '🍊' }, { t: 'sereia', emoji: '🧜' },
        ],
        [
            { t: 'borboleta', emoji: '🦋' }, { t: 'elefante', emoji: '🐘' }, { t: 'guitarra', emoji: '🎸' },
            { t: 'tartaruga', emoji: '🐢' }, { t: 'floresta', emoji: '🌲' }, { t: 'cogumelo', emoji: '🍄' },
        ],
    ],
    matematica: {
        adicao: () => { const a = rand(1, 15), b = rand(1, 15); return { a, b, op: '+', res: a + b }; },
        subtracao: () => { const a = rand(5, 15), b = rand(1, a - 1); return { a, b, op: '-', res: a - b }; },
        mult: () => { const a = rand(2, 5), b = rand(2, 5); return { a, b, op: '×', res: a * b }; },
    },
    dias: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
    meses: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    // Calendário, nível 3: o que vem antes/depois + datas de Moçambique
    // (níveis 1 e 2 são gerados a partir de "dias" e "meses")
    calendarioNivel3: [
        { perg: 'Que dia vem depois de Quarta?', resp: 'Quinta', opcs: ['Quinta', 'Terça', 'Sexta', 'Sábado'] },
        { perg: 'Que dia vem antes de Sexta?', resp: 'Quinta', opcs: ['Quinta', 'Quarta', 'Sábado', 'Segunda'] },
        { perg: 'Que dia vem depois de Sábado?', resp: 'Domingo', opcs: ['Domingo', 'Segunda', 'Sexta', 'Quarta'] },
        { perg: 'Que mês vem depois de Março?', resp: 'Abril', opcs: ['Abril', 'Fevereiro', 'Maio', 'Junho'] },
        { perg: 'Que mês vem antes de Setembro?', resp: 'Agosto', opcs: ['Agosto', 'Julho', 'Outubro', 'Dezembro'] },
        { perg: 'Em que mês se celebra a Independência de Moçambique?', resp: 'Junho', opcs: ['Junho', 'Março', 'Agosto', 'Novembro'] },
        { perg: 'Em que mês se celebra o Dia dos Heróis Moçambicanos?', resp: 'Fevereiro', opcs: ['Fevereiro', 'Maio', 'Julho', 'Outubro'] },
        { perg: 'Quantos dias tem uma semana?', resp: '7', opcs: ['5', '6', '7', '8'] },
        { perg: 'Quantos meses tem um ano?', resp: '12', opcs: ['10', '11', '12', '13'] },
    ],
    diferente: [
        { grupo: ['🍎', '🍊', '🍌', '🚗'], certo: '🚗', dica: '3 frutas + 1 veículo' },
        { grupo: ['🐶', '🐱', '🐹', '📚'], certo: '📚', dica: '3 animais de estimação + 1 livro' },
        { grupo: ['✏️', '📏', '📐', '🎵'], certo: '🎵', dica: '3 materiais escolares + 1 nota musical' },
        { grupo: ['🔴', '🔵', '🟢', '⭐'], certo: '⭐', dica: '3 círculos coloridos + 1 estrela' },
        { grupo: ['🍕', '🍔', '🌮', '🎸'], certo: '🎸', dica: '3 comidas + 1 instrumento musical' },
        { grupo: ['⚽', '🏀', '🎾', '🎹'], certo: '🎹', dica: '3 bolas de desporto + 1 teclado' },
        { grupo: ['🌧️', '⛈️', '🌨️', '☀️'], certo: '☀️', dica: '3 tipos de chuva/frio + 1 sol' },
    ],
    // O Intruso por níveis: categorias óbvias · menos óbvias · regras (voar, números, leite…)
    diferenteNiveis: [
        [
            { grupo: ['🍎', '🍊', '🍌', '🚗'], certo: '🚗', dica: '3 frutas + 1 veículo' },
            { grupo: ['🐶', '🐱', '🐹', '📚'], certo: '📚', dica: '3 animais de estimação + 1 livro' },
            { grupo: ['✏️', '📏', '📐', '🎵'], certo: '🎵', dica: '3 materiais escolares + 1 nota musical' },
            { grupo: ['🔴', '🔵', '🟢', '⭐'], certo: '⭐', dica: '3 círculos coloridos + 1 estrela' },
            { grupo: ['🍕', '🍔', '🌮', '🎸'], certo: '🎸', dica: '3 comidas + 1 instrumento musical' },
            { grupo: ['⚽', '🏀', '🎾', '🎹'], certo: '🎹', dica: '3 bolas de desporto + 1 teclado' },
            { grupo: ['🌧️', '⛈️', '🌨️', '☀️'], certo: '☀️', dica: '3 tipos de chuva/frio + 1 sol' },
        ],
        [
            { grupo: ['🐘', '🦁', '🐒', '🐟'], certo: '🐟', dica: '3 animais da terra + 1 que vive na água' },
            { grupo: ['🥕', '🥦', '🥬', '🍌'], certo: '🍌', dica: '3 legumes + 1 fruta' },
            { grupo: ['👕', '👖', '🧦', '🍞'], certo: '🍞', dica: '3 peças de roupa + 1 comida' },
            { grupo: ['🚗', '🚌', '🚲', '✈️'], certo: '✈️', dica: '3 andam por terra + 1 voa' },
            { grupo: ['🦁', '🐯', '🐆', '🐄'], certo: '🐄', dica: '3 felinos + 1 vaca' },
            { grupo: ['🔨', '🔧', '🧰', '🍴'], certo: '🍴', dica: '3 ferramentas + 1 talher' },
        ],
        [
            { grupo: ['🌞', '🔥', '💡', '🧊'], certo: '🧊', dica: '3 dão luz + 1 é gelo' },
            { grupo: ['🦅', '🦉', '🦋', '🐧'], certo: '🐧', dica: '3 voam + 1 não voa' },
            { grupo: ['🐶', '🐱', '🐮', '🐍'], certo: '🐍', dica: '3 mamíferos + 1 réptil' },
            { grupo: ['🥛', '🧀', '🍦', '🥩'], certo: '🥩', dica: '3 vêm do leite + 1 é carne' },
            { grupo: ['2', '4', '8', '9'], certo: '9', dica: '3 números pares + 1 número ímpar' },
            { grupo: ['5', '10', '15', '22'], certo: '22', dica: '3 números da tabuada do 5 + 1 que não é' },
        ],
    ],
    memoria: [
        { id: 1, emoji: '🦁' }, { id: 2, emoji: '🐸' }, { id: 3, emoji: '🦊' }, { id: 4, emoji: '🐨' },
        { id: 5, emoji: '🐯' }, { id: 6, emoji: '🦄' }, { id: 7, emoji: '🐮' }, { id: 8, emoji: '🐧' },
    ],
};
