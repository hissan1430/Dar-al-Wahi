import { useState, useEffect, useCallback } from 'react';

const NOTES_STORAGE_KEY = 'dar_al_wahi_notes';

export interface StudyNote {
  id: string;
  documentId?: string;
  title?: string;
  category?: string;
  content: string;
  createdAt: string;
  lastUpdated: string;
}

// Backwards-compatible alias
export type Note = StudyNote;

const ALLOWED_TAGS = new Set([
  'P',
  'DIV',
  'BR',
  'H2',
  'H3',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'SPAN',
]);

export function sanitizeNoteHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';
  if (typeof document === 'undefined') {
    return html.replace(/<script[\s\S]*?<\/script>/gi, '');
  }

  const template = document.createElement('template');
  template.innerHTML = html;

  const cleanNode = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        const tag = el.tagName.toUpperCase();

        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT') {
          el.remove();
          continue;
        }

        cleanNode(el);

        if (!ALLOWED_TAGS.has(tag)) {
          // Unwrap disallowed tags while keeping their sanitized text/children
          while (el.firstChild) {
            node.insertBefore(el.firstChild, el);
          }
          el.remove();
          continue;
        }

        // Preserve only safe dir and class attributes
        const dir = el.getAttribute('dir');
        const cls = el.getAttribute('class');
        for (const attr of Array.from(el.attributes)) {
          el.removeAttribute(attr.name);
        }
        if (dir === 'rtl' || dir === 'ltr') {
          el.setAttribute('dir', dir);
        }
        if (cls && cls.includes('arabic-note-block')) {
          el.setAttribute('class', 'arabic-note-block');
        }
      } else if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
      }
    }
  };

  cleanNode(template.content);
  return template.innerHTML;
}

export function extractPlainTextFromHtml(html: string): string {
  if (!html) return '';
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  }
  const div = document.createElement('div');
  div.innerHTML = sanitizeNoteHtml(html);
  return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
}

export function hasMeaningfulNoteContent(html: string): boolean {
  return extractPlainTextFromHtml(html).length > 0;
}

function normalizeNotes(raw: unknown): StudyNote[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: StudyNote[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<StudyNote>;
    const docId =
      typeof item.documentId === 'string' && item.documentId.trim().length > 0
        ? item.documentId.trim()
        : undefined;
    const id =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim()
        : docId
          ? `doc:${docId}`
          : `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    if (seen.has(id)) continue;
    seen.add(id);

    const lastUpdated =
      typeof item.lastUpdated === 'string' ? item.lastUpdated : new Date().toISOString();
    const createdAt = typeof item.createdAt === 'string' ? item.createdAt : lastUpdated;

    result.push({
      id,
      documentId: docId,
      title: typeof item.title === 'string' ? item.title : undefined,
      category: typeof item.category === 'string' ? item.category : undefined,
      content: typeof item.content === 'string' ? item.content : '',
      createdAt,
      lastUpdated,
    });
  }

  return result;
}

function readStoredNotes(): StudyNote[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    return normalizeNotes(JSON.parse(raw));
  } catch (e) {
    console.error('Failed to parse notes', e);
    return [];
  }
}

function writeStoredNotes(notes: StudyNote[]) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (e) {
    console.error('Failed to persist notes', e);
  }
}

let globalNotes: StudyNote[] = readStoredNotes();
const noteListeners = new Set<(notes: StudyNote[]) => void>();

function commitNotes(next: StudyNote[]) {
  globalNotes = next;
  writeStoredNotes(next);
  const snapshot = [...next];
  noteListeners.forEach((listener) => listener(snapshot));
}

export function useAllNotes() {
  const [notes, setNotes] = useState<StudyNote[]>(() => globalNotes);

  useEffect(() => {
    setNotes([...globalNotes]);

    const handleUpdate = (updated: StudyNote[]) => {
      setNotes(updated);
    };
    noteListeners.add(handleUpdate);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === NOTES_STORAGE_KEY) {
        const fresh = readStoredNotes();
        globalNotes = fresh;
        const snapshot = [...fresh];
        noteListeners.forEach((listener) => listener(snapshot));
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      noteListeners.delete(handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const createStandaloneNote = useCallback(
    (title = 'Untitled Study Note', category = 'General Study'): StudyNote => {
      const now = new Date().toISOString();
      const newNote: StudyNote = {
        id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title,
        category,
        content: '',
        createdAt: now,
        lastUpdated: now,
      };
      const current = readStoredNotes();
      commitNotes([newNote, ...current]);
      return newNote;
    },
    []
  );

  const upsertDocumentNote = useCallback((documentId: string, content: string): StudyNote => {
    const current = readStoredNotes();
    const now = new Date().toISOString();
    const sanitized = sanitizeNoteHtml(content);
    const existingIdx = current.findIndex(
      (n) => n.documentId === documentId || n.id === `doc:${documentId}`
    );

    if (existingIdx !== -1) {
      const updated: StudyNote = {
        ...current[existingIdx],
        documentId,
        content: sanitized,
        lastUpdated: now,
      };
      const next = [...current];
      next[existingIdx] = updated;
      commitNotes(next);
      return updated;
    }

    const created: StudyNote = {
      id: `doc:${documentId}`,
      documentId,
      content: sanitized,
      createdAt: now,
      lastUpdated: now,
    };
    commitNotes([created, ...current]);
    return created;
  }, []);

  const updateNote = useCallback(
    (
      noteId: string,
      patch: Partial<Pick<StudyNote, 'title' | 'category' | 'content'>>
    ) => {
      const current = readStoredNotes();
      const idx = current.findIndex((n) => n.id === noteId || n.documentId === noteId);
      if (idx === -1) return;

      const existing = current[idx];
      const nextNote: StudyNote = {
        ...existing,
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.content !== undefined ? { content: sanitizeNoteHtml(patch.content) } : {}),
        lastUpdated: new Date().toISOString(),
      };

      const next = [...current];
      next[idx] = nextNote;
      commitNotes(next);
    },
    []
  );

  const deleteNote = useCallback((noteIdOrDocId: string): StudyNote | null => {
    const current = readStoredNotes();
    const target = current.find(
      (n) => n.id === noteIdOrDocId || n.documentId === noteIdOrDocId
    );
    if (!target) return null;
    commitNotes(current.filter((n) => n.id !== target.id));
    return target;
  }, []);

  const restoreNote = useCallback((note: StudyNote) => {
    const current = readStoredNotes();
    if (current.some((n) => n.id === note.id)) return;
    commitNotes([note, ...current]);
  }, []);

  const getNoteForDocument = useCallback(
    (documentId: string): StudyNote | undefined => {
      return notes.find(
        (n) =>
          (n.documentId === documentId || n.id === `doc:${documentId}`) &&
          hasMeaningfulNoteContent(n.content)
      );
    },
    [notes]
  );

  const importNotes = useCallback((incoming: StudyNote[], mode: 'merge' | 'replace') => {
    const cleanedIncoming = normalizeNotes(incoming).map((n) => ({
      ...n,
      content: sanitizeNoteHtml(n.content),
    }));

    if (mode === 'replace') {
      commitNotes(cleanedIncoming);
      return;
    }

    const current = readStoredNotes();
    const map = new Map<string, StudyNote>();
    for (const n of current) {
      map.set(n.id, n);
    }
    for (const inc of cleanedIncoming) {
      const existing = map.get(inc.id);
      if (!existing) {
        map.set(inc.id, inc);
      } else {
        // Keep whichever version was updated more recently
        const incTime = new Date(inc.lastUpdated).getTime();
        const curTime = new Date(existing.lastUpdated).getTime();
        if (incTime >= curTime) {
          map.set(inc.id, inc);
        }
      }
    }
    commitNotes(Array.from(map.values()));
  }, []);

  return {
    notes,
    createStandaloneNote,
    upsertDocumentNote,
    updateNote,
    deleteNote,
    restoreNote,
    getNoteForDocument,
    importNotes,
  };
}

export function useNotes(documentId: string) {
  const { notes, upsertDocumentNote } = useAllNotes();

  const activeNote = documentId
    ? notes.find((n) => n.documentId === documentId || n.id === `doc:${documentId}`)
    : undefined;

  const noteContent = activeNote?.content || '';
  const lastUpdated = activeNote?.lastUpdated || null;

  const saveNote = useCallback(
    (content: string) => {
      if (!documentId) return;
      upsertDocumentNote(documentId, content);
    },
    [documentId, upsertDocumentNote]
  );

  return {
    noteContent,
    lastUpdated,
    saveNote,
  };
}
