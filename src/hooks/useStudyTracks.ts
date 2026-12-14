import { useState, useEffect, useCallback } from 'react';

const TRACKS_STORAGE_KEY = 'dar_al_wahi_study_tracks_v1';

interface TrackProgressState {
  /** Keyed by `${trackId}:${stepId}` -> ISO completed timestamp */
  completedSteps: Record<string, string>;
}

function readProgress(): TrackProgressState {
  if (typeof window === 'undefined') return { completedSteps: {} };
  try {
    const raw = localStorage.getItem(TRACKS_STORAGE_KEY);
    if (!raw) return { completedSteps: {} };
    const parsed = JSON.parse(raw) as Partial<TrackProgressState>;
    if (parsed && parsed.completedSteps && typeof parsed.completedSteps === 'object') {
      return { completedSteps: { ...parsed.completedSteps } };
    }
    return { completedSteps: {} };
  } catch {
    return { completedSteps: {} };
  }
}

function writeProgress(state: TrackProgressState) {
  try {
    localStorage.setItem(TRACKS_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save study track progress', e);
  }
}

let globalProgress: TrackProgressState = readProgress();
const progressListeners = new Set<(state: TrackProgressState) => void>();

function commitProgress(next: TrackProgressState) {
  globalProgress = next;
  writeProgress(next);
  const snap: TrackProgressState = { completedSteps: { ...next.completedSteps } };
  progressListeners.forEach((l) => l(snap));
}

export function useStudyTracks() {
  const [progress, setProgress] = useState<TrackProgressState>(() => globalProgress);

  useEffect(() => {
    setProgress({ completedSteps: { ...globalProgress.completedSteps } });

    const onUpdate = (next: TrackProgressState) => setProgress(next);
    progressListeners.add(onUpdate);

    const onStorage = (e: StorageEvent) => {
      if (e.key === TRACKS_STORAGE_KEY) {
        const fresh = readProgress();
        globalProgress = fresh;
        progressListeners.forEach((l) => l({ completedSteps: { ...fresh.completedSteps } }));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      progressListeners.delete(onUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const isStepComplete = useCallback(
    (trackId: string, stepId: string) => Boolean(progress.completedSteps[`${trackId}:${stepId}`]),
    [progress.completedSteps]
  );

  const toggleStepComplete = useCallback((trackId: string, stepId: string) => {
    const key = `${trackId}:${stepId}`;
    const current = readProgress();
    const nextSteps = { ...current.completedSteps };
    if (nextSteps[key]) {
      delete nextSteps[key];
    } else {
      nextSteps[key] = new Date().toISOString();
    }
    commitProgress({ completedSteps: nextSteps });
  }, []);

  const markStepComplete = useCallback((trackId: string, stepId: string) => {
    const key = `${trackId}:${stepId}`;
    const current = readProgress();
    if (current.completedSteps[key]) return;
    commitProgress({
      completedSteps: {
        ...current.completedSteps,
        [key]: new Date().toISOString(),
      },
    });
  }, []);

  const resetTrack = useCallback((trackId: string) => {
    const current = readProgress();
    const prefix = `${trackId}:`;
    const nextSteps: Record<string, string> = {};
    for (const [k, v] of Object.entries(current.completedSteps)) {
      if (!k.startsWith(prefix)) nextSteps[k] = v;
    }
    commitProgress({ completedSteps: nextSteps });
  }, []);

  return {
    completedSteps: progress.completedSteps,
    isStepComplete,
    toggleStepComplete,
    markStepComplete,
    resetTrack,
  };
}
