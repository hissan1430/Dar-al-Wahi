import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

/**
 * Synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const CREATOR_LIMITS = {
  idMax: 128,
  speakerMax: 160,
  speakerTitleMax: 200,
  categoryMax: 80,
  arabicMax: 4000,
  englishMax: 6000,
  sourceMax: 400,
  noteMax: 600,
  tiktokHookMax: 400,
  postedAtMax: 64,
} as const;

export const CREATOR_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export type PostingStatus = 'unposted' | 'queued' | 'posted';

export interface CreatorStatusRecord {
  itemKey: string;
  status: PostingStatus;
  tiktokHook: string;
  postedAt: string;
  updatedAtMs: number;
}

export interface CreatorDraftRecord {
  id: string;
  speaker: string;
  speakerTitle: string;
  category: string;
  arabicText: string;
  englishText: string;
  source: string;
  note: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CreatorDraftInput {
  speaker: string;
  speakerTitle?: string;
  category?: string;
  arabicText?: string;
  englishText: string;
  source: string;
  note?: string;
}

const STATUSES_COLLECTION = 'creator_statuses';
const DRAFTS_COLLECTION = 'creator_drafts';

function clampString(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function normalizeCanonicalItemKey(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, CREATOR_LIMITS.idMax);
  if (!cleaned || !CREATOR_ID_PATTERN.test(cleaned)) {
    throw new Error(`Invalid item key: ${raw}`);
  }
  return cleaned;
}

export function validateDraftInput(input: CreatorDraftInput): {
  valid: boolean;
  error?: string;
  sanitized: Required<CreatorDraftInput>;
} {
  const speaker = clampString(input.speaker, CREATOR_LIMITS.speakerMax);
  const speakerTitle = clampString(input.speakerTitle, CREATOR_LIMITS.speakerTitleMax);
  const category = clampString(input.category, CREATOR_LIMITS.categoryMax);
  const arabicText = clampString(input.arabicText, CREATOR_LIMITS.arabicMax);
  const englishText = clampString(input.englishText, CREATOR_LIMITS.englishMax);
  const source = clampString(input.source, CREATOR_LIMITS.sourceMax);
  const note = clampString(input.note, CREATOR_LIMITS.noteMax);

  if (!speaker) {
    return { valid: false, error: 'Speaker or scholar attribution is required.', sanitized: { speaker, speakerTitle, category, arabicText, englishText, source, note } };
  }
  if (!englishText) {
    return { valid: false, error: 'English translation text is required.', sanitized: { speaker, speakerTitle, category, arabicText, englishText, source, note } };
  }
  if (!source) {
    return { valid: false, error: 'Book and Shamela source citation is required.', sanitized: { speaker, speakerTitle, category, arabicText, englishText, source, note } };
  }

  return {
    valid: true,
    sanitized: { speaker, speakerTitle, category, arabicText, englishText, source, note },
  };
}

export function subscribeCreatorStatuses(
  ownerUid: string,
  onData: (records: Record<string, CreatorStatusRecord>) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, STATUSES_COLLECTION),
    where('ownerId', '==', ownerUid),
    limit(250)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, CreatorStatusRecord> = {};
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const status: PostingStatus =
          d.status === 'posted' || d.status === 'queued' || d.status === 'unposted'
            ? d.status
            : 'unposted';
        map[docSnap.id] = {
          itemKey: docSnap.id,
          status,
          tiktokHook: typeof d.tiktokHook === 'string' ? d.tiktokHook : '',
          postedAt: typeof d.postedAt === 'string' ? d.postedAt : '',
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(map);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, STATUSES_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeCreatorDrafts(
  ownerUid: string,
  onData: (drafts: CreatorDraftRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, DRAFTS_COLLECTION),
    where('ownerId', '==', ownerUid),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CreatorDraftRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          speaker: typeof d.speaker === 'string' ? d.speaker : '',
          speakerTitle: typeof d.speakerTitle === 'string' ? d.speakerTitle : '',
          category: typeof d.category === 'string' ? d.category : '',
          arabicText: typeof d.arabicText === 'string' ? d.arabicText : '',
          englishText: typeof d.englishText === 'string' ? d.englishText : '',
          source: typeof d.source === 'string' ? d.source : '',
          note: typeof d.note === 'string' ? d.note : '',
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        });
      });
      list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, DRAFTS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCreatorStatus(
  ownerUid: string,
  rawItemKey: string,
  existsAlready: boolean,
  payload: {
    status: PostingStatus;
    postedAt?: string;
    tiktokHook?: string;
  }
): Promise<void> {
  const itemKey = normalizeCanonicalItemKey(rawItemKey);
  const path = `${STATUSES_COLLECTION}/${itemKey}`;
  const docRef = doc(db, STATUSES_COLLECTION, itemKey);

  const safePostedAt = clampString(
    payload.status === 'posted' ? payload.postedAt || new Date().toISOString() : '',
    CREATOR_LIMITS.postedAtMax
  );
  const hasHook = payload.tiktokHook !== undefined;
  const safeHook = hasHook ? clampString(payload.tiktokHook, CREATOR_LIMITS.tiktokHookMax) : undefined;

  try {
    if (!existsAlready) {
      await setDoc(docRef, {
        ownerId: ownerUid,
        itemKey,
        status: payload.status,
        postedAt: safePostedAt,
        tiktokHook: safeHook ?? '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (hasHook) {
      await updateDoc(docRef, {
        status: payload.status,
        postedAt: safePostedAt,
        tiktokHook: safeHook ?? '',
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        status: payload.status,
        postedAt: safePostedAt,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function saveCreatorHookOnly(
  ownerUid: string,
  rawItemKey: string,
  existsAlready: boolean,
  currentStatus: PostingStatus,
  currentPostedAt: string,
  tiktokHook: string
): Promise<void> {
  const itemKey = normalizeCanonicalItemKey(rawItemKey);
  const path = `${STATUSES_COLLECTION}/${itemKey}`;
  const docRef = doc(db, STATUSES_COLLECTION, itemKey);
  const safeHook = clampString(tiktokHook, CREATOR_LIMITS.tiktokHookMax);

  try {
    if (!existsAlready) {
      await setDoc(docRef, {
        ownerId: ownerUid,
        itemKey,
        status: currentStatus,
        postedAt: clampString(currentPostedAt, CREATOR_LIMITS.postedAtMax),
        tiktokHook: safeHook,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        tiktokHook: safeHook,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function createCreatorDraft(
  ownerUid: string,
  input: CreatorDraftInput
): Promise<string> {
  const check = validateDraftInput(input);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid custom athar fields.');
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const draftId = normalizeCanonicalItemKey(`draft-${Date.now()}-${rand}`);
  const path = `${DRAFTS_COLLECTION}/${draftId}`;

  try {
    await setDoc(doc(db, DRAFTS_COLLECTION, draftId), {
      ownerId: ownerUid,
      speaker: check.sanitized.speaker,
      speakerTitle: check.sanitized.speakerTitle,
      category: check.sanitized.category,
      arabicText: check.sanitized.arabicText,
      englishText: check.sanitized.englishText,
      source: check.sanitized.source,
      note: check.sanitized.note,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return draftId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCreatorDraft(
  draftId: string,
  input: CreatorDraftInput
): Promise<void> {
  const safeId = normalizeCanonicalItemKey(draftId);
  const check = validateDraftInput(input);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid custom athar fields.');
  }

  const path = `${DRAFTS_COLLECTION}/${safeId}`;
  try {
    await updateDoc(doc(db, DRAFTS_COLLECTION, safeId), {
      speaker: check.sanitized.speaker,
      speakerTitle: check.sanitized.speakerTitle,
      category: check.sanitized.category,
      arabicText: check.sanitized.arabicText,
      englishText: check.sanitized.englishText,
      source: check.sanitized.source,
      note: check.sanitized.note,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCreatorDraft(draftId: string): Promise<void> {
  const safeId = normalizeCanonicalItemKey(draftId);
  const path = `${DRAFTS_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, DRAFTS_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
