import React from 'react';
import { FAIXAS } from '../games/shared.js';
import ProgressBar from './ProgressBar.jsx';

export function MenuMundo({ mundo, onJogo, onVoltar, estrelas, faixa }) {
    const F = FAIXAS[faixa];
    /* mapa de detalhes por id de jogo */
    const detalhes = {
        /* young */
        abc: { nome: 'Aprende o ABC', emoji: '🔤', desc: 'Aprende as letras e os seus sons', dica: 'Toca na letra correcta!' },
        baloes: { nome: 'Balões', emoji: '🎈', desc: 'Cores, figuras, letras e números', dica: 'Ouve a missão e olha bem!' },
        vogais: { nome: 'As Vogais', emoji: '🔵', desc: 'Treina as 5 vogais: A · E · I · O · U', dica: 'Ouve e escolhe a vogal certa!' },
        numeros: { nome: 'Números 1–10', emoji: '🔢', desc: 'Conta os objectos e escolhe o número', dica: 'Conta com cuidado!' },
        contar: { nome: 'Conta comigo', emoji: '🐣', desc: 'Conta objectos até 20 e os números até 100', dica: 'Toca em cada um para contar!' },
        cores: { nome: 'Cores', emoji: '🎨', desc: 'Aprende os nomes das cores', dica: 'Que cor é esta?' },
        pescaria: { nome: 'Pescaria', emoji: '🎣', desc: 'Pesca letras, números e formas', dica: 'Ouve bem e pesca o peixe certo!' },
        formas: { nome: 'Formas', emoji: '🔺', desc: 'Identifica as formas geométricas', dica: 'Círculo, quadrado ou triângulo?' },
        memoria: { nome: 'Jogo da Memória', emoji: '🧠', desc: 'Encontra os pares de emojis iguais', dica: 'Treina a tua memória!' },
        baloes: { nome: 'Balões', emoji: '🎈', desc: 'Cores, figuras, letras e números', dica: 'Ouve a missão e olha bem!' },
        animais: { nome: 'Sons dos animais', emoji: '🦁', desc: 'Ouve o som e descobre o animal', dica: 'Toca no 🔊 para ouvir outra vez!' },
        frutos: { nome: 'Mercado dos frutos', emoji: '🥭', desc: 'Põe os frutos certos no cesto', dica: 'Toca nos frutos e conta com a voz!' },
        sombras: { nome: 'Sombras', emoji: '🦒', desc: 'Descobre de quem é a sombra', dica: 'Olha bem para a forma!' },
        mesa: { nome: 'O que falta na mesa?', emoji: '🪄', desc: 'Descobre o que desapareceu', dica: 'Olha bem antes da magia!' },
        salto: { nome: 'Salto das Letras', emoji: '🚗', desc: 'Apanha as letras por ordem', dica: 'Olha para a figura antes de conduzir!' },
        /* older */
        musica: { nome: 'Sequência musical', emoji: '🎵', desc: 'Ouve a sequência e repete-a', dica: 'Olha e ouve com atenção!' },
        pontos: { nome: 'Liga os pontos', emoji: '✨', desc: 'Liga os números e descobre o desenho', dica: 'Conta pela ordem certa!' },
        leitura: { nome: 'Leitura', emoji: '📖', desc: 'Completa as frases com a palavra certa', dica: 'Lê com atenção!' },
        soletrar: { nome: 'Soletrar', emoji: '🔡', desc: 'Apanha as letras para formar a palavra', dica: 'Muda de faixa e apanha as letras por ordem!' },
        matematica: { nome: 'O Jacaré Guloso', emoji: '🐊', desc: 'Escolhe o número maior — o jacaré quer comer!', dica: 'O jacaré come sempre o maior!' },
        calendario: { nome: 'Calendário', emoji: '📅', desc: 'Aprende os dias da semana e os meses', dica: 'Qual é o dia ou mês correcto?' },
        diferente: { nome: 'O Intruso', emoji: '🔍', desc: 'Encontra o elemento que não pertence ao grupo', dica: 'Um destes não é como os outros!' },
        memoria2: { nome: 'Memória Avançada', emoji: '🧠', desc: '8 pares para encontrar — mais difícil!', dica: 'Concentra-te e memoriza!' },
        tabuada: { nome: 'Números e Tabuada', emoji: '✖️', desc: 'Completa sequências e treina a tabuada', dica: 'Conta de 2 em 2, de 5 em 5…' },
        ze: { nome: 'Mercado do Zé', emoji: '🛒', desc: 'Calcula o troco das compras em meticais', dica: 'Troco = o que pagaste − o que custou!' },
        voo: { nome: 'O Voo da Natureza', emoji: '✈️', desc: 'Responde certo e faz o avião subir', dica: 'Pensa no corpo e nas plantas!' },
        corrida: { nome: 'Corrida do Saber', emoji: '🏎️', desc: 'Conduz, faz contas e completa palavras!', dica: 'Toca à esquerda ou à direita para mudar de faixa!' },
        frases: { nome: 'Frases desordenadas', emoji: '🔤', desc: 'Toca nas palavras pela ordem certa', dica: 'Quem faz? O que faz? Onde?' },
        quiz: { nome: 'Quiz de Moçambique', emoji: '🇲🇿', desc: 'Capital, províncias, rios e história', dica: 'Pensa no teu país!' },
        relogio: { nome: 'Relógio', emoji: '🕒', desc: 'Lê as horas no relógio', dica: 'O ponteiro curto marca as horas!' },
        silabas: { nome: 'Sílabas', emoji: '👏', desc: 'Conta as sílabas de cada palavra', dica: 'Bate palmas a cada sílaba!' },
        desafio: { nome: 'Desafio do dia', emoji: '🔥', desc: '3 perguntas variadas e bónus diário', dica: 'Joga todos os dias para a tua série crescer!' },
    };
    const d = detalhes[mundo.id] || { nome: mundo.nome, emoji: mundo.emoji, desc: mundo.desc, dica: 'Boa sorte!' };
    const pct = Math.min(Math.round((estrelas / mundo.max) * 100), 100);
    const stars = pct >= 90 ? 3 : pct >= 50 ? 2 : pct >= 20 ? 1 : 0;
    return (React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' } },
        React.createElement("div", { style: { background: `linear-gradient(135deg,${mundo.cor},${mundo.sombra})`,
                padding: '14px 14px 18px', flexShrink: 0, boxShadow: `0 6px 0 ${mundo.sombra}55` } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 } },
                React.createElement("button", { onClick: onVoltar, style: { background: 'rgba(255,255,255,.22)', border: 'none',
                        borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', cursor: 'pointer', fontSize: '1.1rem', color: '#fff' } }, "\u2190"),
                React.createElement("span", { style: { fontSize: '2.2rem' } }, d.emoji),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                            fontSize: '1.1rem', color: '#fff' } }, d.nome),
                    React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                            fontSize: '.72rem', color: 'rgba(255,255,255,.8)' } }, d.desc))),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 10 } },
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement(ProgressBar, { valor: estrelas, max: mundo.max, cor: "rgba(255,255,255,.9)", h: 8 })),
                React.createElement("span", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        fontSize: '.75rem', color: 'rgba(255,255,255,.9)', whiteSpace: 'nowrap' } },
                    "\u2B50",
                    estrelas,
                    "/",
                    mundo.max))),
        React.createElement("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', padding: '28px 20px', gap: 20,
                background: faixa === 'young'
                    ? 'linear-gradient(160deg,#FFF3E8,#FEF9C3)'
                    : 'linear-gradient(160deg,#F8FAFC,#EEF2FF)' } },
            React.createElement("div", { style: { fontSize: '5.5rem', lineHeight: 1,
                    filter: `drop-shadow(0 8px 0 ${mundo.sombra}44)`,
                    animation: 'mascotBreathe 3s ease-in-out infinite' } }, d.emoji),
            React.createElement("div", { style: { textAlign: 'center' } },
                React.createElement("div", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: '1.6rem', color: '#1C1917', marginBottom: 6 } }, d.nome),
                React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                        fontSize: '.92rem', color: '#64748B', marginBottom: 8 } }, d.desc),
                React.createElement("div", { style: { display: 'inline-flex', alignItems: 'center', gap: 6,
                        background: `${mundo.cor}18`, border: `1.5px solid ${mundo.cor}44`,
                        borderRadius: 20, padding: '6px 16px' } },
                    React.createElement("span", { style: { fontSize: '1rem' } }, "\uD83D\uDCA1"),
                    React.createElement("span", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 800,
                            fontSize: '.8rem', color: mundo.sombra } }, d.dica))),
            React.createElement("div", { style: { display: 'flex', gap: 10 } }, [0, 1, 2].map(i => (React.createElement("span", { key: i, style: { fontSize: '2.2rem',
                    filter: i < stars
                        ? 'drop-shadow(0 3px 6px rgba(245,158,11,.6))'
                        : 'grayscale(1) opacity(.25)',
                    animation: i < stars
                        ? `starPop .5s cubic-bezier(.34,1.56,.64,1) ${i * .15}s both`
                        : 'none' } }, "\u2B50")))),
            React.createElement("button", { onClick: () => onJogo(mundo.id), style: {
                    background: `linear-gradient(135deg,${mundo.cor},${mundo.sombra})`,
                    border: 'none', borderRadius: 24,
                    padding: '18px 48px', cursor: 'pointer',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '1.3rem', color: '#fff',
                    boxShadow: `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`,
                    transition: 'transform .1s, box-shadow .1s',
                    WebkitTapHighlightColor: 'transparent',
                    animation: 'popIn .4s cubic-bezier(.34,1.56,.64,1)',
                }, onPointerDown: e => { e.currentTarget.style.transform = 'translateY(5px)'; e.currentTarget.style.boxShadow = `0 2px 0 ${mundo.sombra}`; }, onPointerUp: e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`; }, onPointerLeave: e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 7px 0 ${mundo.sombra}, 0 12px 30px ${mundo.cor}55`; } }, "\uD83C\uDFAE Jogar Agora!"),
            React.createElement("div", { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700,
                    fontSize: '.72rem', color: '#94A3B8' } },
                pct,
                "% completo \u00B7 ",
                estrelas,
                " de ",
                mundo.max,
                " pontos"))));
}

export default MenuMundo;
