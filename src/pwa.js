import { useState, useEffect } from 'react';

/* ------------------------------------------------------------------
   Convite de instalação.
   O Chrome dispara "beforeinstallprompt" UMA vez, muitas vezes antes
   de o React arrancar. Por isso o ouvinte é ligado já aqui, ao carregar
   o módulo, e guardamos o evento para o botão usar quando quiser.
   ------------------------------------------------------------------ */
let promptDiferido = null;
const ouvintes = new Set();
const avisar = () => ouvintes.forEach(f => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();          // impede o mini-aviso do Chrome; o botão faz o convite
    promptDiferido = e;
    avisar();
  });
  window.addEventListener('appinstalled', () => {
    promptDiferido = null;
    avisar();
  });
}

const jaEstaInstalada = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const ehIOS = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream;

// Usado também pelo aviso de instalação: devolve null se o Chrome ainda não permitiu instalar.
export async function pedirInstalacao() {
  if (!promptDiferido) return null;
  const evento = promptDiferido;
  promptDiferido = null;
  evento.prompt();
  const escolha = await evento.userChoice;
  avisar();
  return escolha.outcome;
}

export function useInstalarApp() {
  const [, forcar] = useState(0);
  useEffect(() => {
    const f = () => forcar(n => n + 1);
    ouvintes.add(f);
    return () => { ouvintes.delete(f); };
  }, []);
  const instalada = jaEstaInstalada();
  return {
    jaInstalada: instalada,
    podeInstalar: !!promptDiferido && !instalada,   // Android/Chrome/Edge: botão "Instalar"
    mostrarAjudaIOS: ehIOS() && !instalada,         // iPhone/iPad: só dá para instalar à mão
    instalar: async () => {
      if (!promptDiferido) return null;
      promptDiferido.prompt();
      const escolha = await promptDiferido.userChoice;
      promptDiferido = null;
      avisar();
      return escolha.outcome;                       // 'accepted' ou 'dismissed'
    },
  };
}

/* ------------------------------------------------------------------
   Service worker (igual ao que tinhas)
   ------------------------------------------------------------------ */
let serviceWorkerRegistrationStarted = false;

export function initPwa() {
  if (serviceWorkerRegistrationStarted) return;
  serviceWorkerRegistrationStarted = true;
  if (!('serviceWorker' in navigator)) return;

  // Se já havia um service worker a controlar a página, quando um novo
  // assumir o controlo recarregamos uma única vez para mostrar a versão nova.
  const tinhaControlador = !!navigator.serviceWorker.controller;
  let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaControlador || recarregou) return;
    recarregou = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(registration => {
      console.info('[SW] Registado:', registration.scope);
      registration.update();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update();
      });
    })
    .catch(error => console.warn('[SW] Erro no registo:', error));
}
