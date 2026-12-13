import { DailyAthar } from '../data/dailyAthar';
import {
  CARD_FORMATS,
  CardFormatId,
  CardLanguageMode,
  CardPaletteId,
  CardTemplateId,
  PrintCardDocument,
  PrintCardOptions,
  RenderLayoutMeta,
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  recommendDefaultFormat,
  renderPrintCard,
} from './printCardEngine';

export type PosterTheme = CardPaletteId;
export type CardAspect = CardFormatId;
export type CardTemplate = CardTemplateId;

export const ASPECT_CONFIGS = CARD_FORMATS;

export interface CardOptions {
  palette?: CardPaletteId;
  format?: CardFormatId;
  template?: CardTemplateId;
  languageMode?: CardLanguageMode;
}

export function atharToCardDocument(athar: DailyAthar): PrintCardDocument {
  return {
    kicker: athar.category || 'Āthār as-Salaf',
    arabicText: athar.arabicText,
    englishText: athar.englishText,
    attribution: athar.speaker,
    attributionSubline: athar.speakerTitle,
    source: athar.source,
    wrapEnglishInQuotes: true,
    brandHeader: 'Dār al-Waḥī',
    brandDomain: 'daralwahi.org',
  };
}

export async function generateAtharCanvas(
  athar: DailyAthar,
  options: CardOptions = {},
  targetCanvas?: HTMLCanvasElement,
  slideIndex = 0
): Promise<{ canvas: HTMLCanvasElement; meta: RenderLayoutMeta }> {
  const doc = atharToCardDocument(athar);
  const resolved: PrintCardOptions = {
    palette: options.palette ?? 'midnight_amber',
    format: options.format ?? recommendDefaultFormat(doc),
    template: options.template ?? 'editorial',
    languageMode: options.languageMode ?? 'bilingual',
    includeImage: false,
  };

  return renderPrintCard(doc, resolved, targetCanvas, slideIndex);
}

export { downloadCanvasAsPng, copyCanvasToClipboard, recommendDefaultFormat };
