import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Edit3,
  Lock,
  LogOut,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {
  auth,
  CREATOR_OWNER_EMAIL,
  googleProvider,
  isVerifiedCreatorOwner,
} from '../firebase';
import { DAILY_ATHAR_LIST, DailyAthar } from '../data/dailyAthar';
import { ContentItem, MOCK_DATA } from '../data';
import { atharToCardDocument } from '../utils/atharCanvasGenerator';
import {
  canExportAsCard,
  contentItemToCardDocument,
} from '../utils/collectionCardGenerator';
import { PrintCardDocument } from '../utils/printCardEngine';
import {
  CREATOR_LIMITS,
  CreatorDraftInput,
  CreatorDraftRecord,
  CreatorStatusRecord,
  PostingStatus,
  createCreatorDraft,
  deleteCreatorDraft,
  saveCreatorHookOnly,
  saveCreatorStatus,
  subscribeCreatorDrafts,
  subscribeCreatorStatuses,
  updateCreatorDraft,
} from '../services/creatorStudioService';
import {
  ActiveStudioItemMeta,
  CreatorCardCanvasDesk,
} from '../components/CreatorCardCanvasDesk';
import { CreatorStudioErrorBoundary } from '../components/CreatorStudioErrorBoundary';

type SourceTab = 'athar' | 'drafts' | 'quotes';
type StatusFilter = 'all' | PostingStatus;
type MobilePane = 'library' | 'canvas';

interface UnifiedStudioRow {
  canonicalKey: string;
  sourceTab: SourceTab;
  indexLabel: string;
  speaker: string;
  speakerTitle?: string;
  category?: string;
  englishText: string;
  arabicText?: string;
  source: string;
  note?: string;
  filenamePrefix: string;
  cardDocument: PrintCardDocument;
  draftRecord?: CreatorDraftRecord;
}

const EMPTY_DRAFT_FORM: CreatorDraftInput = {
  speaker: '',
  speakerTitle: '',
  category: 'Āthār as-Salaf',
  arabicText: '',
  englishText: '',
  source: '',
  note: '',
};

function draftToCardDocument(draft: CreatorDraftInput): PrintCardDocument {
  return {
    kicker: draft.category?.trim() || 'Āthār as-Salaf',
    arabicText: draft.arabicText?.trim() || undefined,
    englishText: draft.englishText?.trim() || 'Start typing your English narration…',
    attribution: draft.speaker?.trim() || 'Scholar Attribution',
    attributionSubline: draft.speakerTitle?.trim() || undefined,
    source: draft.source?.trim() || 'Book & Shamela Reference',
    wrapEnglishInQuotes: true,
    brandHeader: 'Dār al-Waḥī',
    brandDomain: 'daralwahi.org',
  };
}

function atharRow(athar: DailyAthar, idx: number): UnifiedStudioRow {
  const num = String(idx + 1).padStart(2, '0');
  return {
    canonicalKey: athar.id,
    sourceTab: 'athar',
    indexLabel: `#${num}`,
    speaker: athar.speaker,
    speakerTitle: athar.speakerTitle,
    category: athar.category,
    englishText: athar.englishText,
    arabicText: athar.arabicText,
    source: athar.source,
    note: athar.note,
    filenamePrefix: athar.id,
    cardDocument: atharToCardDocument(athar),
  };
}

function quoteRow(item: ContentItem, idx: number): UnifiedStudioRow {
  const num = String(idx + 1).padStart(2, '0');
  const doc = contentItemToCardDocument(item);
  return {
    canonicalKey: `quote-${item.id}`,
    sourceTab: 'quotes',
    indexLabel: `Q${num}`,
    speaker: doc.attribution || item.title,
    speakerTitle: doc.attributionSubline,
    category: item.category,
    englishText: doc.englishText || item.summary || '',
    arabicText: doc.arabicText,
    source: doc.source || item.citation || item.source || 'Dār al-Waḥī Archive',
    filenamePrefix: `quote-${item.id}`,
    cardDocument: doc,
  };
}

function draftRow(draft: CreatorDraftRecord, idx: number): UnifiedStudioRow {
  const num = String(idx + 1).padStart(2, '0');
  return {
    canonicalKey: draft.id,
    sourceTab: 'drafts',
    indexLabel: `D${num}`,
    speaker: draft.speaker,
    speakerTitle: draft.speakerTitle || undefined,
    category: draft.category || 'Āthār as-Salaf',
    englishText: draft.englishText,
    arabicText: draft.arabicText || undefined,
    source: draft.source,
    note: draft.note || undefined,
    filenamePrefix: draft.id,
    cardDocument: draftToCardDocument(draft),
    draftRecord: draft,
  };
}

function CreatorStudioInner() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Synced Firestore data
  const [statuses, setStatuses] = useState<Record<string, CreatorStatusRecord>>({});
  const [drafts, setDrafts] = useState<CreatorDraftRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Studio UI state
  const [sourceTab, setSourceTab] = useState<SourceTab>('athar');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string>(DAILY_ATHAR_LIST[0]?.id || '');
  const [mobilePane, setMobilePane] = useState<MobilePane>('library');

  // Custom Athar Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [draftForm, setDraftForm] = useState<CreatorDraftInput>(EMPTY_DRAFT_FORM);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Status save & toast
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isOwner = isVerifiedCreatorOwner(user);
  const ownerUid = isOwner ? user?.uid ?? null : null;

  const notify = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Subscribe to Firestore strictly when verified owner is authenticated
  useEffect(() => {
    if (!authReady || !ownerUid) {
      setStatuses({});
      setDrafts([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    setSyncError(null);
    let statusesLoaded = false;
    let draftsLoaded = false;
    const finishIfReady = () => {
      if (statusesLoaded && draftsLoaded) setDataLoading(false);
    };

    const unsubStatuses = subscribeCreatorStatuses(
      ownerUid,
      (records) => {
        setStatuses(records);
        statusesLoaded = true;
        finishIfReady();
      },
      (err) => {
        setSyncError(err.message);
        statusesLoaded = true;
        finishIfReady();
      }
    );

    const unsubDrafts = subscribeCreatorDrafts(
      ownerUid,
      (list) => {
        setDrafts(list);
        draftsLoaded = true;
        finishIfReady();
      },
      (err) => {
        setSyncError(err.message);
        draftsLoaded = true;
        finishIfReady();
      }
    );

    return () => {
      unsubStatuses();
      unsubDrafts();
    };
  }, [authReady, ownerUid]);

  // Build static & synced catalogs
  const atharRows = useMemo(
    () => DAILY_ATHAR_LIST.map((a, idx) => atharRow(a, idx)),
    []
  );

  const quoteRows = useMemo(
    () => MOCK_DATA.filter((item) => canExportAsCard(item)).map((q, idx) => quoteRow(q, idx)),
    []
  );

  const draftRows = useMemo(
    () => drafts.map((d, idx) => draftRow(d, idx)),
    [drafts]
  );

  const allRowsMap = useMemo(() => {
    const map = new Map<string, UnifiedStudioRow>();
    for (const r of atharRows) map.set(r.canonicalKey, r);
    for (const r of draftRows) map.set(r.canonicalKey, r);
    for (const r of quoteRows) map.set(r.canonicalKey, r);
    return map;
  }, [atharRows, draftRows, quoteRows]);

  const activeSourceRows = useMemo(() => {
    if (sourceTab === 'athar') return atharRows;
    if (sourceTab === 'drafts') return draftRows;
    return quoteRows;
  }, [sourceTab, atharRows, draftRows, quoteRows]);

  const getRowStatus = (key: string): PostingStatus =>
    statuses[key]?.status || 'unposted';

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSourceRows.filter((row) => {
      if (statusFilter !== 'all' && getRowStatus(row.canonicalKey) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.speaker.toLowerCase().includes(q) ||
        row.englishText.toLowerCase().includes(q) ||
        (row.arabicText && row.arabicText.includes(searchQuery.trim())) ||
        row.source.toLowerCase().includes(q) ||
        (row.category && row.category.toLowerCase().includes(q)) ||
        row.indexLabel.toLowerCase().includes(q)
      );
    });
  }, [activeSourceRows, statusFilter, searchQuery, statuses]);

  // Progress counts for the 53 Āthār
  const atharStats = useMemo(() => {
    let posted = 0;
    let queued = 0;
    for (const row of atharRows) {
      const st = statuses[row.canonicalKey]?.status;
      if (st === 'posted') posted++;
      else if (st === 'queued') queued++;
    }
    return {
      total: atharRows.length,
      posted,
      queued,
      unposted: atharRows.length - posted - queued,
    };
  }, [atharRows, statuses]);

  const selectedRow =
    allRowsMap.get(selectedKey) || atharRows[0] || draftRows[0] || quoteRows[0];

  // Live preview switches seamlessly to the Custom Composer while composing
  const activeCanvasItem: ActiveStudioItemMeta = useMemo(() => {
    if (composerOpen) {
      return {
        canonicalKey: editingDraftId || 'unsaved-draft',
        label: editingDraftId ? 'Editing Custom Draft' : 'Live Custom Draft Preview',
        speaker: draftForm.speaker.trim() || 'Scholar Attribution',
        speakerTitle: draftForm.speakerTitle?.trim() || undefined,
        englishText: draftForm.englishText.trim(),
        arabicText: draftForm.arabicText?.trim() || undefined,
        source: draftForm.source.trim(),
        note: draftForm.note?.trim() || undefined,
        filenamePrefix: editingDraftId || 'custom-athar',
        isUnsavedComposer: !editingDraftId,
      };
    }

    return {
      canonicalKey: selectedRow.canonicalKey,
      label: `${selectedRow.indexLabel} · ${
        selectedRow.sourceTab === 'athar'
          ? 'Verified Āthār Library'
          : selectedRow.sourceTab === 'drafts'
            ? 'Custom Draft'
            : 'Archive Quote'
      }`,
      speaker: selectedRow.speaker,
      speakerTitle: selectedRow.speakerTitle,
      englishText: selectedRow.englishText,
      arabicText: selectedRow.arabicText,
      source: selectedRow.source,
      note: selectedRow.note,
      filenamePrefix: selectedRow.filenamePrefix,
    };
  }, [composerOpen, editingDraftId, draftForm, selectedRow]);

  const activeCanvasDoc: PrintCardDocument = useMemo(() => {
    if (composerOpen) return draftToCardDocument(draftForm);
    return selectedRow.cardDocument;
  }, [composerOpen, draftForm, selectedRow]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handlePickRandomUnposted = () => {
    const pool = atharRows.filter((r) => getRowStatus(r.canonicalKey) === 'unposted');
    const candidates = pool.length > 0 ? pool : atharRows;
    const otherChoices = candidates.filter((r) => r.canonicalKey !== selectedKey);
    const list = otherChoices.length > 0 ? otherChoices : candidates;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (!pick) return;
    setComposerOpen(false);
    setEditingDraftId(null);
    setSourceTab('athar');
    setSelectedKey(pick.canonicalKey);
    setMobilePane('canvas');
    notify(`Loaded ${pick.indexLabel} · ${pick.speaker}`);
  };

  const handleOpenNewComposer = () => {
    setEditingDraftId(null);
    setDraftForm(EMPTY_DRAFT_FORM);
    setComposerError(null);
    setComposerOpen(true);
    setSourceTab('drafts');
    setMobilePane('library');
  };

  const handleOpenEditDraft = (draft: CreatorDraftRecord) => {
    setEditingDraftId(draft.id);
    setDraftForm({
      speaker: draft.speaker,
      speakerTitle: draft.speakerTitle,
      category: draft.category || 'Āthār as-Salaf',
      arabicText: draft.arabicText,
      englishText: draft.englishText,
      source: draft.source,
      note: draft.note,
    });
    setComposerError(null);
    setComposerOpen(true);
    setSelectedKey(draft.id);
    setMobilePane('library');
  };

  const handleSaveDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!ownerUid) return;
    setComposerError(null);
    setIsSavingDraft(true);
    try {
      if (editingDraftId) {
        await updateCreatorDraft(editingDraftId, draftForm);
        setSelectedKey(editingDraftId);
        notify('Custom athar draft updated');
      } else {
        const newId = await createCreatorDraft(ownerUid, draftForm);
        setSelectedKey(newId);
        notify('Custom athar saved to your private drafts');
      }
      setComposerOpen(false);
      setEditingDraftId(null);
      setSourceTab('drafts');
      setMobilePane('canvas');
    } catch (err) {
      setComposerError(err instanceof Error ? err.message : 'Unable to save draft.');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    try {
      await deleteCreatorDraft(draftId);
      setConfirmDeleteId(null);
      if (selectedKey === draftId) {
        setSelectedKey(atharRows[0]?.canonicalKey || '');
      }
      if (editingDraftId === draftId) {
        setComposerOpen(false);
        setEditingDraftId(null);
      }
      notify('Custom draft deleted');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Could not delete draft.');
    }
  };

  const handleChangeStatus = async (nextStatus: PostingStatus) => {
    if (!ownerUid || activeCanvasItem.isUnsavedComposer) return;
    const key = activeCanvasItem.canonicalKey;
    const existingRecord = statuses[key];
    setIsSavingStatus(true);
    try {
      await saveCreatorStatus(ownerUid, key, Boolean(existingRecord), {
        status: nextStatus,
        postedAt: nextStatus === 'posted' ? new Date().toISOString() : '',
      });
      notify(
        nextStatus === 'posted'
          ? 'Marked as Posted on TikTok'
          : nextStatus === 'queued'
            ? 'Added to TikTok Queue'
            : 'Reset to Unposted'
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleSaveHook = async (hook: string) => {
    if (!ownerUid || activeCanvasItem.isUnsavedComposer) return;
    const key = activeCanvasItem.canonicalKey;
    const existingRecord = statuses[key];
    try {
      await saveCreatorHookOnly(
        ownerUid,
        key,
        Boolean(existingRecord),
        existingRecord?.status || 'unposted',
        existingRecord?.postedAt || '',
        hook
      );
      notify('TikTok caption hook saved');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to save hook.');
    }
  };

  // --- GATE 1: Initializing Auth ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white border border-[#E5E0D7] p-8 space-y-4">
          <div className="h-3 w-28 bg-[#EAE5DD] animate-pulse" />
          <div className="h-7 w-48 bg-[#EAE5DD] animate-pulse" />
          <div className="h-10 w-full bg-[#F3EFE8] animate-pulse" />
        </div>
      </div>
    );
  }

  // --- GATE 2: Signed Out ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#222222] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white border border-[#E5E0D7] p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#8E7B55]">
              <Lock className="w-3.5 h-3.5" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">
                Dār al-Waḥī · Private Studio
              </span>
            </div>
            <h1 className="font-heading text-3xl font-normal text-[#1A1816] tracking-tight">
              Creator Print Desk
            </h1>
            <p className="text-sm text-[#5C554C] leading-relaxed">
              This unlisted workspace is reserved strictly for the editor of Dār al-Waḥī to
              produce TikTok āthār cards and manage the posting queue.
            </p>
          </div>

          {authError && (
            <div className="px-3.5 py-2.5 bg-[#FAF8F4] border border-[#9A3412]/35 font-sans text-xs text-[#7F262D]">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSignIn()}
            disabled={authLoading}
            className="w-full py-3 px-4 bg-[#1A1816] hover:bg-[#2F2C28] text-white font-sans text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer disabled:opacity-50"
          >
            {authLoading ? 'Opening Google Sign-In…' : 'Sign in with Google'}
          </button>

          <div className="pt-4 border-t border-[#ECE7DE] flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#6B645A] hover:text-[#1A1816] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Dār al-Waḥī</span>
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9A9287]">
              Owner Only
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- GATE 3: Signed In With Non-Owner Email ---
  if (!isOwner) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#222222] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white border border-[#E5E0D7] p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#7F262D]">
              <Lock className="w-3.5 h-3.5" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">
                Access Restricted
              </span>
            </div>
            <h1 className="font-heading text-2xl font-normal text-[#1A1816]">
              Editor account required
            </h1>
            <p className="text-sm text-[#5C554C] leading-relaxed">
              Signed in as <span className="font-mono text-xs text-[#1A1816]">{user.email}</span>.
              This workspace is locked exclusively to the verified archive owner.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1816] hover:bg-[#2F2C28] text-white font-sans text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account</span>
            </button>
            <Link
              to="/"
              className="px-4 py-2.5 border border-[#DCD6CA] font-sans text-xs font-semibold uppercase tracking-[0.1em] text-[#4A453E] hover:border-[#1A1816] hover:text-[#1A1816] transition-colors"
            >
              Return to Archive
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHORIZED OWNER WORKSPACE ---
  const activeRecord = statuses[activeCanvasItem.canonicalKey];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#FAF8F4] text-[#222222] lg:overflow-hidden">
      {/* Top Operational Utility Bar */}
      <header className="bg-white border-b border-[#E5E0D7] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="font-heading text-base font-medium text-[#1A1816] hover:text-[#8E7B55] transition-colors whitespace-nowrap"
          >
            Dār al-Waḥī
          </Link>
          <span className="text-[#CFC8BC]">/</span>
          <span className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#8E7B55] whitespace-nowrap">
            TikTok Studio
          </span>
          <span className="hidden md:inline-block h-3.5 w-px bg-[#E5E0D7]" />
          <div className="hidden md:flex items-center gap-3 font-mono text-[11px] tabular-nums text-[#5C554C]">
            <span>
              <strong className="text-[#14532D] font-semibold">{atharStats.posted}</strong>/
              {atharStats.total} Posted
            </span>
            <span className="text-[#CFC8BC]">·</span>
            <span>
              <strong className="text-[#8E7B55] font-semibold">{atharStats.queued}</strong> Queued
            </span>
            <span className="text-[#CFC8BC]">·</span>
            <span>
              <strong className="text-[#1A1816] font-semibold">{drafts.length}</strong> Drafts
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePickRandomUnposted}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F4] hover:bg-[#EFEBE3] border border-[#DCD6CA] font-sans text-xs font-semibold text-[#1A1816] transition-colors cursor-pointer whitespace-nowrap"
            title="Pick a random unposted athar"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#8E7B55]" />
            <span className="hidden sm:inline">Random Unposted</span>
            <span className="sm:hidden">Random</span>
          </button>

          <button
            type="button"
            onClick={handleOpenNewComposer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1816] hover:bg-[#2F2C28] text-white font-sans text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#DDA94B]" />
            <span>Custom Athar</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            title={`Signed in as ${CREATOR_OWNER_EMAIL}`}
            className="p-1.5 text-[#6B645A] hover:text-[#1A1816] border border-transparent hover:border-[#DCD6CA] transition-colors cursor-pointer"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Two-Pane Switcher */}
      <div className="lg:hidden grid grid-cols-2 bg-white border-b border-[#E5E0D7] shrink-0">
        <button
          type="button"
          onClick={() => setMobilePane('library')}
          className={`py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
            mobilePane === 'library'
              ? 'border-[#1A1816] text-[#1A1816]'
              : 'border-transparent text-[#6B645A]'
          }`}
        >
          {composerOpen ? 'Custom Composer' : 'Library & Queue'}
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('canvas')}
          className={`py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
            mobilePane === 'canvas'
              ? 'border-[#1A1816] text-[#1A1816]'
              : 'border-transparent text-[#6B645A]'
          }`}
        >
          Card &amp; Export
        </button>
      </div>

      {/* Sync Error Notice */}
      {syncError && (
        <div className="bg-[#FFF8F6] border-b border-[#9A3412]/30 px-5 py-2 flex items-center justify-between gap-3 font-sans text-xs text-[#7F262D] shrink-0">
          <span className="truncate">Sync error: {syncError}</span>
          <button
            type="button"
            onClick={() => setSyncError(null)}
            className="p-0.5 hover:opacity-70 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* LEFT RAIL: Catalog Browser OR Inline Custom Athar Composer */}
        <aside
          className={`w-full lg:w-[390px] xl:w-[410px] shrink-0 bg-white border-r border-[#E5E0D7] flex-col min-h-0 ${
            mobilePane === 'library' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {composerOpen ? (
            /* --- INLINE CUSTOM ATHAR COMPOSER --- */
            <form onSubmit={(e) => void handleSaveDraft(e)} className="flex flex-col h-full min-h-0">
              <div className="px-4 py-3 border-b border-[#E5E0D7] flex items-center justify-between bg-[#FAF8F4] shrink-0">
                <div>
                  <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55]">
                    {editingDraftId ? 'Edit Saved Draft' : 'New Custom Narration'}
                  </span>
                  <h2 className="font-heading text-base font-medium text-[#1A1816]">
                    Custom Athar Composer
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setComposerOpen(false);
                    setEditingDraftId(null);
                    setComposerError(null);
                  }}
                  className="p-1.5 text-[#6B645A] hover:text-[#1A1816] cursor-pointer"
                  aria-label="Close composer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                {composerError && (
                  <div className="px-3 py-2 bg-[#FFF8F6] border border-[#9A3412]/35 font-sans text-xs text-[#7F262D]">
                    {composerError}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      Speaker / Scholar *
                    </label>
                    <span className="font-mono text-[10px] text-[#9A9287] tabular-nums">
                      {draftForm.speaker.length}/{CREATOR_LIMITS.speakerMax}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={CREATOR_LIMITS.speakerMax}
                    value={draftForm.speaker}
                    onChange={(e) => setDraftForm((f) => ({ ...f, speaker: e.target.value }))}
                    placeholder="e.g. Imām al-Awzāʿī"
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-body text-sm text-[#1A1816]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="block font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      Title / Death Year
                    </label>
                    <input
                      type="text"
                      maxLength={CREATOR_LIMITS.speakerTitleMax}
                      value={draftForm.speakerTitle || ''}
                      onChange={(e) =>
                        setDraftForm((f) => ({ ...f, speakerTitle: e.target.value }))
                      }
                      placeholder="e.g. Imām of Shām (d. 157H)"
                      className="w-full px-2.5 py-1.5 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-sans text-xs text-[#1A1816]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      Topic Kicker
                    </label>
                    <input
                      type="text"
                      maxLength={CREATOR_LIMITS.categoryMax}
                      value={draftForm.category || ''}
                      onChange={(e) => setDraftForm((f) => ({ ...f, category: e.target.value }))}
                      placeholder="Āthār as-Salaf"
                      className="w-full px-2.5 py-1.5 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-sans text-xs text-[#1A1816]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      Arabic Matn (Optional)
                    </label>
                    <span className="font-mono text-[10px] text-[#9A9287] tabular-nums">
                      {(draftForm.arabicText || '').length}/{CREATOR_LIMITS.arabicMax}
                    </span>
                  </div>
                  <textarea
                    dir="rtl"
                    rows={3}
                    maxLength={CREATOR_LIMITS.arabicMax}
                    value={draftForm.arabicText || ''}
                    onChange={(e) => setDraftForm((f) => ({ ...f, arabicText: e.target.value }))}
                    placeholder="اكتب الأثر بالعربية هنا…"
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-arabic text-lg leading-[2.05] text-right text-[#1A1816]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      English Translation *
                    </label>
                    <span className="font-mono text-[10px] text-[#9A9287] tabular-nums">
                      {draftForm.englishText.length}/{CREATOR_LIMITS.englishMax}
                    </span>
                  </div>
                  <textarea
                    required
                    rows={5}
                    maxLength={CREATOR_LIMITS.englishMax}
                    value={draftForm.englishText}
                    onChange={(e) => setDraftForm((f) => ({ ...f, englishText: e.target.value }))}
                    placeholder="Paste or type the translated athar…"
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-body text-sm leading-relaxed text-[#1A1816]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                      Book &amp; Exact Shamela Citation *
                    </label>
                    <span className="font-mono text-[10px] text-[#9A9287] tabular-nums">
                      {draftForm.source.length}/{CREATOR_LIMITS.sourceMax}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={CREATOR_LIMITS.sourceMax}
                    value={draftForm.source}
                    onChange={(e) => setDraftForm((f) => ({ ...f, source: e.target.value }))}
                    placeholder="e.g. Sharḥ Uṣūl Iʿtiqād by al-Lālakāʾī (vol. 1, p. 154, no. 262)"
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-sans text-xs text-[#1A1816]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C554C]">
                    Optional Scholarly Note (Included in Caption)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={CREATOR_LIMITS.noteMax}
                    value={draftForm.note || ''}
                    onChange={(e) => setDraftForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="Short clarifying note if needed…"
                    className="w-full px-3 py-1.5 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-sans text-xs text-[#1A1816]"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-[#E5E0D7] bg-[#FAF8F4] flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobilePane('canvas')}
                  className="lg:hidden px-3 py-2 border border-[#DCD6CA] bg-white font-sans text-xs font-semibold text-[#1A1816] cursor-pointer"
                >
                  Preview Card
                </button>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setComposerOpen(false);
                      setEditingDraftId(null);
                    }}
                    className="px-3 py-2 border border-[#DCD6CA] bg-white font-sans text-xs font-semibold text-[#5C554C] hover:text-[#1A1816] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingDraft}
                    className="px-4 py-2 bg-[#1A1816] hover:bg-[#2F2C28] text-white font-sans text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer disabled:opacity-50"
                  >
                    {isSavingDraft
                      ? 'Saving…'
                      : editingDraftId
                        ? 'Save Changes'
                        : 'Save Draft'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* --- LIBRARY & QUEUE BROWSER --- */
            <>
              {/* Source Switcher */}
              <div className="grid grid-cols-3 border-b border-[#E5E0D7] shrink-0">
                {(
                  [
                    { id: 'athar', label: `Āthār (${atharRows.length})` },
                    { id: 'drafts', label: `Drafts (${draftRows.length})` },
                    { id: 'quotes', label: `Quotes (${quoteRows.length})` },
                  ] as { id: SourceTab; label: string }[]
                ).map((tab) => {
                  const active = sourceTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSourceTab(tab.id)}
                      className={`py-2.5 px-2 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] border-b-2 transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-[#1A1816] text-[#1A1816] bg-[#FAF8F4]'
                          : 'border-transparent text-[#6B645A] hover:text-[#1A1816]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search & Status Filters */}
              <div className="p-3 border-b border-[#E5E0D7] space-y-2.5 bg-[#FAF8F4] shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#8A8277] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by speaker, text, or Shamela ref…"
                    className="w-full pl-8 pr-7 py-1.5 bg-white border border-[#E4DFD6] focus:border-[#1A1816] font-sans text-xs text-[#1A1816] placeholder:text-[#9A9287]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8A8277] hover:text-[#1A1816] cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-4 border border-[#E4DFD6] bg-white">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'unposted', label: 'Unposted' },
                      { id: 'queued', label: 'Queued' },
                      { id: 'posted', label: 'Posted' },
                    ] as { id: StatusFilter; label: string }[]
                  ).map((f) => {
                    const active = statusFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] border-r last:border-r-0 border-[#ECE7DE] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A1816] text-white'
                            : 'text-[#6B645A] hover:bg-[#FAF8F4] hover:text-[#1A1816]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable High-Density Archival List */}
              <div className="flex-1 overflow-y-auto divide-y divide-[#ECE7DE]">
                {dataLoading && sourceTab === 'drafts' ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="space-y-1.5 py-1">
                        <div className="h-3.5 w-32 bg-[#EAE5DD] animate-pulse" />
                        <div className="h-3 w-full bg-[#F3EFE8] animate-pulse" />
                      </div>
                    ))}
                  </div>
                ) : filteredRows.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <p className="font-heading text-base text-[#1A1816]">
                      {sourceTab === 'drafts' && drafts.length === 0
                        ? 'No custom drafts yet'
                        : 'No matching narrations'}
                    </p>
                    <p className="font-sans text-xs text-[#6B645A] leading-relaxed">
                      {sourceTab === 'drafts' && drafts.length === 0
                        ? 'Compose any narration with its Arabic matn and exact Shamela citation to save it here across your devices.'
                        : 'Try clearing your search or switching the posting status filter.'}
                    </p>
                    {sourceTab === 'drafts' && drafts.length === 0 ? (
                      <button
                        type="button"
                        onClick={handleOpenNewComposer}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1A1816] text-white font-sans text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#DDA94B]" />
                        <span>Create First Custom Athar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                        }}
                        className="px-3 py-1.5 border border-[#DCD6CA] font-sans text-xs font-semibold text-[#1A1816] hover:border-[#1A1816] cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : (
                  filteredRows.map((row) => {
                    const active = !composerOpen && selectedKey === row.canonicalKey;
                    const st = getRowStatus(row.canonicalKey);
                    const isDeletingThis = confirmDeleteId === row.canonicalKey;

                    return (
                      <div
                        key={row.canonicalKey}
                        className={`group transition-colors ${
                          active
                            ? 'bg-[#F5F1E9] border-l-2 border-l-[#8E7B55]'
                            : 'bg-white hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedKey(row.canonicalKey);
                            setMobilePane('canvas');
                          }}
                          className="w-full text-left px-4 py-3 cursor-pointer block"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] tabular-nums text-[#8E7B55] shrink-0">
                                {row.indexLabel}
                              </span>
                              <span className="font-heading text-sm font-medium text-[#1A1816] truncate">
                                {row.speaker}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] shrink-0 text-[#6B645A]">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  st === 'posted'
                                    ? 'bg-[#14532D]'
                                    : st === 'queued'
                                      ? 'bg-[#8E7B55]'
                                      : 'bg-[#CFC8BC]'
                                }`}
                              />
                              <span
                                className={
                                  st === 'posted'
                                    ? 'text-[#14532D]'
                                    : st === 'queued'
                                      ? 'text-[#8E7B55]'
                                      : 'text-[#8A8277]'
                                }
                              >
                                {st}
                              </span>
                            </span>
                          </div>

                          <p className="font-body text-xs text-[#4A453E] line-clamp-2 leading-snug">
                            {row.englishText}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-[#7A7267] truncate">
                            {row.source}
                          </p>
                        </button>

                        {/* Draft Edit / Delete Actions */}
                        {row.draftRecord && (
                          <div className="px-4 pb-2.5 flex items-center justify-end gap-2">
                            {isDeletingThis ? (
                              <div className="flex items-center gap-1.5 font-sans text-[11px]">
                                <span className="text-[#7F262D]">Delete draft?</span>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteDraft(row.canonicalKey)}
                                  className="px-2 py-0.5 bg-[#7F262D] text-white font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-0.5 border border-[#DCD6CA] bg-white text-[#4A453E] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditDraft(row.draftRecord!)}
                                  className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#6B645A] hover:text-[#1A1816] cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(row.canonicalKey)}
                                  className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#6B645A] hover:text-[#7F262D] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </aside>

        {/* RIGHT DESK: Embedded Live WYSIWYG TikTok Card Engine */}
        <section
          className={`flex-1 min-w-0 min-h-0 ${
            mobilePane === 'canvas' ? 'block' : 'hidden lg:block'
          }`}
        >
          <CreatorCardCanvasDesk
            item={activeCanvasItem}
            document={activeCanvasDoc}
            status={activeRecord?.status || 'unposted'}
            postedAt={activeRecord?.postedAt || ''}
            savedHook={activeRecord?.tiktokHook || ''}
            isSavingStatus={isSavingStatus}
            onChangeStatus={handleChangeStatus}
            onSaveHook={handleSaveHook}
            onNotify={notify}
          />
        </section>
      </div>

      {/* Quiet Archival Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 px-4 py-2.5 bg-[#1A1816] text-white border border-[#8E7B55]/60 font-sans text-xs font-medium tracking-[0.02em]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function CreatorStudio() {
  return (
    <CreatorStudioErrorBoundary>
      <CreatorStudioInner />
    </CreatorStudioErrorBoundary>
  );
}
