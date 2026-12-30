import { useState } from 'react';
import { useInstallPrompt } from './hooks/useInstallPrompt.js';
import PwaChrome from './components/PwaChrome.jsx';
import ProfilesScreen from './screens/ProfilesScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import { initPwa } from './services/pwa.js';
import { useEffect } from 'react';
import { entrarPerfil } from './services/perfilJogos.js';

export default function App() {
  const [activeProfile, setActiveProfile] = useState(null);
  useInstallPrompt();
  useEffect(() => { initPwa(); }, []);
  return (
    <>
      <PwaChrome />
      {activeProfile
        ? <GameScreen perfilSelecionado={activeProfile} onLogout={() => setActiveProfile(null)} />
        : <><ProfilesScreen onSelect={p => { entrarPerfil(p.id); setActiveProfile(p); }} /><a href="./dois.html" style={{ display: 'block', margin: '12px auto', padding: '12px 18px', width: 'fit-content', borderRadius: 16, background: '#6366F1', color: '#fff', fontWeight: 800, textDecoration: 'none' }}>👫 Jogar a dois</a></>}
    </>
  );
}
