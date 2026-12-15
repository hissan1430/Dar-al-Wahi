import { useState, useEffect, useCallback, useMemo } from 'react';

const PDF_BOOKMARKS_STORAGE_KEY = 'dar_al_wahi_pdf_bookmarks_v1';

export interface PdfPageBookmark {
  id: string;
  documentId: string;
  page: number;
  label: string;
  createdAt: string;
  updatedAt: string;
}

function readAllPdfBookmarks(): PdfPageBookmark[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PDF_BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (b): b is PdfPageBookmark =>
          Boolean(
            b &&
              typeof b === 'object' &&
              typeof b.id === 'string' &&
              typeof b.documentId === 'string' &&
              typeof b.page === 'number' &&
              Number.isFinite(b.page) &&
              b.page >= 1
          )
      )
      .map((b) => ({
        id: b.id,
        documentId: b.documentId,
        page: Math.floor(b.page),
        label: typeof b.label === 'string' ? b.label.trim().slice(0, 140) : '',
        createdAt: typeof b.createdAt === 'string' ? b.createdAt : new Date().toISOString(),
        updatedAt: typeof b.updatedAt === 'string' ? b.updatedAt : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

function writeAllPdfBookmarks(items: PdfPageBookmark[]) {
  try {
    localStorage.setItem(PDF_BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to persist PDF page bookmarks', e);
  }
}

let globalPdfBookmarks: PdfPageBookmark[] = readAllPdfBookmarks();
const listeners = new Set<(items: PdfPageBookmark[]) => void>();

function commitPdfBookmarks(next: PdfPageBookmark[]) {
  globalPdfBookmarks = next;
  writeAllPdfBookmarks(next);
  const snap = [...next];
  listeners.forEach((l) => l(snap));
}

export function usePdfBookmarks(documentId?: string) {
  const [allPdfBookmarks, setAllPdfBookmarks] = useState<PdfPageBookmark[]>(() => globalPdfBookmarks);

  useEffect(() => {
    setAllPdfBookmarks([...globalPdfBookmarks]);

    const onUpdate = (items: PdfPageBookmark[]) => setAllPdfBookmarks(items);
    listeners.add(onUpdate);

    const onStorage = (e: StorageEvent) => {
      if (e.key === PDF_BOOKMARKS_STORAGE_KEY) {
        const fresh = readAllPdfBookmarks();
        globalPdfBookmarks = fresh;
        listeners.forEach((l) => l([...fresh]));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(onUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const documentPdfBookmarks = useMemo(() => {
    if (!documentId) return allPdfBookmarks;
    return allPdfBookmarks
      .filter((b) => b.documentId === documentId)
      .sort((a, b) => a.page - b.page);
  }, [allPdfBookmarks, documentId]);

  const upsertPdfBookmark = useCallback(
    (docId: string, page: number, label: string): PdfPageBookmark => {
      const cleanPage = Math.max(1, Math.floor(page));
      const cleanLabel = label.trim().slice(0, 140);
      const now = new Date().toISOString();
      const current = readAllPdfBookmarks();
      const existing = current.find((b) => b.documentId === docId && b.page === cleanPage);

      if (existing) {
        const updated: PdfPageBookmark = {
          ...existing,
          label: cleanLabel,
          updatedAt: now,
        };
        commitPdfBookmarks(current.map((b) => (b.id === existing.id ? updated : b)));
        return updated;
      }

      const created: PdfPageBookmark = {
        id: `pdfbm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        documentId: docId,
        page: cleanPage,
        label: cleanLabel,
        createdAt: now,
        updatedAt: now,
      };
      commitPdfBookmarks([created, ...current]);
      return created;
    },
    []
  );

  const updatePdfBookmarkLabel = useCallback((id: string, label: string) => {
    const cleanLabel = label.trim().slice(0, 140);
    const now = new Date().toISOString();
    const current = readAllPdfBookmarks();
    commitPdfBookmarks(
      current.map((b) => (b.id === id ? { ...b, label: cleanLabel, updatedAt: now } : b))
    );
  }, []);

  const deletePdfBookmark = useCallback((id: string): PdfPageBookmark | undefined => {
    const current = readAllPdfBookmarks();
    const target = current.find((b) => b.id === id);
    if (!target) return undefined;
    commitPdfBookmarks(current.filter((b) => b.id !== id));
    return target;
  }, []);

  const restorePdfBookmark = useCallback((record: PdfPageBookmark) => {
    const current = readAllPdfBookmarks();
    if (current.some((b) => b.id === record.id)) return;
    commitPdfBookmarks([record, ...current]);
  }, []);

  const importPdfBookmarks = useCallback(
    (incoming: PdfPageBookmark[], mode: 'merge' | 'replace') => {
      const sanitized = incoming
        .filter((b) => b && typeof b.documentId === 'string' && typeof b.page === 'number' && b.page >= 1)
        .map((b) => ({
          id: b.id || `pdfbm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          documentId: b.documentId.trim(),
          page: Math.floor(b.page),
          label: (b.label || '').trim().slice(0, 140),
          createdAt: b.createdAt || new Date().toISOString(),
          updatedAt: b.updatedAt || b.createdAt || new Date().toISOString(),
        }));

      if (mode === 'replace') {
        commitPdfBookmarks(sanitized);
        return;
      }

      const current = readAllPdfBookmarks();
      const map = new Map<string, PdfPageBookmark>();
      // Deduplicate by documentId:page so merge keeps most recently updated record
      for (const b of current) {
        map.set(`${b.documentId}:${b.page}`, b);
      }
      for (const b of sanitized) {
        const key = `${b.documentId}:${b.page}`;
        const prev = map.get(key);
        if (!prev || new Date(b.updatedAt).getTime() >= new Date(prev.updatedAt).getTime()) {
          map.set(key, b);
        }
      }
      commitPdfBookmarks(
        Array.from(map.values()).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
      );
    },
    []
  );

  return {
    pdfBookmarks: documentPdfBookmarks,
    allPdfBookmarks,
    upsertPdfBookmark,
    updatePdfBookmarkLabel,
    deletePdfBookmark,
    restorePdfBookmark,
    importPdfBookmarks,
  };
}
