import { ContentItem } from '../data';
import {
  CardFormatId,
  CardLanguageMode,
  CardPaletteId,
  CardTemplateId,
  PrintCardDocument,
  PrintCardOptions,
  RenderLayoutMeta,
  recommendDefaultFormat,
  renderPrintCard,
} from './printCardEngine';

export interface CollectionCardOptions {
  palette?: CardPaletteId;
  format?: CardFormatId;
  template?: CardTemplateId;
  languageMode?: CardLanguageMode;
  includeImage?: boolean;
}

function getTranslatorDisplay(item: ContentItem): string | undefined {
  if (!item.translator || item.translator === 'None') return undefined;
  if (item.translatorName) return `Tr. ${item.translatorName}`;
  if (item.translator === 'Abu_Mundhir') return 'Tr. Abū Mundhir ar-Ruwāndī';
  if (item.translator === 'Abu_Talhah') return 'Tr. Abū Ṭalḥah al-ʾAfġhānī';
  return undefined;
}

export function contentItemToCardDocument(item: ContentItem): PrintCardDocument {
  const isPoem = item.type === 'poem';
  const rawEnglish = (item.englishText || item.summary || '').trim();
  const rawArabic = (item.arabicText || '').trim();

  const title =
    item.title && item.title.trim() !== rawEnglish.trim() ? item.title.trim() : undefined;

  // Never fall back to synthetic placeholders like "Classical Narration"
  // or stitch "(Recorded by ...)" into the spoken intro line.
  // For hadith entries where only the book compiler (author) is listed,
  // leave attribution empty so we never print "Imām al-Bukhārī said:" over a hadith.
  const isHadithEntry =
    item.type === 'hadith' ||
    /\bhadith\b/i.test(item.category || '');
  const primaryAttribution = item.speaker?.trim()
    ? item.speaker.trim()
    : !isHadithEntry && item.author?.trim()
      ? item.author.trim()
      : '';

  return {
    kicker: item.category || 'Dār al-Waḥī',
    title,
    arabicText: rawArabic || undefined,
    englishText: rawEnglish || undefined,
    attribution: primaryAttribution,
    translatorLine: getTranslatorDisplay(item),
    source: item.citation || item.source,
    manuscriptImageUrl: item.imageUrl,
    isPoetry: isPoem,
    wrapEnglishInQuotes: false,
    brandHeader: 'Dār al-Waḥī',
    brandDomain: 'daralwahi.org',
  };
}

export function canExportAsCard(item: ContentItem): boolean {
  if (!item) return false;
  if (
    item.type === 'poem' ||
    item.type === 'pdf' ||
    item.type === 'short treatise' ||
    item.type === 'video' ||
    item.type === 'audio'
  ) {
    return false;
  }
  if (item.structuredArticle) return false;
  if (item.pages && item.pages.length > 0) return false;
  return Boolean(item.arabicText?.trim() || item.englishText?.trim() || item.summary?.trim());
}

export async function generateCollectionCardCanvas(
  item: ContentItem,
  options: CollectionCardOptions = {},
  targetCanvas?: HTMLCanvasElement,
  slideIndex = 0
): Promise<{ canvas: HTMLCanvasElement; meta: RenderLayoutMeta }> {
  const doc = contentItemToCardDocument(item);
  const resolved: PrintCardOptions = {
    palette: options.palette ?? 'midnight_amber',
    format: options.format ?? recommendDefaultFormat(doc),
    template: options.template ?? 'editorial',
    languageMode: options.languageMode ?? 'bilingual',
    includeImage: options.includeImage ?? Boolean(item.imageUrl),
  };

  return renderPrintCard(doc, resolved, targetCanvas, slideIndex);
}
