import React, { useEffect, useMemo, useRef, useState } from 'react';
import { D_YOUNG } from '../../data/gamesYoung.js';
import { falar, shuffle } from '../shared.js';
import { ExitDialog } from '../../components/PrototypeDialogs.jsx';

export default function JogoABC_Young({ onFim, onXp, soundEnabled = true, animationsEnabled = true }) {
  const rounds = D_YOUNG.abcPrototype;
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [wrongChoices, setWrongChoices] = useState([]);
  const [locked, setLocked] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const lockTimer = useRef(null);
  const advanceTimer = useRef(null);
  const current = rounds[round];
  // Baralha as opções uma vez por ronda (a resposta certa já não fica sempre na 1.ª posição)
  const options = useMemo(() => shuffle(current.opcoes), [round]);
  const speak = text => { if (soundEnabled) falar(text, 0.8); };

  useEffect(() => () => { window.clearTimeout(lockTimer.current); window.clearTimeout(advanceTimer.current); }, []);
  useEffect(() => {
    setFeedback(null);
    setWrongChoices([]);
    speak(`${current.palavra}. Qual é a primeira letra?`);
  }, [round]);

  const answer = letter => {
    if (locked || feedback?.tipo === 'certo' || wrongChoices.includes(letter)) return;
    setLocked(true);
    window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(() => setLocked(false), 500);
    if (letter !== current.letra) {
      setWrongChoices(previous => [...previous, letter]);
      navigator.vibrate?.([30, 50, 30]);
      setFeedback({ tipo: 'errado', icon: '💡', titulo: 'Quase!', texto: 'Ouve a palavra outra vez e repara no primeiro som.' });
      speak('Quase. Ouve a palavra outra vez e repara no primeiro som.');
      return;
    }
    navigator.vibrate?.(40);
    onXp?.(10);
    setFeedback({ tipo: 'certo', icon: '🌟', titulo: 'Muito bem!', texto: `${current.palavra[0].toUpperCase()}${current.palavra.slice(1)} começa com a letra ${current.letra}.` });
    speak(`Muito bem! ${current.palavra} começa com a letra ${current.letra}.`);
    // Passa sozinho à pergunta seguinte (ou termina) depois de a criança ver e ouvir a resposta
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      if (round >= rounds.length - 1) onFim?.();
      else setRound(value => value + 1);
    }, 2400);
  };
  const done = feedback?.tipo === 'certo';

  return <div className={`prototype-view prototype-game${animationsEnabled ? '' : ' reduced-motion'}`} aria-labelledby="abc-game-title">
    <div className="prototype-game-top">
      <button className="prototype-icon-btn" type="button" aria-label="Sair da actividade" onClick={() => setExitOpen(true)}>←</button>
      <div className="prototype-game-title">
        <h1 id="abc-game-title" tabIndex="-1">Aprende o ABC</h1>
        <div className="prototype-dots" role="img" aria-label={`Ronda ${round + 1} de ${rounds.length}`}>
          {rounds.map((_, index) => <i key={index} className={index < round || (done && index === round) ? 'done' : index === round ? 'now' : ''} />)}
        </div>
      </div>
    </div>
    <div className="prototype-stage">
      <div className="prototype-slot">
        {feedback ? <div className={`prototype-feedback ${feedback.tipo === 'certo' ? 'good' : 'bad'}`} role="status" aria-live="polite">
          <span className="prototype-feedback-icon" aria-hidden="true">{feedback.icon}</span>
          <div><strong>{feedback.titulo}</strong><p>{feedback.texto}</p></div>
        </div> : <p className="prototype-instruction">Qual é a primeira letra?</p>}
      </div>
      <button className="prototype-picture-card" type="button" aria-label={`Ouvir a palavra. Imagem de ${current.alt}`} onClick={() => speak(current.palavra)}>
        <span className="prototype-picture" aria-hidden="true">{current.emoji}</span>
        <span className="prototype-badge" aria-hidden="true">🔊</span>
      </button>
    </div>
    <div className="prototype-answers" role="group" aria-label="Escolhe uma letra">
      {options.map(letter => <button key={letter} className={`prototype-answer${done && letter === current.letra ? ' correct' : wrongChoices.includes(letter) ? ' wrong' : ''}`} type="button" disabled={wrongChoices.includes(letter) || done} aria-label={`Letra ${letter}`} onClick={() => answer(letter)}>{letter} {letter.toLowerCase()}</button>)}
    </div>
    <p className="prototype-sr-only" role="status" aria-live="polite">{feedback ? `${feedback.titulo} ${feedback.texto}` : ''}</p>
    <ExitDialog open={exitOpen} onClose={() => setExitOpen(false)} onConfirm={onFim} />
  </div>;
}

export { JogoABC_Young };
