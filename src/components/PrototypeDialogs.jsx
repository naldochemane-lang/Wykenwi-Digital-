import React, { useEffect, useRef, useState } from 'react';

function useDialog(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    const close = () => onClose?.();
    dialog.addEventListener('close', close);
    return () => dialog.removeEventListener('close', close);
  }, [open, onClose]);
  return ref;
}

export function SettingsDialog({ open, onClose, soundEnabled, animationsEnabled, onSoundChange, onAnimationsChange }) {
  const ref = useDialog(open, onClose);
  return React.createElement('dialog', { ref, className: 'prototype-sheet', 'aria-labelledby': 'settings-title' },
    React.createElement('h2', { id: 'settings-title' }, 'Definições rápidas'),
    React.createElement('div', { className: 'prototype-setting' },
      React.createElement('span', { id: 'lbl-sound' }, 'Som e voz'),
      React.createElement('button', { className: `prototype-toggle${soundEnabled ? ' on' : ''}`, type: 'button', 'aria-pressed': soundEnabled, 'aria-labelledby': 'lbl-sound', onClick: onSoundChange }, React.createElement('span'))),
    React.createElement('div', { className: 'prototype-setting' },
      React.createElement('span', { id: 'lbl-anim' }, 'Animações'),
      React.createElement('button', { className: `prototype-toggle${animationsEnabled ? ' on' : ''}`, type: 'button', 'aria-pressed': animationsEnabled, 'aria-labelledby': 'lbl-anim', onClick: onAnimationsChange }, React.createElement('span'))),
    React.createElement('button', { className: 'prototype-secondary prototype-wide', type: 'button', onClick: onClose }, 'Fechar'));
}

export function ExitDialog({ open, onClose, onConfirm }) {
  const ref = useDialog(open, onClose);
  return React.createElement('dialog', { ref, className: 'prototype-sheet', 'aria-labelledby': 'exit-title' },
    React.createElement('h2', { id: 'exit-title' }, 'Sair da actividade?'),
    React.createElement('p', null, 'Voltas ao menu. As estrelas ganhas ficam guardadas.'),
    React.createElement('div', { className: 'prototype-dialog-row' },
      React.createElement('button', { className: 'prototype-secondary', type: 'button', onClick: onClose }, 'Continuar a jogar'),
      React.createElement('button', { className: 'prototype-solid', type: 'button', onClick: onConfirm }, 'Sair')));
}

export function AdultGateDialog({ open, label, onClose, onSuccess }) {
  const ref = useDialog(open, onClose);
  const [values, setValues] = useState({ x: 7, y: 4, answer: '', error: '' });
  useEffect(() => {
    if (open) setValues({ x: 6 + Math.floor(Math.random() * 4), y: 4 + Math.floor(Math.random() * 5), answer: '', error: '' });
  }, [open]);
  const submit = event => {
    event.preventDefault();
    if (Number(values.answer) === values.x + values.y) {
      onClose?.();
      onSuccess?.(label);
    } else {
      setValues(current => ({ ...current, answer: '', error: 'Resposta errada. Tenta outra vez.' }));
    }
  };
  return React.createElement('dialog', { ref, className: 'prototype-sheet', 'aria-labelledby': 'gate-title' },
    React.createElement('form', { onSubmit: submit },
      React.createElement('h2', { id: 'gate-title' }, 'Só para adultos'),
      React.createElement('p', null, `Para continuar, quanto é ${values.x} + ${values.y}?`),
      React.createElement('input', { type: 'text', inputMode: 'numeric', autoComplete: 'off', value: values.answer, onChange: event => setValues(current => ({ ...current, answer: event.target.value.replace(/\D/g, '') })), 'aria-label': 'Resposta da conta' }),
      React.createElement('p', { className: 'prototype-error', role: 'alert' }, values.error),
      React.createElement('div', { className: 'prototype-dialog-row' },
        React.createElement('button', { className: 'prototype-secondary', type: 'button', onClick: onClose }, 'Cancelar'),
        React.createElement('button', { className: 'prototype-solid', type: 'submit' }, 'Entrar'))));
}
