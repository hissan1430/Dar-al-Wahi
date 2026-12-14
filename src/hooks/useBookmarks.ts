import { useState, useEffect, useCallback } from 'react';

const LEGACY_STORAGE_KEY = 'dar_al_wahi_bookmarks';
const V2_STORAGE_KEY = 'dar_al_wahi_bookmarks_v2';
const BOOKMARKS_EVENT = 'dar_al_wahi_bookmarks_updated';

export interface BookmarkRecord {
  id: string;
  savedAt: string;
  folderIds: string[];
}

export interface StudyFolder {
  id: string;
  name: string;
  createdAt: string;
}

export interface BookmarkStoreState {
  records: BookmarkRecord[];
  folders: StudyFolder[];
}

function normalizeStore(raw: unknown): BookmarkStoreState {
  if (!raw || typeof raw !== 'object') {
    return { records: [], folders: [] };
  }
  const obj = raw as { records?: unknown; folders?: unknown };
  const rawFolders = Array.isArray(obj.folders) ? obj.folders : [];
  const folders: StudyFolder[] = rawFolders
    .filter((f): f is StudyFolder => Boolean(f && typeof (f as StudyFolder).id === 'string' && typeof (f as StudyFolder).name === 'string'))
    .map((f) => ({
      id: f.id,
      name: f.name.trim().slice(0, 60),
      createdAt: typeof f.createdAt === 'string' ? f.createdAt : new Date().toISOString(),
    }))
    .filter((f) => f.name.length > 0);

  const validFolderIds = new Set(folders.map((f) => f.id));
  const seenIds = new Set<string>();
  const rawRecords = Array.isArray(obj.records) ? obj.records : [];
  const records: BookmarkRecord[] = [];

  for (const r of rawRecords) {
    if (!r || typeof (r as BookmarkRecord).id !== 'string') continue;
    const rec = r as BookmarkRecord;
    if (seenIds.has(rec.id)) continue;
    seenIds.add(rec.id);
    records.push({
      id: rec.id,
      savedAt: typeof rec.savedAt === 'string' ? rec.savedAt : new Date().toISOString(),
      folderIds: Array.isArray(rec.folderIds)
        ? Array.from(new Set(rec.folderIds.filter((fid) => typeof fid === 'string' && validFolderIds.has(fid))))
        : [],
    });
  }

  return { records, folders };
}

function readStoredState(): BookmarkStoreState {
  if (typeof window === 'undefined') {
    return { records: [], folders: [] };
  }
  try {
    const v2Raw = localStorage.getItem(V2_STORAGE_KEY);
    if (v2Raw) {
      const parsed = normalizeStore(JSON.parse(v2Raw));
      // Merge any legacy IDs that might not yet exist in v2
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacyIds = JSON.parse(legacyRaw);
        if (Array.isArray(legacyIds)) {
          const existing = new Set(parsed.records.map((r) => r.id));
          let changed = false;
          for (const id of legacyIds) {
            if (typeof id === 'string' && !existing.has(id)) {
              parsed.records.push({ id, savedAt: new Date().toISOString(), folderIds: [] });
              existing.add(id);
              changed = true;
            }
          }
          if (changed) {
            localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(parsed));
          }
        }
      }
      return parsed;
    }

    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacyIds = JSON.parse(legacyRaw);
      if (Array.isArray(legacyIds)) {
        const now = Date.now();
        const migrated: BookmarkStoreState = {
          records: legacyIds
            .filter((id): id is string => typeof id === 'string')
            .map((id, idx) => ({
              id,
              savedAt: new Date(now - (legacyIds.length - idx) * 1000).toISOString(),
              folderIds: [],
            })),
          folders: [],
        };
        localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch (e) {
    console.error('Failed to parse bookmarks', e);
  }
  return { records: [], folders: [] };
}

function writeStoredState(next: BookmarkStoreState) {
  try {
    localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify(next.records.map((r) => r.id))
    );
  } catch (e) {
    console.error('Failed to save bookmarks to localStorage', e);
  }
}

let globalState: BookmarkStoreState = readStoredState();
const listeners = new Set<(state: BookmarkStoreState) => void>();

function commitState(next: BookmarkStoreState) {
  globalState = next;
  writeStoredState(next);
  const snapshot: BookmarkStoreState = {
    records: [...next.records],
    folders: [...next.folders],
  };
  listeners.forEach((listener) => listener(snapshot));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(BOOKMARKS_EVENT, { detail: snapshot.records.map((r) => r.id) })
    );
  }
}

export function useBookmarks() {
  const [state, setState] = useState<BookmarkStoreState>(() => globalState);

  useEffect(() => {
    setState({
      records: [...globalState.records],
      folders: [...globalState.folders],
    });

    const handleUpdate = (updated: BookmarkStoreState) => {
      setState(updated);
    };
    listeners.add(handleUpdate);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === V2_STORAGE_KEY || e.key === LEGACY_STORAGE_KEY) {
        const fresh = readStoredState();
        globalState = fresh;
        const snapshot: BookmarkStoreState = {
          records: [...fresh.records],
          folders: [...fresh.folders],
        };
        listeners.forEach((listener) => listener(snapshot));
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      listeners.delete(handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleBookmark = useCallback(
    (id: string): { added: boolean; removedRecord?: BookmarkRecord } => {
      const current = readStoredState();
      const existing = current.records.find((r) => r.id === id);
      if (existing) {
        commitState({
          ...current,
          records: current.records.filter((r) => r.id !== id),
        });
        return { added: false, removedRecord: existing };
      }

      const newRecord: BookmarkRecord = {
        id,
        savedAt: new Date().toISOString(),
        folderIds: [],
      };
      commitState({
        ...current,
        records: [newRecord, ...current.records],
      });
      return { added: true };
    },
    []
  );

  const restoreBookmark = useCallback((record: BookmarkRecord) => {
    const current = readStoredState();
    if (current.records.some((r) => r.id === record.id)) return;
    const validFolders = new Set(current.folders.map((f) => f.id));
    const cleanRecord: BookmarkRecord = {
      id: record.id,
      savedAt: record.savedAt || new Date().toISOString(),
      folderIds: (record.folderIds || []).filter((fid) => validFolders.has(fid)),
    };
    commitState({
      ...current,
      records: [cleanRecord, ...current.records],
    });
  }, []);

  const isBookmarked = useCallback(
    (id: string) => state.records.some((r) => r.id === id),
    [state.records]
  );

  const createFolder = useCallback((rawName: string): StudyFolder | null => {
    const name = rawName.trim().slice(0, 60);
    if (!name) return null;
    const current = readStoredState();
    const existing = current.folders.find(
      (f) => f.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) return existing;

    const folder: StudyFolder = {
      id: `folder_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      createdAt: new Date().toISOString(),
    };
    commitState({
      ...current,
      folders: [...current.folders, folder],
    });
    return folder;
  }, []);

  const renameFolder = useCallback((folderId: string, rawName: string) => {
    const name = rawName.trim().slice(0, 60);
    if (!name) return;
    const current = readStoredState();
    commitState({
      ...current,
      folders: current.folders.map((f) => (f.id === folderId ? { ...f, name } : f)),
    });
  }, []);

  const deleteFolder = useCallback((folderId: string) => {
    const current = readStoredState();
    commitState({
      folders: current.folders.filter((f) => f.id !== folderId),
      records: current.records.map((r) => ({
        ...r,
        folderIds: r.folderIds.filter((fid) => fid !== folderId),
      })),
    });
  }, []);

  const toggleItemFolder = useCallback((itemId: string, folderId: string) => {
    const current = readStoredState();
    const folderExists = current.folders.some((f) => f.id === folderId);
    if (!folderExists) return;

    const existing = current.records.find((r) => r.id === itemId);
    if (!existing) {
      commitState({
        ...current,
        records: [
          {
            id: itemId,
            savedAt: new Date().toISOString(),
            folderIds: [folderId],
          },
          ...current.records,
        ],
      });
      return;
    }

    const hasFolder = existing.folderIds.includes(folderId);
    const nextFolderIds = hasFolder
      ? existing.folderIds.filter((fid) => fid !== folderId)
      : [...existing.folderIds, folderId];

    commitState({
      ...current,
      records: current.records.map((r) =>
        r.id === itemId ? { ...r, folderIds: nextFolderIds } : r
      ),
    });
  }, []);

  const getItemFolders = useCallback(
    (itemId: string): string[] => {
      return state.records.find((r) => r.id === itemId)?.folderIds || [];
    },
    [state.records]
  );

  const importBookmarkState = useCallback(
    (incomingRecords: BookmarkRecord[], incomingFolders: StudyFolder[], mode: 'merge' | 'replace') => {
      if (mode === 'replace') {
        commitState(normalizeStore({ records: incomingRecords, folders: incomingFolders }));
        return;
      }

      const current = readStoredState();
      const mergedFolders = [...current.folders];
      const folderIdRemap = new Map<string, string>();

      for (const incFolder of incomingFolders) {
        const byName = mergedFolders.find(
          (f) => f.name.toLowerCase() === incFolder.name.trim().toLowerCase()
        );
        if (byName) {
          folderIdRemap.set(incFolder.id, byName.id);
        } else if (!mergedFolders.some((f) => f.id === incFolder.id)) {
          mergedFolders.push(incFolder);
          folderIdRemap.set(incFolder.id, incFolder.id);
        } else {
          folderIdRemap.set(incFolder.id, incFolder.id);
        }
      }

      const recordMap = new Map<string, BookmarkRecord>();
      for (const rec of current.records) {
        recordMap.set(rec.id, { ...rec, folderIds: [...rec.folderIds] });
      }
      for (const incRec of incomingRecords) {
        const remappedFolders = (incRec.folderIds || [])
          .map((fid) => folderIdRemap.get(fid) || fid)
          .filter((fid) => mergedFolders.some((f) => f.id === fid));

        const existing = recordMap.get(incRec.id);
        if (existing) {
          existing.folderIds = Array.from(new Set([...existing.folderIds, ...remappedFolders]));
        } else {
          recordMap.set(incRec.id, {
            id: incRec.id,
            savedAt: incRec.savedAt || new Date().toISOString(),
            folderIds: remappedFolders,
          });
        }
      }

      commitState(
        normalizeStore({
          records: Array.from(recordMap.values()),
          folders: mergedFolders,
        })
      );
    },
    []
  );

  const bookmarks = state.records.map((r) => r.id);

  return {
    bookmarks,
    bookmarkRecords: state.records,
    folders: state.folders,
    toggleBookmark,
    restoreBookmark,
    isBookmarked,
    createFolder,
    renameFolder,
    deleteFolder,
    toggleItemFolder,
    getItemFolders,
    importBookmarkState,
  };
}
