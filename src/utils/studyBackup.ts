import { BookmarkRecord, StudyFolder } from '../hooks/useBookmarks';
import { StudyNote, sanitizeNoteHtml } from '../hooks/useNotes';
import { PassageHighlight } from '../hooks/useHighlights';
import { PdfPageBookmark } from '../hooks/usePdfBookmarks';
import { FlashcardProgressMap } from '../hooks/useFlashcards';
import { NoteToExport } from './pdfExport';

export interface StudyBackupBundle {
  version: 1;
  source: 'dar-al-wahi';
  exportedAt: string;
  bookmarks: BookmarkRecord[];
  folders: StudyFolder[];
  notes: StudyNote[];
  highlights?: PassageHighlight[];
  pdfBookmarks?: PdfPageBookmark[];
  flashcardProgress?: FlashcardProgressMap;
}

export interface BackupParseResult {
  valid: true;
  bundle: StudyBackupBundle;
  summary: {
    bookmarksCount: number;
    foldersCount: number;
    notesCount: number;
    highlightsCount: number;
    pdfBookmarksCount: number;
    flashcardsCount: number;
    exportedAt: string;
  };
}

export interface BackupParseError {
  valid: false;
  error: string;
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportStudyBackupJson(
  bookmarks: BookmarkRecord[],
  folders: StudyFolder[],
  notes: StudyNote[],
  highlights: PassageHighlight[] = [],
  pdfBookmarks: PdfPageBookmark[] = [],
  flashcardProgress: FlashcardProgressMap = {}
) {
  const bundle: StudyBackupBundle = {
    version: 1,
    source: 'dar-al-wahi',
    exportedAt: new Date().toISOString(),
    bookmarks,
    folders,
    notes,
    highlights,
    pdfBookmarks,
    flashcardProgress,
  };

  const json = JSON.stringify(bundle, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerFileDownload(blob, `Dar_al_Wahi_Study_Backup_${dateStamp}.json`);
}

export function parseStudyBackupJson(rawText: string): BackupParseResult | BackupParseError {
  if (!rawText || !rawText.trim()) {
    return { valid: false, error: 'The selected file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'This file is not valid JSON. Please choose a Dār al-Waḥī backup file.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Unrecognized backup structure.' };
  }

  const obj = parsed as Partial<StudyBackupBundle>;
  const hasAnyKey =
    Array.isArray(obj.bookmarks) ||
    Array.isArray(obj.folders) ||
    Array.isArray(obj.notes) ||
    Array.isArray(obj.highlights) ||
    Array.isArray(obj.pdfBookmarks) ||
    Boolean(obj.flashcardProgress && typeof obj.flashcardProgress === 'object');

  if (!hasAnyKey) {
    return {
      valid: false,
      error: 'No bookmarks, folders, notes, highlights, or study records were found in this file.',
    };
  }

  const folders: StudyFolder[] = Array.isArray(obj.folders)
    ? obj.folders
        .filter((f): f is StudyFolder => Boolean(f && typeof f.id === 'string' && typeof f.name === 'string'))
        .map((f) => ({
          id: f.id,
          name: f.name.trim().slice(0, 60),
          createdAt: typeof f.createdAt === 'string' ? f.createdAt : new Date().toISOString(),
        }))
        .filter((f) => f.name.length > 0)
    : [];

  const bookmarks: BookmarkRecord[] = Array.isArray(obj.bookmarks)
    ? obj.bookmarks
        .map((entry): BookmarkRecord | null => {
          if (typeof entry === 'string') {
            return { id: entry, savedAt: new Date().toISOString(), folderIds: [] };
          }
          if (entry && typeof entry === 'object' && typeof entry.id === 'string') {
            return {
              id: entry.id,
              savedAt:
                typeof entry.savedAt === 'string' ? entry.savedAt : new Date().toISOString(),
              folderIds: Array.isArray(entry.folderIds)
                ? entry.folderIds.filter((fid): fid is string => typeof fid === 'string')
                : [],
            };
          }
          return null;
        })
        .filter((r): r is BookmarkRecord => r !== null)
    : [];

  const notes: StudyNote[] = Array.isArray(obj.notes)
    ? obj.notes
        .filter((n): n is StudyNote => Boolean(n && typeof n === 'object' && typeof n.content === 'string'))
        .map((n) => {
          const docId =
            typeof n.documentId === 'string' && n.documentId.trim().length > 0
              ? n.documentId.trim()
              : undefined;
          const id =
            typeof n.id === 'string' && n.id.trim().length > 0
              ? n.id.trim()
              : docId
                ? `doc:${docId}`
                : `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
          const lastUpdated =
            typeof n.lastUpdated === 'string' ? n.lastUpdated : new Date().toISOString();
          return {
            id,
            documentId: docId,
            title: typeof n.title === 'string' ? n.title : undefined,
            category: typeof n.category === 'string' ? n.category : undefined,
            content: sanitizeNoteHtml(n.content),
            createdAt: typeof n.createdAt === 'string' ? n.createdAt : lastUpdated,
            lastUpdated,
          };
        })
    : [];

  const highlights: PassageHighlight[] = Array.isArray(obj.highlights)
    ? obj.highlights
        .filter(
          (h): h is PassageHighlight =>
            Boolean(
              h &&
                typeof h === 'object' &&
                typeof h.documentId === 'string' &&
                typeof h.excerpt === 'string' &&
                h.excerpt.trim().length > 0
            )
        )
        .map((h) => {
          const createdAt =
            typeof h.createdAt === 'string' ? h.createdAt : new Date().toISOString();
          return {
            id:
              typeof h.id === 'string' && h.id.trim()
                ? h.id.trim()
                : `hl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            documentId: h.documentId.trim(),
            excerpt: h.excerpt.trim().slice(0, 1200),
            note: typeof h.note === 'string' ? h.note.slice(0, 4000) : '',
            color: h.color === 'sage' || h.color === 'slate' ? h.color : 'gold',
            sectionId: typeof h.sectionId === 'string' ? h.sectionId : undefined,
            chapterId: typeof h.chapterId === 'string' ? h.chapterId : undefined,
            subchapterId: typeof h.subchapterId === 'string' ? h.subchapterId : undefined,
            sectionLabel: typeof h.sectionLabel === 'string' ? h.sectionLabel : undefined,
            createdAt,
            updatedAt: typeof h.updatedAt === 'string' ? h.updatedAt : createdAt,
          };
        })
    : [];

  const pdfBookmarks: PdfPageBookmark[] = Array.isArray(obj.pdfBookmarks)
    ? obj.pdfBookmarks
        .filter(
          (b): b is PdfPageBookmark =>
            Boolean(
              b &&
                typeof b === 'object' &&
                typeof b.documentId === 'string' &&
                typeof b.page === 'number' &&
                Number.isFinite(b.page) &&
                b.page >= 1
            )
        )
        .map((b) => {
          const createdAt =
            typeof b.createdAt === 'string' ? b.createdAt : new Date().toISOString();
          return {
            id:
              typeof b.id === 'string' && b.id.trim()
                ? b.id.trim()
                : `pdfbm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            documentId: b.documentId.trim(),
            page: Math.floor(b.page),
            label: typeof b.label === 'string' ? b.label.trim().slice(0, 140) : '',
            createdAt,
            updatedAt: typeof b.updatedAt === 'string' ? b.updatedAt : createdAt,
          };
        })
    : [];

  const flashcardProgress: FlashcardProgressMap = {};
  if (obj.flashcardProgress && typeof obj.flashcardProgress === 'object') {
    for (const [cardId, rec] of Object.entries(obj.flashcardProgress)) {
      if (rec && (rec.status === 'mastered' || rec.status === 'review')) {
        flashcardProgress[cardId] = {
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

  const exportedAt =
    typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString();

  return {
    valid: true,
    bundle: {
      version: 1,
      source: 'dar-al-wahi',
      exportedAt,
      bookmarks,
      folders,
      notes,
      highlights,
      pdfBookmarks,
      flashcardProgress,
    },
    summary: {
      bookmarksCount: bookmarks.length,
      foldersCount: folders.length,
      notesCount: notes.length,
      highlightsCount: highlights.length,
      pdfBookmarksCount: pdfBookmarks.length,
      flashcardsCount: Object.keys(flashcardProgress).length,
      exportedAt,
    },
  };
}

export function htmlToMarkdown(html: string): string {
  if (!html) return '';
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]*>?/gm, '').trim();
  }

  const root = document.createElement('div');
  root.innerHTML = sanitizeNoteHtml(html);

  const serialize = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    const inner = Array.from(el.childNodes).map(serialize).join('');

    switch (tag) {
      case 'H2':
        return `\n## ${inner.trim()}\n\n`;
      case 'H3':
        return `\n### ${inner.trim()}\n\n`;
      case 'STRONG':
      case 'B':
        return inner.trim() ? `**${inner}**` : inner;
      case 'EM':
      case 'I':
        return inner.trim() ? `*${inner}*` : inner;
      case 'U':
        return inner;
      case 'BLOCKQUOTE': {
        const lines = inner
          .trim()
          .split('\n')
          .map((line) => `> ${line}`)
          .join('\n');
        return `\n${lines}\n\n`;
      }
      case 'UL': {
        const items = Array.from(el.children)
          .map((li) => `- ${serialize(li).trim()}`)
          .join('\n');
        return `\n${items}\n\n`;
      }
      case 'OL': {
        const items = Array.from(el.children)
          .map((li, idx) => `${idx + 1}. ${serialize(li).trim()}`)
          .join('\n');
        return `\n${items}\n\n`;
      }
      case 'LI':
        return inner;
      case 'BR':
        return '\n';
      case 'P':
      case 'DIV':
        return `${inner.trim()}\n\n`;
      default:
        return inner;
    }
  };

  return Array.from(root.childNodes)
    .map(serialize)
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function exportNotesToMarkdown(notes: NoteToExport[], filename?: string) {
  if (!notes || notes.length === 0) return;

  const dateStamp = new Date().toISOString().slice(0, 10);
  const defaultFilename =
    notes.length === 1
      ? `${notes[0].title.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 36)}_Note.md`
      : `Dar_al_Wahi_Study_Notes_${dateStamp}.md`;

  const header = [
    '# Dār al-Waḥī — Personal Study Notes',
    `Exported: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · ${notes.length} ${notes.length === 1 ? 'Note' : 'Notes'}`,
    '',
    '---',
    '',
  ].join('\n');

  const body = notes
    .map((note) => {
      const updated = new Date(note.lastUpdated).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const mdBody = htmlToMarkdown(note.content);
      const lines = [
        `## ${note.title}`,
        '',
        `*${note.category} · ${note.author ? `${note.author} · ` : ''}Updated ${updated}*`,
        '',
        mdBody,
        '',
        note.citation ? `> Reference: ${note.citation}` : '',
        '',
        '---',
        '',
      ];
      return lines.filter((l, idx, arr) => !(l === '' && arr[idx - 1] === '')).join('\n');
    })
    .join('\n');

  const blob = new Blob([`${header}${body}`], { type: 'text/markdown;charset=utf-8' });
  triggerFileDownload(blob, filename || defaultFilename);
}
