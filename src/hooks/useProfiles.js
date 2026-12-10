import { useEffect, useState } from 'react';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import { loadProfiles, saveProfiles } from '../services/storage.js';

export function useProfiles(firebaseApi) {
  const [profiles, setProfiles] = useState(() => loadProfiles(DEFAULT_PROFILES));

  useEffect(() => {
    let active = true;
    firebaseApi?.carregarPerfis?.().then(remoteProfiles => {
      if (!active || !Array.isArray(remoteProfiles) || remoteProfiles.length === 0) return;
      const merged = [...remoteProfiles];
      loadProfiles(DEFAULT_PROFILES).forEach(profile => {
        if (!merged.some(item => item.id === profile.id)) merged.push(profile);
      });
      saveProfiles(merged);
      setProfiles(merged);
    }).catch(() => {});
    return () => { active = false; };
  }, [firebaseApi]);

  return { profiles, setProfiles };
}
