import { useEffect, useRef } from 'react';
import PwaChrome from './components/PwaChrome.jsx';
import { initPwa } from './services/pwa.js';
import { FB } from './services/firebase.js';
import { mountLegacyApp } from './legacy/lerbem-app.js';

export default function App() {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return undefined;
    mounted.current = true;
    window.FB = FB;
    const target = document.getElementById('legacy-mount');
    if (target) mountLegacyApp(target);
    initPwa();
    return undefined;
  }, []);

  return (
    <>
      <PwaChrome />
      <main id="legacy-mount" aria-label="Aplicação LerBem" />
    </>
  );
}
