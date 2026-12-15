import { useState, useEffect, useCallback, useMemo } from 'react';

const HIGHLIGHTS_STORAGE_KEY = 'dar_al_wahi_highlights_v1';

export type HighlightColor = 'gold' | 'sage' | 'slate';

export interface PassageHighlight {
  id: string;
  documentId: string;
  excerpt: string;
  note: string;
  color: HighlightColor;
  /** Optional structural context inside a structured article or reader */
  sectionId?: string;
  chapterId?: string;
  subchapterId?: string;
  sectionLabel?: string;
  createdAt: string;
  updatedAt: string;
}

function normalizeHighlights(raw: unknown): PassageHighlight[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: PassageHighlight[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<PassageHighlight>;
    if (typeof item.documentId !== 'string' || !item.documentId.trim()) continue;
    if (typeof item.excerpt !== 'string' || !item.excerpt.trim()) continue;

    const id =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : `hl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const color: HighlightColor =
      item.color === 'sage' || item.color === 'slate' ? item.color : 'gold';
    const createdAt =
      typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString();
    const updatedAt = typeof item.updatedAt === 'string' ? item.updatedAt : createdAt;

    result.push({
      id,
      documentId: item.documentId.trim(),
      excerpt: item.excerpt.trim().slice(0, 1200),
      note: typeof item.note === 'string' ? item.note.slice(0, 4000) : '',
      color,
      sectionId: typeof item.sectionId === 'string' ? item.sectionId : undefined,
      chapterId: typeof item.chapterId === 'string' ? item.chapterId : undefined,
      subchapterId: typeof item.subchapterId === 'string' ? item.subchapterId : undefined,
      sectionLabel: typeof item.sectionLabel === 'string' ? item.sectionLabel : undefined,
      createdAt,
      updatedAt,
    });
  }

  return result;
}

function readStoredHighlights(): PassageHighlight[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HIGHLIGHTS_STORAGE_KEY);
    if (!raw) return [];
    return normalizeHighlights(JSON.parse(raw));
  } catch (e) {
    console.error('Failed to parse highlights', e);
    return [];
  }
}

function writeStoredHighlights(items: PassageHighlight[]) {
  try {
    localStorage.setItem(HIGHLIGHTS_STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to persist highlights', e);
  }
}

let globalHighlights: PassageHighlight[] = readStoredHighlights();
const highlightListeners = new Set<(items: PassageHighlight[]) => void>();

function commitHighlights(next: PassageHighlight[]) {
  globalHighlights = next;
  writeStoredHighlights(next);
  const snapshot = [...next];
  highlightListeners.forEach((listener) => listener(snapshot));
}

export function useHighlights(documentId?: string) {
  const [allHighlights, setAllHighlights] = useState<PassageHighlight[]>(() => globalHighlights);

  useEffect(() => {
    setAllHighlights([...globalHighlights]);

    const handleUpdate = (updated: PassageHighlight[]) => {
      setAllHighlights(updated);
    };
    highlightListeners.add(handleUpdate);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === HIGHLIGHTS_STORAGE_KEY) {
        const fresh = readStoredHighlights();
        globalHighlights = fresh;
        const snapshot = [...fresh];
        highlightListeners.forEach((listener) => listener(snapshot));
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      highlightListeners.delete(handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const documentHighlights = useMemo(
    () => (documentId ? allHighlights.filter((h) => h.documentId === documentId) : allHighlights),
    [allHighlights, documentId]
  );

  const addHighlight = useCallback(
    (payload: {
      documentId: string;
      excerpt: string;
      note?: string;
      color?: HighlightColor;
      sectionId?: string;
      chapterId?: string;
      subchapterId?: string;
      sectionLabel?: string;
    }): PassageHighlight | null => {
      const cleanedExcerpt = payload.excerpt.replace(/\s+/g, ' ').trim();
      if (!cleanedExcerpt) return null;

      const now = new Date().toISOString();
      const record: PassageHighlight = {
        id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        documentId: payload.documentId,
        excerpt: cleanedExcerpt.slice(0, 1200),
        note: (payload.note || '').trim().slice(0, 4000),
        color: payload.color || 'gold',
        sectionId: payload.sectionId,
        chapterId: payload.chapterId,
        subchapterId: payload.subchapterId,
        sectionLabel: payload.sectionLabel,
        createdAt: now,
        updatedAt: now,
      };

      const current = readStoredHighlights();
      commitHighlights([record, ...current]);
      return record;
    },
    []
  );

  const updateHighlight = useCallback(
    (id: string, patch: Partial<Pick<PassageHighlight, 'note' | 'color'>>) => {
      const current = readStoredHighlights();
      const idx = current.findIndex((h) => h.id === id);
      if (idx === -1) return;

      const next = [...current];
      next[idx] = {
        ...current[idx],
        ...(patch.note !== undefined ? { note: patch.note.slice(0, 4000) } : {}),
        ...(patch.color !== undefined ? { color: patch.color } : {}),
        updatedAt: new Date().toISOString(),
      };
      commitHighlights(next);
    },
    []
  );

  const deleteHighlight = useCallback((id: string): PassageHighlight | null => {
    const current = readStoredHighlights();
    const target = current.find((h) => h.id === id);
    if (!target) return null;
    commitHighlights(current.filter((h) => h.id !== id));
    return target;
  }, []);

  const restoreHighlight = useCallback((item: PassageHighlight) => {
    const current = readStoredHighlights();
    if (current.some((h) => h.id === item.id)) return;
    commitHighlights([item, ...current]);
  }, []);

  const importHighlights = useCallback(
    (incoming: PassageHighlight[], mode: 'merge' | 'replace') => {
      const cleaned = normalizeHighlights(incoming);
      if (mode === 'replace') {
        commitHighlights(cleaned);
        return;
      }

      const current = readStoredHighlights();
      const map = new Map<string, PassageHighlight>();
      for (const h of current) map.set(h.id, h);
      for (const inc of cleaned) {
        const existing = map.get(inc.id);
        if (!existing || new Date(inc.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()) {
          map.set(inc.id, inc);
        }
      }
      commitHighlights(Array.from(map.values()));
    },
    []
  );

  return {
    highlights: documentHighlights,
    allHighlights,
    addHighlight,
    updateHighlight,
    deleteHighlight,
    restoreHighlight,
    importHighlights,
  };
}
