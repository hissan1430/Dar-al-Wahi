import { useState, useEffect, useCallback } from 'react';

const FLASHCARDS_STORAGE_KEY = 'dar_al_wahi_flashcards_v1';

export type FlashcardStatus = 'mastered' | 'review';

export interface FlashcardRecord {
  status: FlashcardStatus;
  reviewCount: number;
  lastReviewedAt: string;
}

export type FlashcardProgressMap = Record<string, FlashcardRecord>;

function readFlashcardProgress(): FlashcardProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: FlashcardProgressMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v === 'object') {
        const rec = v as Partial<FlashcardRecord>;
        if (rec.status === 'mastered' || rec.status === 'review') {
          clean[k] = {
            status: rec.status,
            reviewCount:
              typeof rec.reviewCount === 'number' && Number.isFinite(rec.reviewCount)
                ? Math.max(1, Math.floor(rec.reviewCount))
                : 1,
            lastReviewedAt:
              typeof rec.lastReviewedAt === 'string'
                ? rec.lastReviewedAt
                : new Date().toISOString(),
          };
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeFlashcardProgress(map: FlashcardProgressMap) {
  try {
    localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(map));
  } catch (e) {
    console.error('Failed to persist flashcard progress', e);
  }
}

let globalProgress: FlashcardProgressMap = readFlashcardProgress();
const listeners = new Set<(map: FlashcardProgressMap) => void>();

function commitProgress(next: FlashcardProgressMap) {
  globalProgress = next;
  writeFlashcardProgress(next);
  const snap = { ...next };
  listeners.forEach((l) => l(snap));
}

export function useFlashcards() {
  const [progress, setProgress] = useState<FlashcardProgressMap>(() => globalProgress);

  useEffect(() => {
    setProgress({ ...globalProgress });

    const onUpdate = (next: FlashcardProgressMap) => setProgress(next);
    listeners.add(onUpdate);

    const onStorage = (e: StorageEvent) => {
      if (e.key === FLASHCARDS_STORAGE_KEY) {
        const fresh = readFlashcardProgress();
        globalProgress = fresh;
        listeners.forEach((l) => l({ ...fresh }));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(onUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const markCard = useCallback((cardId: string, status: FlashcardStatus) => {
    const current = readFlashcardProgress();
    const prev = current[cardId];
    commitProgress({
      ...current,
      [cardId]: {
        status,
        reviewCount: (prev?.reviewCount || 0) + 1,
        lastReviewedAt: new Date().toISOString(),
      },
    });
  }, []);

  const clearCard = useCallback((cardId: string) => {
    const current = readFlashcardProgress();
    if (!current[cardId]) return;
    const next = { ...current };
    delete next[cardId];
    commitProgress(next);
  }, []);

  const resetDeckProgress = useCallback((cardIds?: string[]) => {
    if (!cardIds) {
      commitProgress({});
      return;
    }
    const current = readFlashcardProgress();
    const idSet = new Set(cardIds);
    const next: FlashcardProgressMap = {};
    for (const [k, v] of Object.entries(current)) {
      if (!idSet.has(k)) next[k] = v;
    }
    commitProgress(next);
  }, []);

  const importFlashcardProgress = useCallback(
    (incoming: FlashcardProgressMap, mode: 'merge' | 'replace') => {
      const clean: FlashcardProgressMap = {};
      for (const [k, v] of Object.entries(incoming || {})) {
        if (v && (v.status === 'mastered' || v.status === 'review')) {
          clean[k] = {
            status: v.status,
            reviewCount: Math.max(1, Math.floor(v.reviewCount || 1)),
            lastReviewedAt: v.lastReviewedAt || new Date().toISOString(),
          };
        }
      }

      if (mode === 'replace') {
        commitProgress(clean);
        return;
      }

      const current = readFlashcardProgress();
      const merged: FlashcardProgressMap = { ...current };
      for (const [k, v] of Object.entries(clean)) {
        const prev = merged[k];
        if (
          !prev ||
          new Date(v.lastReviewedAt).getTime() >= new Date(prev.lastReviewedAt).getTime()
        ) {
          merged[k] = v;
        }
      }
      commitProgress(merged);
    },
    []
  );

  return {
    progress,
    markCard,
    clearCard,
    resetDeckProgress,
    importFlashcardProgress,
  };
}
