import React, { useMemo, useState } from 'react';
import LegacyHub from './LegacyHub.jsx';
import { AdultGateDialog } from './PrototypeDialogs.jsx';

const ACTIVITIES = [
  { id: 'abc', emoji: '🔤', name: 'ABC', desc: 'Letras e sons' },
  { id: 'vogais', emoji: '🔵', name: 'Vogais', desc: 'Ouve e escolhe' },
  { id: 'numeros', emoji: '🐊', name: 'Jacaré Guloso', desc: 'Quem tem mais?' },
  { id: 'memoria', emoji: '🧠', name: 'Memória', desc: 'Encontra os pares' },
];

function YoungHub({ perfil, avatar, mundosData = {}, onStartAbc, onParent, onLogout, onOpenSettings }) {
  const [gate, setGate] = useState(null);
  const [notice, setNotice] = useState('');
  const totalStars = useMemo(() => Object.values(mundosData).reduce((total, value) => total + Number(value || 0), 0), [mundosData]);
  const abcStars = Math.min(Number(mundosData.abc || 0), 15);
  const showNotice = message => {
    setNotice(message);
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => setNotice(''), 2800);
  };
  const completeGate = label => {
    setGate(null);
    if (label === 'Área dos pais') onParent?.();
    if (label === 'Trocar criança') onLogout?.();
  };
  return React.createElement('div', { className: 'prototype-view prototype-hub', 'aria-labelledby': 'hub-title' },
    React.createElement('header', { className: 'prototype-topbar' },
      React.createElement('div', { className: 'prototype-profile' },
        React.createElement('div', { className: 'prototype-avatar', 'aria-hidden': 'true' }, avatar || '🐣'),
        React.createElement('div', null,
          React.createElement('strong', null, perfil || 'Kenny'),
          React.createElement('small', null, '4–6 anos · Perfil infantil'))),
      React.createElement('button', { className: 'prototype-icon-btn', type: 'button', 'aria-label': 'Abrir definições de som e animação', 'aria-haspopup': 'dialog', onClick: onOpenSettings }, '⚙️')),
    React.createElement('div', { className: 'prototype-hero' },
      React.createElement('div', { className: 'prototype-eyebrow' }, 'A tua próxima aventura'),
      React.createElement('h1', { id: 'hub-title', tabIndex: -1 }, `Olá, ${perfil || 'Kenny'}!`),
      React.createElement('p', null, 'Vamos continuar a aprender sem complicar.'),
      React.createElement('div', { className: 'prototype-continue-card', 'aria-label': 'Actividade recomendada: ABC' },
        React.createElement('div', { className: 'prototype-activity-icon', 'aria-hidden': 'true' }, '🔤'),
        React.createElement('div', null,
          React.createElement('h2', null, 'Continuar o ABC'),
          React.createElement('p', null, `Já tens ${abcStars} de 15 estrelas`)),
        React.createElement('button', { className: 'prototype-primary', type: 'button', onClick: onStartAbc }, 'Continuar'))),
    React.createElement('div', { className: 'prototype-section-head' },
      React.createElement('h2', null, 'Escolher outra actividade'),
      React.createElement('span', null, `${ACTIVITIES.length} actividades`)),
    React.createElement('ul', { className: 'prototype-activities', 'aria-label': 'Actividades disponíveis' }, ACTIVITIES.map(activity => {
      const stars = Math.min(Number(mundosData[activity.id] || 0), 15);
      return React.createElement('li', { key: activity.id },
        React.createElement('button', { className: 'prototype-activity', type: 'button', onClick: activity.id === 'abc' ? onStartAbc : () => showNotice('Esta actividade ainda não está disponível no protótipo.') },
          React.createElement('span', { className: 'prototype-activity-icon', 'aria-hidden': 'true' }, activity.emoji),
          React.createElement('span', null,
            React.createElement('strong', null, activity.name),
            React.createElement('small', null, `${activity.desc}${activity.id === 'abc' || stars ? ` · ${stars}/15 estrelas` : ' · Começar'}`)),
          React.createElement('span', { className: 'prototype-arrow', 'aria-hidden': 'true' }, '›')));
    })),
    React.createElement('div', { className: 'prototype-summary', 'aria-label': 'Resumo do progresso' },
      React.createElement('div', { className: 'prototype-stat' }, React.createElement('strong', null, `⭐ ${totalStars}`), React.createElement('small', null, 'estrelas')),
      React.createElement('div', { className: 'prototype-stat' }, React.createElement('strong', null, '🏅 2'), React.createElement('small', null, 'nível')),
      React.createElement('div', { className: 'prototype-stat' }, React.createElement('strong', null, '🔥 3'), React.createElement('small', null, 'dias seguidos'))),
    React.createElement('div', { className: 'prototype-footer-actions' },
      React.createElement('button', { className: 'prototype-secondary', type: 'button', onClick: () => setGate('Área dos pais') }, '🔐 Área dos pais'),
      React.createElement('button', { className: 'prototype-secondary', type: 'button', onClick: () => setGate('Trocar criança') }, '↩ Trocar criança')),
    notice && React.createElement('div', { className: 'prototype-toast', role: 'status', 'aria-live': 'polite' }, notice),
    React.createElement(AdultGateDialog, { open: Boolean(gate), label: gate, onClose: () => setGate(null), onSuccess: completeGate }));
}

export default function Hub(props) {
  if (props.faixa === 'young') return React.createElement(YoungHub, props);
  return React.createElement(LegacyHub, props);
}
