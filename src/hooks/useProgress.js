import { useCallback, useState } from 'react';
import { loadProgress, saveProgress } from '../services/storage.js';

export function useProgress(profileId, defaults = {}) {
  const [progress, setProgress] = useState(() => loadProgress(profileId, defaults));
  const save = useCallback((value) => {
    saveProgress(profileId, value);
    setProgress(value);
  }, [profileId]);
  return { progress, save };
}
