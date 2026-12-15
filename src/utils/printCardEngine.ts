import { toCurlyQuotes } from './typography';
import { createZipBlob, triggerBlobDownload, ZipEntryInput } from './zipArchive';

export type CardPaletteId =
  | 'twilight_slate'
  | 'burgundy_haze'
  | 'midnight_amber'
  | 'obsidian'
  | 'ivory';
export type CardTemplateId = 'editorial' | 'modern' | 'classical';
export type CardFormatId =
  | 'auto'
  | 'carousel_portrait'
  | 'carousel_square'
  | 'portrait'
  | 'square'
  | 'story'
  | 'landscape';
export type CardLanguageMode = 'bilingual' | 'english' | 'arabic';

export interface FormatConfig {
  id: CardFormatId;
  width: number;
  height: number; // nominal height for fixed/carousel; base min height for auto
  label: string;
  shortLabel: string;
  ratioLabel: string;
  sublabel: string;
  isAutoHeight: boolean;
  isCarousel: boolean;
}

export const CARD_FORMATS: Record<CardFormatId, FormatConfig> = {
  auto: {
    id: 'auto',
    width: 1080,
    height: 1350,
    label: 'Auto-Height Sheet',
    shortLabel: 'Auto Sheet',
    ratioLabel: 'Auto',
    sublabel: 'Full text & scan · Telegram',
    isAutoHeight: true,
    isCarousel: false,
  },
  carousel_portrait: {
    id: 'carousel_portrait',
    width: 1080,
    height: 1350,
    label: 'Carousel Slides (4:5)',
    shortLabel: 'Slides 4:5',
    ratioLabel: '4:5 × N',
    sublabel: 'Multi-slide · IG & Album',
    isAutoHeight: false,
    isCarousel: true,
  },
  carousel_square: {
    id: 'carousel_square',
    width: 1080,
    height: 1080,
    label: 'Carousel Slides (1:1)',
    shortLabel: 'Slides 1:1',
    ratioLabel: '1:1 × N',
    sublabel: 'Square slide deck',
    isAutoHeight: false,
    isCarousel: true,
  },
  portrait: {
    id: 'portrait',
    width: 1080,
    height: 1350,
    label: 'Portrait (4:5)',
    shortLabel: 'Portrait',
    ratioLabel: '4:5',
    sublabel: 'Single feed card',
    isAutoHeight: false,
    isCarousel: false,
  },
  square: {
    id: 'square',
    width: 1080,
    height: 1080,
    label: 'Square (1:1)',
    shortLabel: 'Square',
    ratioLabel: '1:1',
    sublabel: 'Single square card',
    isAutoHeight: false,
    isCarousel: false,
  },
  story: {
    id: 'story',
    width: 1080,
    height: 1920,
    label: 'Story (9:16)',
    shortLabel: 'Story',
    ratioLabel: '9:16',
    sublabel: 'Mobile story',
    isAutoHeight: false,
    isCarousel: false,
  },
  landscape: {
    id: 'landscape',
    width: 1920,
    height: 1080,
    label: 'Landscape (16:9)',
    shortLabel: 'Landscape',
    ratioLabel: '16:9',
    sublabel: 'Wide / X / Thumbnail',
    isAutoHeight: false,
    isCarousel: false,
  },
};

export interface HazeBloom {
  cx: number; // 0..1 relative to width
  cy: number; // 0..1 relative to height
  r: number; // relative to max(W, H)
  /** Optional elliptical stretch & rotation for sweeping organic mist clouds */
  scaleX?: number;
  scaleY?: number;
  rotation?: number; // radians
  stops: Array<[number, string]>;
}

export interface CardPalette {
  id: CardPaletteId;
  label: string;
  description: string;
  bg: string;
  swatchGradient: string;
  blooms: HazeBloom[];
  grainOpacity: number;
  speckleOpacity?: number;
  vignetteStrength?: number;
  ink: string;
  titleInk: string;
  arabicInk: string;
  muted: string;
  rule: string;
  accent: string;
  attribution: string;
  imageMat: string;
  medallionBg: string;
  medallionRing: string;
  watermarkColor: string;
  watermarkOpacity: number;
  logoTint: string;
  isDark: boolean;
}

export const CARD_PALETTES: Record<CardPaletteId, CardPalette> = {
  twilight_slate: {
    id: 'twilight_slate',
    label: 'Twilight Haze',
    description: 'Misty slate-navy, dusty indigo & soft plum-rose grain',
    bg: '#0E192B',
    swatchGradient:
      'radial-gradient(ellipse at 26% 80%, rgba(146,70,96,0.72), transparent 62%), radial-gradient(ellipse at 74% 26%, rgba(78,116,164,0.68), transparent 64%), radial-gradient(ellipse at 18% 24%, rgba(126,148,184,0.34), transparent 55%), #0E192B',
    blooms: [
      {
        // Wide sweeping dusty steel-blue atmospheric mist across upper-right & center
        cx: 0.72,
        cy: 0.3,
        r: 0.78,
        scaleX: 1.32,
        scaleY: 0.92,
        rotation: -0.35,
        stops: [
          [0, 'rgba(74, 110, 158, 0.56)'],
          [0.34, 'rgba(54, 84, 128, 0.34)'],
          [0.68, 'rgba(30, 50, 82, 0.14)'],
          [1, 'rgba(14, 25, 43, 0)'],
        ],
      },
      {
        // Signature soft hazy plum-burgundy cloud sweeping across lower-left & bottom curve
        cx: 0.28,
        cy: 0.82,
        r: 0.68,
        scaleX: 1.4,
        scaleY: 0.84,
        rotation: 0.28,
        stops: [
          [0, 'rgba(142, 68, 94, 0.52)'],
          [0.36, 'rgba(112, 54, 80, 0.28)'],
          [0.72, 'rgba(66, 38, 64, 0.10)'],
          [1, 'rgba(14, 25, 43, 0)'],
        ],
      },
      {
        // Soft luminous misty slate-blue cloud on upper-left to diffuse the horizon
        cx: 0.16,
        cy: 0.22,
        r: 0.64,
        scaleX: 1.25,
        scaleY: 0.95,
        rotation: 0.2,
        stops: [
          [0, 'rgba(98, 124, 166, 0.34)'],
          [0.45, 'rgba(58, 82, 120, 0.16)'],
          [1, 'rgba(14, 25, 43, 0)'],
        ],
      },
      {
        // Subtle frosted silver-blue mist veil in mid-field for smooth fuzzy glow
        cx: 0.52,
        cy: 0.54,
        r: 0.62,
        scaleX: 1.35,
        scaleY: 0.88,
        rotation: -0.22,
        stops: [
          [0, 'rgba(148, 168, 198, 0.16)'],
          [0.52, 'rgba(92, 112, 146, 0.08)'],
          [1, 'rgba(14, 25, 43, 0)'],
        ],
      },
      {
        // Lower-right cool indigo depth cloud balancing the plum mist
        cx: 0.88,
        cy: 0.84,
        r: 0.58,
        scaleX: 1.15,
        scaleY: 0.95,
        rotation: -0.18,
        stops: [
          [0, 'rgba(56, 86, 132, 0.40)'],
          [0.5, 'rgba(34, 56, 92, 0.18)'],
          [1, 'rgba(14, 25, 43, 0)'],
        ],
      },
    ],
    grainOpacity: 0.165,
    speckleOpacity: 0.068,
    vignetteStrength: 0.38,
    ink: '#F0F3F8',
    titleInk: '#FFFFFF',
    arabicInk: '#E6C378',
    muted: '#B4C1D4',
    rule: 'rgba(230, 195, 120, 0.26)',
    accent: '#E6C378',
    attribution: '#E1E7F0',
    imageMat: 'rgba(16, 29, 49, 0.78)',
    medallionBg: 'rgba(11, 21, 38, 0.86)',
    medallionRing: 'rgba(230, 195, 120, 0.46)',
    watermarkColor: '#A6BEDE',
    watermarkOpacity: 0.036,
    logoTint: '#FFFFFF',
    isDark: true,
  },
  burgundy_haze: {
    id: 'burgundy_haze',
    label: 'Burgundy Haze',
    description: 'Deep velvety wine-burgundy, dusty rose & warm gold mist',
    bg: '#1C0A12',
    swatchGradient:
      'radial-gradient(ellipse at 24% 80%, rgba(168,62,88,0.75), transparent 62%), radial-gradient(ellipse at 76% 24%, rgba(132,36,62,0.72), transparent 64%), radial-gradient(ellipse at 82% 84%, rgba(196,138,88,0.34), transparent 54%), #1C0A12',
    blooms: [
      {
        // Lush sweeping imperial burgundy-crimson haze across upper-right & center
        cx: 0.72,
        cy: 0.28,
        r: 0.8,
        scaleX: 1.34,
        scaleY: 0.92,
        rotation: -0.32,
        stops: [
          [0, 'rgba(148, 38, 66, 0.62)'],
          [0.36, 'rgba(112, 28, 52, 0.36)'],
          [0.7, 'rgba(66, 18, 36, 0.14)'],
          [1, 'rgba(28, 10, 18, 0)'],
        ],
      },
      {
        // Soft dusty rose-plum nebula mist glowing across lower-left
        cx: 0.24,
        cy: 0.8,
        r: 0.7,
        scaleX: 1.38,
        scaleY: 0.86,
        rotation: 0.26,
        stops: [
          [0, 'rgba(174, 72, 96, 0.48)'],
          [0.38, 'rgba(128, 46, 70, 0.26)'],
          [0.74, 'rgba(72, 26, 44, 0.10)'],
          [1, 'rgba(28, 10, 18, 0)'],
        ],
      },
      {
        // Deep velvet aubergine-indigo upper-left shadow haze for atmospheric richness
        cx: 0.16,
        cy: 0.2,
        r: 0.62,
        scaleX: 1.24,
        scaleY: 0.96,
        rotation: 0.18,
        stops: [
          [0, 'rgba(92, 42, 76, 0.42)'],
          [0.48, 'rgba(58, 24, 50, 0.18)'],
          [1, 'rgba(28, 10, 18, 0)'],
        ],
      },
      {
        // Warm champagne-gold atmospheric glow softly diffusing lower-right
        cx: 0.86,
        cy: 0.86,
        r: 0.56,
        scaleX: 1.22,
        scaleY: 0.88,
        rotation: -0.24,
        stops: [
          [0, 'rgba(196, 134, 86, 0.26)'],
          [0.44, 'rgba(142, 74, 68, 0.14)'],
          [1, 'rgba(28, 10, 18, 0)'],
        ],
      },
      {
        // Gentle mid-canvas warm rose-fog veil so transitions stay velvety & fuzzy
        cx: 0.48,
        cy: 0.5,
        r: 0.6,
        scaleX: 1.3,
        scaleY: 0.86,
        rotation: -0.15,
        stops: [
          [0, 'rgba(186, 114, 126, 0.14)'],
          [0.55, 'rgba(124, 56, 74, 0.06)'],
          [1, 'rgba(28, 10, 18, 0)'],
        ],
      },
    ],
    grainOpacity: 0.17,
    speckleOpacity: 0.066,
    vignetteStrength: 0.42,
    ink: '#F6EFEA',
    titleInk: '#FFFFFF',
    arabicInk: '#E8C57B',
    muted: '#CEB4BA',
    rule: 'rgba(232, 197, 123, 0.28)',
    accent: '#E8C57B',
    attribution: '#EBDDDF',
    imageMat: 'rgba(42, 16, 28, 0.8)',
    medallionBg: 'rgba(24, 9, 16, 0.88)',
    medallionRing: 'rgba(232, 197, 123, 0.48)',
    watermarkColor: '#D69AA6',
    watermarkOpacity: 0.04,
    logoTint: '#FFFFFF',
    isDark: true,
  },
  midnight_amber: {
    id: 'midnight_amber',
    label: 'Midnight Amber',
    description: 'Deep midnight navy, warm amber fog & indigo mist',
    bg: '#0B1325',
    swatchGradient:
      'radial-gradient(ellipse at 82% 84%, rgba(212,162,76,0.68), transparent 62%), radial-gradient(ellipse at 22% 24%, rgba(56,88,144,0.58), transparent 62%), #0B1325',
    blooms: [
      {
        cx: 0.84,
        cy: 0.88,
        r: 0.72,
        scaleX: 1.3,
        scaleY: 0.9,
        rotation: -0.25,
        stops: [
          [0, 'rgba(212, 160, 78, 0.46)'],
          [0.36, 'rgba(176, 126, 58, 0.24)'],
          [0.72, 'rgba(98, 72, 46, 0.09)'],
          [1, 'rgba(11, 19, 37, 0)'],
        ],
      },
      {
        cx: 0.2,
        cy: 0.22,
        r: 0.7,
        scaleX: 1.28,
        scaleY: 0.92,
        rotation: 0.22,
        stops: [
          [0, 'rgba(58, 92, 148, 0.44)'],
          [0.44, 'rgba(34, 58, 102, 0.20)'],
          [1, 'rgba(11, 19, 37, 0)'],
        ],
      },
      {
        cx: 0.24,
        cy: 0.78,
        r: 0.54,
        scaleX: 1.2,
        scaleY: 0.88,
        rotation: 0.15,
        stops: [
          [0, 'rgba(96, 68, 98, 0.22)'],
          [0.55, 'rgba(48, 42, 72, 0.09)'],
          [1, 'rgba(11, 19, 37, 0)'],
        ],
      },
      {
        cx: 0.56,
        cy: 0.46,
        r: 0.58,
        scaleX: 1.32,
        scaleY: 0.85,
        rotation: -0.18,
        stops: [
          [0, 'rgba(126, 144, 178, 0.13)'],
          [1, 'rgba(11, 19, 37, 0)'],
        ],
      },
    ],
    grainOpacity: 0.155,
    speckleOpacity: 0.062,
    vignetteStrength: 0.36,
    ink: '#ECEFF5',
    titleInk: '#FFFFFF',
    arabicInk: '#E2B154',
    muted: '#A8B3C5',
    rule: 'rgba(226, 177, 84, 0.24)',
    accent: '#E2B154',
    attribution: '#DAE1EC',
    imageMat: 'rgba(18, 28, 52, 0.76)',
    medallionBg: 'rgba(9, 15, 30, 0.88)',
    medallionRing: 'rgba(226, 177, 84, 0.45)',
    watermarkColor: '#8CA3D1',
    watermarkOpacity: 0.038,
    logoTint: '#FFFFFF',
    isDark: true,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Mist',
    description: 'Smoky charcoal haze, slate fog & muted bronze grain',
    bg: '#121318',
    swatchGradient:
      'radial-gradient(ellipse at 80% 82%, rgba(182,150,98,0.48), transparent 60%), radial-gradient(ellipse at 24% 24%, rgba(92,102,124,0.42), transparent 60%), #121318',
    blooms: [
      {
        cx: 0.82,
        cy: 0.84,
        r: 0.7,
        scaleX: 1.3,
        scaleY: 0.88,
        rotation: -0.26,
        stops: [
          [0, 'rgba(186, 154, 102, 0.32)'],
          [0.42, 'rgba(126, 104, 72, 0.15)'],
          [1, 'rgba(18, 19, 24, 0)'],
        ],
      },
      {
        cx: 0.22,
        cy: 0.22,
        r: 0.68,
        scaleX: 1.28,
        scaleY: 0.92,
        rotation: 0.24,
        stops: [
          [0, 'rgba(96, 106, 128, 0.34)'],
          [0.48, 'rgba(56, 62, 78, 0.16)'],
          [1, 'rgba(18, 19, 24, 0)'],
        ],
      },
      {
        cx: 0.32,
        cy: 0.76,
        r: 0.56,
        scaleX: 1.24,
        scaleY: 0.84,
        rotation: 0.2,
        stops: [
          [0, 'rgba(116, 86, 92, 0.20)'],
          [0.55, 'rgba(64, 50, 56, 0.08)'],
          [1, 'rgba(18, 19, 24, 0)'],
        ],
      },
    ],
    grainOpacity: 0.155,
    speckleOpacity: 0.06,
    vignetteStrength: 0.36,
    ink: '#EFECE6',
    titleInk: '#FFFFFF',
    arabicInk: '#D8BA7F',
    muted: '#ABA59B',
    rule: 'rgba(216, 186, 127, 0.24)',
    accent: '#D8BA7F',
    attribution: '#E4DAC6',
    imageMat: 'rgba(26, 28, 34, 0.84)',
    medallionBg: 'rgba(18, 19, 24, 0.9)',
    medallionRing: 'rgba(216, 186, 127, 0.44)',
    watermarkColor: '#C5B698',
    watermarkOpacity: 0.04,
    logoTint: '#FFFFFF',
    isDark: true,
  },
  ivory: {
    id: 'ivory',
    label: 'Archival Ivory',
    description: 'Warm hazy parchment grain & classical crimson',
    bg: '#F5EFE4',
    swatchGradient:
      'radial-gradient(ellipse at 82% 86%, rgba(196,166,124,0.45), transparent 64%), radial-gradient(ellipse at 20% 22%, rgba(226,208,180,0.48), transparent 60%), #F5EFE4',
    blooms: [
      {
        cx: 0.82,
        cy: 0.86,
        r: 0.74,
        scaleX: 1.32,
        scaleY: 0.9,
        rotation: -0.22,
        stops: [
          [0, 'rgba(196, 168, 128, 0.34)'],
          [0.5, 'rgba(214, 194, 162, 0.16)'],
          [1, 'rgba(245, 239, 228, 0)'],
        ],
      },
      {
        cx: 0.18,
        cy: 0.18,
        r: 0.66,
        scaleX: 1.25,
        scaleY: 0.94,
        rotation: 0.2,
        stops: [
          [0, 'rgba(255, 252, 246, 0.72)'],
          [0.55, 'rgba(245, 239, 228, 0.22)'],
          [1, 'rgba(245, 239, 228, 0)'],
        ],
      },
      {
        cx: 0.26,
        cy: 0.8,
        r: 0.56,
        scaleX: 1.22,
        scaleY: 0.86,
        rotation: 0.18,
        stops: [
          [0, 'rgba(182, 146, 132, 0.16)'],
          [0.6, 'rgba(206, 184, 166, 0.06)'],
          [1, 'rgba(245, 239, 228, 0)'],
        ],
      },
    ],
    grainOpacity: 0.082,
    speckleOpacity: 0.032,
    vignetteStrength: 0.08,
    ink: '#1E1B18',
    titleInk: '#12100E',
    arabicInk: '#6E232A',
    muted: '#645B50',
    rule: '#D8CEBD',
    accent: '#7F262D',
    attribution: '#2C2620',
    imageMat: '#EDE6D8',
    medallionBg: '#EFE9DC',
    medallionRing: 'rgba(127, 38, 45, 0.35)',
    watermarkColor: '#6E5E48',
    watermarkOpacity: 0.045,
    logoTint: '#1E1B18',
    isDark: false,
  },
};

export interface CardTemplateMeta {
  id: CardTemplateId;
  label: string;
  sublabel: string;
}

export const CARD_TEMPLATES: CardTemplateMeta[] = [
  {
    id: 'editorial',
    label: 'Editorial Seal',
    sublabel: 'Calligraphy seal, gold Arabic & quote marks',
  },
  {
    id: 'modern',
    label: 'Modern Broadsheet',
    sublabel: 'Top gold accent bars & bold headline',
  },
  {
    id: 'classical',
    label: 'Classical Plate',
    sublabel: 'Hairline inset frame & centered text',
  },
];

export interface PrintCardDocument {
  kicker: string;
  title?: string;
  arabicText?: string;
  englishText?: string;
  attribution: string;
  attributionSubline?: string;
  source?: string;
  translatorLine?: string;
  manuscriptImageUrl?: string;
  isPoetry?: boolean;
  wrapEnglishInQuotes?: boolean;
  brandHeader?: string;
  brandDomain?: string;
}

export interface PrintCardOptions {
  palette: CardPaletteId;
  template: CardTemplateId;
  format: CardFormatId;
  languageMode: CardLanguageMode;
  includeImage: boolean;
}

export interface RenderLayoutMeta {
  didClamp: boolean;
  fontScale: number;
  width: number;
  height: number;
  slideCount: number;
  activeSlideIndex: number;
  recommendedFormat?: CardFormatId;
}

interface WrappedParagraph {
  lines: string[];
}

interface MeasuredTextBlock {
  paragraphs: WrappedParagraph[];
  fontSize: number;
  lineHeight: number;
  paragraphGap: number;
  totalHeight: number;
  totalLines: number;
}

interface FlowLineItem {
  kind: 'arabic' | 'english' | 'divider';
  text?: string;
  paragraphStart: boolean;
  isFirstQuoteLine?: boolean;
  isLastQuoteLine?: boolean;
  height: number;
  gapBefore: number;
}

interface CarouselSlidePlan {
  slideNumber: number;
  totalSlides: number;
  kind: 'cover_scan' | 'content';
  includeTitle: boolean;
  includeAttributionIntro: boolean;
  includeScan: boolean;
  includeFooter: boolean;
  items: FlowLineItem[];
}

const FONT_SERIF = '"Gentium Plus", "EB Garamond", Georgia, serif';
const FONT_ARABIC = '"Amiri", "Noto Naskh Arabic", "Traditional Arabic", serif';
const FONT_SANS = '"Source Sans 3", system-ui, -apple-system, sans-serif';
const LOGO_VERTICAL_URL = '/assets/aistudio/IMG_4911_f5f0987b.png';

const imageCache = new Map<string, HTMLImageElement | null>();
const tintedLogoCache = new Map<string, HTMLCanvasElement>();
let grainTileCache: HTMLCanvasElement | null = null;
let fineSpeckleTileCache: HTMLCanvasElement | null = null;

/**
 * Recommends the best default format for a given card document:
 * - Long texts (> 380 combined chars) or items with manuscript scans -> 'auto' (Auto-Height Sheet)
 * - Concise daily āthār / short quotes -> 'portrait' (4:5)
 */
export function recommendDefaultFormat(doc: PrintCardDocument): CardFormatId {
  const arLen = doc.arabicText?.trim().length || 0;
  const enLen = doc.englishText?.trim().length || 0;
  const hasMultipleParagraphs =
    (doc.englishText?.split(/\n{2,}/).length || 0) > 2 ||
    (doc.arabicText?.split('\n').filter(Boolean).length || 0) > 4;

  if (doc.manuscriptImageUrl) return 'auto';
  if (doc.isPoetry || hasMultipleParagraphs || arLen + enLen > 420) return 'auto';
  return 'portrait';
}

/**
 * Ensure web fonts used by the card engine are loaded before measuring text.
 */
export async function ensurePrintFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 40px "Amiri"'),
      document.fonts.load('700 40px "Amiri"'),
      document.fonts.load('400 30px "Gentium Plus"'),
      document.fonts.load('700 42px "Gentium Plus"'),
      document.fonts.load('italic 400 28px "Gentium Plus"'),
      document.fonts.load('600 18px "Source Sans 3"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed with available fonts
  }
}

/**
 * Loads an image safely with memoization.
 */
export async function loadCardImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  if (imageCache.has(src)) {
    return imageCache.get(src) ?? null;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      imageCache.set(src, null);
      resolve(null);
    };
    img.src = src;
  });
}

/**
 * Tints the transparent vertical Dār al-Waḥī calligraphy PNG cleanly using its true existing
 * alpha channel (via native 'source-in' compositing) and tightly trims transparent borders.
 * Never reads hidden RGB garbage inside alpha=0 pixels, eliminating white blotches & smoky boxes.
 */
async function getTintedCalligraphyStamp(hexColor: string): Promise<HTMLCanvasElement | null> {
  if (tintedLogoCache.has(hexColor)) {
    return tintedLogoCache.get(hexColor)!;
  }

  const rawImg = await loadCardImage(LOGO_VERTICAL_URL);
  if (!rawImg || !rawImg.naturalWidth || !rawImg.naturalHeight) return null;

  const targetH = 380;
  const aspect = rawImg.naturalWidth / rawImg.naturalHeight;
  const targetW = Math.round(targetH * aspect);

  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const octx = off.getContext('2d');
  if (!octx) return null;

  // Draw original transparent RGBA PNG directly
  octx.clearRect(0, 0, targetW, targetH);
  octx.drawImage(rawImg, 0, 0, targetW, targetH);

  // Measure tight opaque bounding box strictly from real alpha channel (and clean faint fringe)
  let minX = targetW;
  let minY = targetH;
  let maxX = 0;
  let maxY = 0;

  try {
    const imgData = octx.getImageData(0, 0, targetW, targetH);
    const data = imgData.data;

    // Detect if the source PNG actually has transparency; fallback safely if opaque
    let transparentCount = 0;
    for (let i = 3; i < data.length; i += 64) {
      if (data[i] < 20) transparentCount++;
    }
    const hasNativeAlpha = transparentCount > 50;

    for (let y = 0; y < targetH; y++) {
      for (let x = 0; x < targetW; x++) {
        const idx = (y * targetW + x) * 4;
        const origAlpha = data[idx + 3];
        let cleanAlpha: number;

        if (hasNativeAlpha) {
          // Preserve native anti-aliased alpha while eliminating near-zero fringe (< 16)
          cleanAlpha = origAlpha < 16 ? 0 : origAlpha;
        } else {
          // Strict luminance fallback if ever given an opaque black-bg asset
          const lum = Math.max(data[idx], data[idx + 1], data[idx + 2]);
          cleanAlpha = lum < 150 ? 0 : Math.min(255, Math.round(((lum - 150) / 105) * 255));
        }

        data[idx + 3] = cleanAlpha;
        if (cleanAlpha > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    octx.putImageData(imgData, 0, 0);
  } catch {
    // If pixel access is restricted, proceed with native compositing directly
    minX = 0;
    minY = 0;
    maxX = targetW - 1;
    maxY = targetH - 1;
  }

  // Tint strictly opaque strokes via native source-in compositing
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = hexColor;
  octx.fillRect(0, 0, targetW, targetH);
  octx.globalCompositeOperation = 'source-over';

  if (maxX <= minX || maxY <= minY) {
    tintedLogoCache.set(hexColor, off);
    return off;
  }

  const pad = 4;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(targetW - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(targetH - cropY, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = cropW;
  trimmed.height = cropH;
  const tctx = trimmed.getContext('2d');
  if (!tctx) return off;
  tctx.drawImage(off, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  tintedLogoCache.set(hexColor, trimmed);
  return trimmed;
}

/**
 * Generates a tileable velvety analog film-grain texture (high-contrast crisp stipple
 * for overlay blending) once and caches it.
 */
function getGrainTile(): HTMLCanvasElement | null {
  if (grainTileCache) return grainTileCache;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const imgData = tctx.createImageData(size, size);
  const data = imgData.data;

  // Deterministic pseudo-random generator for clean, non-flickering tactile grain
  let seed = 0x5f3759df;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < data.length; i += 4) {
    // Crisp photographic grain with subtle organic spread around mid-gray
    const r1 = nextRand();
    const r2 = nextRand();
    const spread = (r1 - r2) * 0.5 + 0.5;
    const contrast = Math.max(0, Math.min(255, Math.round((spread - 0.5) * 2.35 * 255 + 128)));
    // Subtle warm/cool micro-jitter so grain looks genuinely analog, never sterile
    const tint = Math.round((nextRand() - 0.5) * 14);
    data[i] = Math.max(0, Math.min(255, contrast + tint));
    data[i + 1] = contrast;
    data[i + 2] = Math.max(0, Math.min(255, contrast - tint));
    data[i + 3] = 255;
  }

  tctx.putImageData(imgData, 0, 0);
  grainTileCache = tile;
  return tile;
}

/**
 * Generates a second ultra-fine luminous micro-speckle tile (offset period 197px so
 * repeating tiles never visibly alias) for velvety hazy sheen in shadows.
 */
function getFineSpeckleTile(): HTMLCanvasElement | null {
  if (fineSpeckleTileCache) return fineSpeckleTileCache;
  if (typeof document === 'undefined') return null;

  const size = 197;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const imgData = tctx.createImageData(size, size);
  const data = imgData.data;

  let seed = 0x9e3779b9;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < data.length; i += 4) {
    const v = Math.round(Math.pow(nextRand(), 1.35) * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = Math.min(255, v + 6);
    data[i + 3] = 255;
  }

  tctx.putImageData(imgData, 0, 0);
  fineSpeckleTileCache = tile;
  return tile;
}

/**
 * Paints the lush, fuzzy multi-layered hazy atmospheric surface + soft vignette +
 * two-pass velvety film grain + optional faint calligraphic silhouette.
 */
function paintAtmosphericSurface(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  palette: CardPalette,
  template: CardTemplateId,
  watermarkStamp: HTMLCanvasElement | null
): void {
  ctx.save();

  // 1. Solid deep base ground
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Wide, sweeping elliptical organic mist & haze clouds
  const maxDim = Math.max(W, H);
  for (const bloom of palette.blooms) {
    const cx = Math.round(W * bloom.cx);
    const cy = Math.round(H * bloom.cy);
    const radius = Math.round(maxDim * bloom.r);
    const sx = bloom.scaleX ?? 1;
    const sy = bloom.scaleY ?? 1;
    const rot = bloom.rotation ?? 0;

    ctx.save();
    ctx.translate(cx, cy);
    if (rot !== 0) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    for (const [stop, color] of bloom.stops) {
      grad.addColorStop(stop, color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(-radius * 1.2, -radius * 1.2, radius * 2.4, radius * 2.4);
    ctx.restore();
  }

  // Soft diagonal atmospheric mist wash for smooth fuzzy diffusion across all templates
  if (palette.isDark) {
    const diagGrad = ctx.createLinearGradient(0, 0, W, H);
    diagGrad.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
    diagGrad.addColorStop(0.5, 'rgba(180, 195, 220, 0.045)');
    diagGrad.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
    ctx.fillStyle = diagGrad;
    ctx.fillRect(0, 0, W, H);
  }

  // Gentle soft-edge vignette so the hazy clouds glow softly from within
  const vigStrength = palette.vignetteStrength ?? (palette.isDark ? 0.34 : 0.06);
  if (vigStrength > 0) {
    const vigGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.48,
      Math.min(W, H) * 0.28,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.78
    );
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vigGrad.addColorStop(0.7, `rgba(4, 8, 16, ${(vigStrength * 0.35).toFixed(3)})`);
    vigGrad.addColorStop(1, `rgba(4, 8, 16, ${vigStrength.toFixed(3)})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Subtle oversized right-margin calligraphic silhouette on Editorial Seal template
  if (template === 'editorial' && watermarkStamp) {
    ctx.save();
    ctx.globalAlpha = palette.watermarkOpacity;
    const wmH = Math.min(Math.round(H * 0.72), 1140);
    const wmW = Math.round(wmH * (watermarkStamp.width / watermarkStamp.height));
    const wmX = W - Math.round(wmW * 0.78);
    const wmY = Math.round((H - wmH) * 0.48);
    ctx.drawImage(watermarkStamp, wmX, wmY, wmW, wmH);
    ctx.restore();
  }

  // 4. Two-pass tactile analog film-grain overlay for unmistakable fuzzy velvety texture
  const grainTile = getGrainTile();
  if (grainTile) {
    const pattern = ctx.createPattern(grainTile, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = palette.grainOpacity;
      ctx.globalCompositeOperation = palette.isDark ? 'overlay' : 'multiply';
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  const speckleTile = getFineSpeckleTile();
  const speckleAlpha = palette.speckleOpacity ?? (palette.isDark ? 0.058 : 0.025);
  if (speckleTile && speckleAlpha > 0) {
    const specklePattern = ctx.createPattern(speckleTile, 'repeat');
    if (specklePattern) {
      ctx.save();
      ctx.globalAlpha = speckleAlpha;
      ctx.globalCompositeOperation = palette.isDark ? 'screen' : 'multiply';
      ctx.fillStyle = specklePattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // 5. Template structural accents
  if (template === 'modern') {
    const barHeights = [28, 44, 66, 52, 84, 96, 112, 126, 138];
    const barW = Math.round(W * 0.044);
    const barGap = Math.round(W * 0.022);
    const totalBarsW = barHeights.length * barW + (barHeights.length - 1) * barGap;
    const startX = W - Math.round(W * 0.075) - totalBarsW;
    ctx.fillStyle = palette.accent;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;

    barHeights.forEach((bh, idx) => {
      const bx = startX + idx * (barW + barGap);
      if (idx === barHeights.length - 1) {
        ctx.strokeRect(bx + 1.5, -2, barW - 3, bh);
      } else {
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.fillRect(bx, 0, barW, bh);
        ctx.restore();
      }
    });
  } else if (template === 'classical') {
    const inset = W > 1400 ? 58 : 46;
    ctx.strokeStyle = palette.rule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset + 0.5, inset + 0.5, W - inset * 2 - 1, H - inset * 2 - 1);
  }

  ctx.restore();
}

/**
 * Draws the minimalist circular Dār al-Waḥī calligraphy medallion (matching Dār as-Saʿādah Images 1, 3, 4).
 */
function drawCalligraphyMedallion(
  ctx: CanvasRenderingContext2D,
  stamp: HTMLCanvasElement | null,
  cx: number,
  cy: number,
  radius: number,
  palette: CardPalette,
  withRing: boolean
): void {
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = palette.medallionBg;
  ctx.fill();

  if (withRing) {
    ctx.strokeStyle = palette.medallionRing;
    ctx.lineWidth = 1.75;
    ctx.stroke();
  }

  if (stamp) {
    const maxH = radius * 1.48;
    const maxW = radius * 1.32;
    const ratio = stamp.width / stamp.height;
    let drawH = maxH;
    let drawW = drawH * ratio;
    if (drawW > maxW) {
      drawW = maxW;
      drawH = drawW / ratio;
    }
    ctx.drawImage(
      stamp,
      Math.round(cx - drawW / 2),
      Math.round(cy - drawH / 2),
      Math.round(drawW),
      Math.round(drawH)
    );
  } else {
    ctx.font = `700 ${Math.round(radius * 0.44)}px ${FONT_ARABIC}`;
    ctx.fillStyle = palette.logoTint;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('دار الوحي', cx, cy + 2);
  }

  ctx.restore();
}

/**
 * Clean HTML entities and tags while preserving intentional paragraph and verse breaks.
 */
export function normalizeCardText(raw?: string): string {
  if (!raw) return '';
  const cleaned = raw
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return toCurlyQuotes(cleaned);
}

function setTracking(ctx: CanvasRenderingContext2D, value: string): void {
  const extended = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in extended) {
    extended.letterSpacing = value;
  }
}

function wrapSingleSegment(
  ctx: CanvasRenderingContext2D,
  segment: string,
  maxWidth: number
): string[] {
  const words = segment.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = '';
    }

    if (ctx.measureText(word).width > maxWidth) {
      let chunk = '';
      for (const ch of Array.from(word)) {
        const nextChunk = chunk + ch;
        if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk = nextChunk;
        }
      }
      currentLine = chunk;
    } else {
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function measureParagraphBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  fontSize: number,
  lineHeightMultiplier: number,
  paragraphGapMultiplier: number,
  direction: 'ltr' | 'rtl'
): MeasuredTextBlock {
  const lineHeight = Math.round(fontSize * lineHeightMultiplier);
  const paragraphGap = Math.round(fontSize * paragraphGapMultiplier);

  if (!text.trim()) {
    return {
      paragraphs: [],
      fontSize,
      lineHeight,
      paragraphGap,
      totalHeight: 0,
      totalLines: 0,
    };
  }

  ctx.save();
  ctx.font = font;
  ctx.direction = direction;
  setTracking(ctx, '0px');

  const rawParagraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const paragraphs: WrappedParagraph[] = [];
  let totalLines = 0;

  for (const para of rawParagraphs) {
    const manualLines = para.split('\n');
    const wrappedLines: string[] = [];
    for (const seg of manualLines) {
      const trimmedSeg = seg.trim();
      if (!trimmedSeg) continue;
      wrappedLines.push(...wrapSingleSegment(ctx, trimmedSeg, maxWidth));
    }
    if (wrappedLines.length > 0) {
      paragraphs.push({ lines: wrappedLines });
      totalLines += wrappedLines.length;
    }
  }

  ctx.restore();

  const totalHeight =
    totalLines * lineHeight + Math.max(0, paragraphs.length - 1) * paragraphGap;

  return {
    paragraphs,
    fontSize,
    lineHeight,
    paragraphGap,
    totalHeight,
    totalLines,
  };
}

function clampMeasuredBlock(
  ctx: CanvasRenderingContext2D,
  block: MeasuredTextBlock,
  maxHeight: number,
  maxWidth: number,
  font: string,
  direction: 'ltr' | 'rtl'
): { block: MeasuredTextBlock; clamped: boolean } {
  if (block.totalHeight <= maxHeight || block.paragraphs.length === 0) {
    return { block, clamped: false };
  }

  const keptParagraphs: WrappedParagraph[] = [];
  let usedHeight = 0;
  let totalLines = 0;

  for (let pIdx = 0; pIdx < block.paragraphs.length; pIdx++) {
    const para = block.paragraphs[pIdx];
    const gapBefore = keptParagraphs.length > 0 ? block.paragraphGap : 0;
    if (usedHeight + gapBefore + block.lineHeight > maxHeight) break;

    usedHeight += gapBefore;
    const keptLines: string[] = [];

    for (let lIdx = 0; lIdx < para.lines.length; lIdx++) {
      if (usedHeight + block.lineHeight > maxHeight) break;
      keptLines.push(para.lines[lIdx]);
      usedHeight += block.lineHeight;
      totalLines += 1;
    }

    if (keptLines.length > 0) {
      keptParagraphs.push({ lines: keptLines });
    }
    if (keptLines.length < para.lines.length) break;
  }

  if (keptParagraphs.length === 0 && block.paragraphs[0]?.lines[0]) {
    keptParagraphs.push({ lines: [block.paragraphs[0].lines[0]] });
    usedHeight = block.lineHeight;
    totalLines = 1;
  }

  const lastPara = keptParagraphs[keptParagraphs.length - 1];
  if (lastPara && lastPara.lines.length > 0) {
    ctx.save();
    ctx.font = font;
    ctx.direction = direction;
    setTracking(ctx, '0px');

    let lastLine = lastPara.lines[lastPara.lines.length - 1].replace(/[.,;:—\-–\s]+$/, '');
    while (lastLine.length > 4 && ctx.measureText(`${lastLine}…`).width > maxWidth) {
      const lastSpace = lastLine.lastIndexOf(' ');
      lastLine =
        lastSpace > 0
          ? lastLine.slice(0, lastSpace).replace(/[.,;:—\-–\s]+$/, '')
          : lastLine.slice(0, -1);
    }
    lastPara.lines[lastPara.lines.length - 1] = `${lastLine}…`;
    ctx.restore();
  }

  return {
    block: {
      ...block,
      paragraphs: keptParagraphs,
      totalHeight: usedHeight,
      totalLines,
    },
    clamped: true,
  };
}

function wrapMetadataLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  maxLines: number
): string[] {
  if (!text.trim()) return [];
  ctx.save();
  ctx.font = font;
  ctx.direction = 'ltr';
  setTracking(ctx, '0px');

  const allLines = wrapSingleSegment(ctx, text.trim(), maxWidth);
  if (allLines.length <= maxLines) {
    ctx.restore();
    return allLines;
  }

  const sliced = allLines.slice(0, maxLines);
  let last = sliced[maxLines - 1].replace(/[.,;:—\-–\s]+$/, '');
  while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
    const idx = last.lastIndexOf(' ');
    last = idx > 0 ? last.slice(0, idx) : last.slice(0, -1);
  }
  sliced[maxLines - 1] = `${last}…`;
  ctx.restore();
  return sliced;
}

/**
 * Draws a manuscript scan framed cleanly in a calm archival mat with crisp hairline edge.
 */
function drawArchivalScan(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: CardPalette
): { drawnHeight: number } {
  const padding = 10;
  const innerW = Math.max(20, w - padding * 2);
  const innerH = Math.max(20, h - padding * 2);

  const imgRatio = img.naturalWidth / (img.naturalHeight || 1);
  const boxRatio = innerW / innerH;

  let drawW = innerW;
  let drawH = innerH;
  if (imgRatio > boxRatio) {
    drawH = innerW / imgRatio;
  } else {
    drawW = innerH * imgRatio;
  }

  const frameW = Math.round(drawW + padding * 2);
  const frameH = Math.round(drawH + padding * 2);
  const frameX = Math.round(x + (w - frameW) / 2);
  const frameY = Math.round(y + (h - frameH) / 2);

  ctx.save();
  // Subtle elevation shadow only for book/folio scan plate (echoing Image 5 book cover)
  if (palette.isDark) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
  }
  ctx.fillStyle = palette.imageMat;
  ctx.fillRect(frameX, frameY, frameW, frameH);
  ctx.restore();

  ctx.save();
  ctx.drawImage(
    img,
    Math.round(frameX + padding),
    Math.round(frameY + padding),
    Math.round(drawW),
    Math.round(drawH)
  );

  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(frameX + 0.5, frameY + 0.5, frameW - 1, frameH - 1);
  ctx.restore();

  return { drawnHeight: frameH };
}

/**
 * Computes natural full-width height for a manuscript scan on Auto-Height Sheets.
 */
function computeNaturalScanHeight(
  img: HTMLImageElement,
  maxWidth: number,
  maxHeightCap: number
): number {
  const padding = 10;
  const innerW = Math.max(100, maxWidth - padding * 2);
  const imgRatio = img.naturalWidth / (img.naturalHeight || 1);
  const naturalInnerH = Math.round(innerW / imgRatio);
  return Math.min(maxHeightCap, naturalInnerH + padding * 2);
}

/**
 * Draws small crisp editorial gold quotation marks (matching Dār as-Saʿādah Images 1, 2, 3).
 */
function drawEditorialQuoteGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: '“' | '”',
  x: number,
  baselineY: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.font = `700 ${Math.round(size * 1.45)}px ${FONT_SERIF}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  setTracking(ctx, '0px');
  ctx.fillText(glyph, x, baselineY);
  ctx.restore();
}

interface ColophonPlan {
  height: number;
  lines: string[];
  font: string;
  lineHeight: number;
  hasBottomSeal: boolean;
}

function measureColophon(
  ctx: CanvasRenderingContext2D,
  doc: PrintCardDocument,
  contentWidth: number,
  template: CardTemplateId,
  slideBadge?: string
): ColophonPlan {
  const hasBottomSeal = template === 'modern';
  const reserveRight = hasBottomSeal ? 120 : 0;
  const maxWidth = Math.max(260, contentWidth - reserveRight);

  const fontSize = 20;
  const font = `400 ${fontSize}px ${FONT_SERIF}`;
  const lineHeight = Math.round(fontSize * 1.42);

  const parts: string[] = [];
  if (doc.source) {
    parts.push(`Source: ${toCurlyQuotes(doc.source)}`);
  }
  if (doc.translatorLine) {
    parts.push(toCurlyQuotes(doc.translatorLine));
  }
  if (template === 'classical' && doc.attribution) {
    parts.unshift(toCurlyQuotes(doc.attribution));
  }
  const brandSuffix = `${doc.brandHeader || 'Dār al-Waḥī'} · ${doc.brandDomain || 'daralwahi.org'}`;
  parts.push(slideBadge ? `${brandSuffix}  |  ${slideBadge}` : brandSuffix);

  const joined = parts.join('  |  ');
  const lines = wrapMetadataLines(ctx, joined, maxWidth, font, 3);
  const textHeight = lines.length * lineHeight;

  return {
    height: Math.max(hasBottomSeal ? 96 : 64, 24 + textHeight),
    lines,
    font,
    lineHeight,
    hasBottomSeal,
  };
}

function paintColophon(
  ctx: CanvasRenderingContext2D,
  plan: ColophonPlan,
  params: {
    leftX: number;
    rightX: number;
    centerX: number;
    topY: number;
    template: CardTemplateId;
    palette: CardPalette;
    logoStamp: HTMLCanvasElement | null;
  }
): void {
  const { leftX, rightX, centerX, topY, template, palette, logoStamp } = params;
  const isCentered = template === 'classical';

  ctx.save();
  // Quiet hairline divider
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (isCentered) {
    ctx.moveTo(centerX - 64, topY + 0.5);
    ctx.lineTo(centerX + 64, topY + 0.5);
  } else {
    ctx.moveTo(leftX, topY + 0.5);
    ctx.lineTo(plan.hasBottomSeal ? rightX - 110 : rightX, topY + 0.5);
  }
  ctx.stroke();

  ctx.font = plan.font;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = isCentered ? 'center' : 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.direction = 'ltr';
  setTracking(ctx, '0px');

  let y = topY + 24;
  const tx = isCentered ? centerX : leftX;
  for (const line of plan.lines) {
    y += Math.round(plan.lineHeight * 0.76);
    ctx.fillText(line, tx, y);
    y += Math.round(plan.lineHeight * 0.24);
  }

  // Bottom-right circular Dār al-Waḥī seal on Editorial Haze template (Image 3)
  if (plan.hasBottomSeal) {
    const r = 42;
    drawCalligraphyMedallion(
      ctx,
      logoStamp,
      rightX - r,
      topY + Math.max(r + 8, Math.round(plan.height / 2)),
      r,
      palette,
      true
    );
  }

  ctx.restore();
}

function buildAttributionIntro(doc: PrintCardDocument): string {
  const who = toCurlyQuotes(doc.attribution || '').trim();
  if (!who) return '';
  const sub = doc.attributionSubline ? ` (${toCurlyQuotes(doc.attributionSubline.trim())})` : '';
  return `${who}${sub} said:`;
}

function paintHeaderChrome(
  ctx: CanvasRenderingContext2D,
  params: {
    W: number;
    marginX: number;
    marginTop: number;
    template: CardTemplateId;
    palette: CardPalette;
    logoStamp: HTMLCanvasElement | null;
    kickerText: string;
    slideBadge?: string;
    isContinuationSlide?: boolean;
    runningTitle?: string;
  }
): number {
  const {
    W,
    marginX,
    marginTop,
    template,
    palette,
    logoStamp,
    kickerText,
    slideBadge,
    isContinuationSlide,
    runningTitle,
  } = params;
  const contentLeft = marginX;
  const contentRight = W - marginX;
  const contentWidth = contentRight - contentLeft;

  ctx.save();
  ctx.textBaseline = 'alphabetic';

  if (isContinuationSlide) {
    // Quiet single-line running header for slides 2..N
    const baselineY = marginTop + 22;
    ctx.font = `600 16px ${FONT_SANS}`;
    ctx.fillStyle = palette.accent;
    ctx.textAlign = 'right';
    setTracking(ctx, '2px');
    const badgeW = slideBadge ? ctx.measureText(slideBadge).width : 0;
    if (slideBadge) {
      ctx.fillText(slideBadge, contentRight, baselineY);
    }

    const label = toCurlyQuotes(runningTitle || kickerText).toUpperCase();
    const maxW = Math.max(160, contentWidth - badgeW - 32);
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.fillStyle = palette.muted;
    ctx.textAlign = 'left';
    setTracking(ctx, '2px');
    let safeLabel = label;
    if (ctx.measureText(safeLabel).width > maxW) {
      while (safeLabel.length > 6 && ctx.measureText(`${safeLabel}…`).width > maxW) {
        safeLabel = safeLabel.slice(0, -1).trimEnd();
      }
      safeLabel = `${safeLabel}…`;
    }
    ctx.fillText(safeLabel, contentLeft, baselineY);

    const ruleY = baselineY + 20;
    ctx.strokeStyle = palette.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(contentLeft, ruleY + 0.5);
    ctx.lineTo(contentRight, ruleY + 0.5);
    ctx.stroke();

    setTracking(ctx, '0px');
    ctx.restore();
    return ruleY + 34;
  }

  if (template === 'editorial') {
    // Top-left circular Dār al-Waḥī calligraphy medallion
    const r = 46;
    drawCalligraphyMedallion(ctx, logoStamp, contentLeft + r, marginTop + r, r, palette, true);

    // Subtle right-aligned category + optional slide badge
    const rightMeta = slideBadge ? `${kickerText}  ·  ${slideBadge}` : kickerText;
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.fillStyle = palette.muted;
    ctx.textAlign = 'right';
    setTracking(ctx, '2.2px');
    const maxMetaW = contentWidth - r * 2 - 36;
    let safeMeta = rightMeta;
    if (ctx.measureText(safeMeta).width > maxMetaW) {
      while (safeMeta.length > 6 && ctx.measureText(`${safeMeta}…`).width > maxMetaW) {
        safeMeta = safeMeta.slice(0, -1).trimEnd();
      }
      safeMeta = `${safeMeta}…`;
    }
    ctx.fillText(safeMeta, contentRight, marginTop + r + 6);

    setTracking(ctx, '0px');
    ctx.restore();
    return marginTop + r * 2 + 34;
  }

  if (template === 'modern') {
    // Top rhythm bars sit at top-right; put quiet kicker on top-left
    const baselineY = marginTop + 24;
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.fillStyle = palette.accent;
    ctx.textAlign = 'left';
    setTracking(ctx, '2.4px');
    const meta = slideBadge ? `${kickerText}  ·  ${slideBadge}` : kickerText;
    ctx.fillText(meta, contentLeft, baselineY);

    setTracking(ctx, '0px');
    ctx.restore();
    return marginTop + 98;
  }

  // Classical Plate: centered kicker + small hairline
  const baselineY = marginTop + 18;
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillStyle = palette.accent;
  ctx.textAlign = 'center';
  setTracking(ctx, '2.8px');
  const meta = slideBadge ? `${kickerText}  ·  ${slideBadge}` : kickerText;
  ctx.fillText(meta, W / 2, baselineY);

  const ruleY = baselineY + 22;
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 44, ruleY + 0.5);
  ctx.lineTo(W / 2 + 44, ruleY + 0.5);
  ctx.stroke();

  setTracking(ctx, '0px');
  ctx.restore();
  return ruleY + 34;
}

/**
 * Prepares normalized active Arabic & English strings respecting languageMode.
 */
function resolveActiveText(doc: PrintCardDocument, languageMode: CardLanguageMode) {
  const rawArabic = normalizeCardText(doc.arabicText);
  const rawEnglishClean = normalizeCardText(doc.englishText).replace(/^[“"']+|[”"']+$/g, '');

  const hasAnyArabic = rawArabic.length > 0;
  const hasAnyEnglish = rawEnglishClean.length > 0;

  let showArabic = hasAnyArabic;
  let showEnglish = hasAnyEnglish;

  if (languageMode === 'english' && hasAnyEnglish) showArabic = false;
  if (languageMode === 'arabic' && hasAnyArabic) showEnglish = false;

  return {
    arabic: showArabic ? rawArabic : '',
    english: showEnglish ? rawEnglishClean : '',
    title: doc.title ? toCurlyQuotes(doc.title.trim()) : '',
    showArabic,
    showEnglish,
  };
}

/**
 * Builds an ordered list of flow lines (Arabic paragraphs -> hairline divider -> English paragraphs)
 * for Auto-Height Sheets and Multi-Slide Carousels at locked, comfortable reading sizes.
 */
function buildReadingFlow(
  ctx: CanvasRenderingContext2D,
  params: {
    arabic: string;
    english: string;
    maxWidth: number;
    isPoetry: boolean;
    arabicFontSize: number;
    englishFontSize: number;
    englishFirst: boolean;
  }
): {
  items: FlowLineItem[];
  arabicBlock: MeasuredTextBlock;
  englishBlock: MeasuredTextBlock;
} {
  const { arabic, english, maxWidth, isPoetry, arabicFontSize, englishFontSize, englishFirst } =
    params;

  const arabicFont = `400 ${arabicFontSize}px ${FONT_ARABIC}`;
  const englishFont = `400 ${englishFontSize}px ${FONT_SERIF}`;

  const arabicBlock = measureParagraphBlock(
    ctx,
    arabic,
    maxWidth,
    arabicFont,
    arabicFontSize,
    1.96,
    isPoetry ? 0.52 : 0.48,
    'rtl'
  );

  const englishBlock = measureParagraphBlock(
    ctx,
    english,
    maxWidth,
    englishFont,
    englishFontSize,
    isPoetry ? 1.54 : 1.52,
    isPoetry ? 0.52 : 0.65,
    'ltr'
  );

  const toItems = (block: MeasuredTextBlock, kind: 'arabic' | 'english'): FlowLineItem[] => {
    const out: FlowLineItem[] = [];
    block.paragraphs.forEach((para, pIdx) => {
      para.lines.forEach((line, lIdx) => {
        out.push({
          kind,
          text: line,
          paragraphStart: lIdx === 0 && pIdx > 0,
          height: block.lineHeight,
          gapBefore: lIdx === 0 && pIdx > 0 ? block.paragraphGap : 0,
        });
      });
    });
    return out;
  };

  const arItems = toItems(arabicBlock, 'arabic');
  const enItems = toItems(englishBlock, 'english');

  if (enItems.length > 0) {
    enItems[0].isFirstQuoteLine = true;
    enItems[enItems.length - 1].isLastQuoteLine = true;
  }

  const items: FlowLineItem[] = [];
  const firstGroup = englishFirst ? enItems : arItems;
  const secondGroup = englishFirst ? arItems : enItems;

  items.push(...firstGroup);
  if (firstGroup.length > 0 && secondGroup.length > 0) {
    items.push({
      kind: 'divider',
      paragraphStart: false,
      height: 44,
      gapBefore: 0,
    });
  }
  items.push(...secondGroup);

  return { items, arabicBlock, englishBlock };
}

/**
 * Paints a slice of FlowLineItems cleanly at locked editorial sizes.
 */
function paintFlowItems(
  ctx: CanvasRenderingContext2D,
  items: FlowLineItem[],
  params: {
    leftX: number;
    width: number;
    startY: number;
    template: CardTemplateId;
    palette: CardPalette;
    arabicFontSize: number;
    englishFontSize: number;
    arabicLineHeight: number;
    englishLineHeight: number;
    showEditorialQuotes: boolean;
  }
): number {
  const {
    leftX,
    width,
    startY,
    template,
    palette,
    arabicFontSize,
    englishFontSize,
    arabicLineHeight,
    englishLineHeight,
    showEditorialQuotes,
  } = params;

  const isCentered = template === 'classical';
  const centerX = leftX + width / 2;
  const rightX = leftX + width;

  const arabicFont = `400 ${arabicFontSize}px ${FONT_ARABIC}`;
  const englishFont = `400 ${englishFontSize}px ${FONT_SERIF}`;

  let y = startY;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (i > 0 && item.gapBefore > 0) {
      y += item.gapBefore;
    }

    if (item.kind === 'divider') {
      const ruleY = y + Math.round(item.height / 2);
      ctx.save();
      ctx.strokeStyle = palette.rule;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (isCentered) {
        ctx.moveTo(centerX - 42, ruleY + 0.5);
        ctx.lineTo(centerX + 42, ruleY + 0.5);
      } else {
        ctx.moveTo(leftX, ruleY + 0.5);
        ctx.lineTo(leftX + 110, ruleY + 0.5);
      }
      ctx.stroke();
      ctx.restore();
      y += item.height;
      continue;
    }

    if (item.kind === 'arabic' && item.text) {
      ctx.save();
      ctx.font = arabicFont;
      ctx.fillStyle = palette.arabicInk;
      ctx.textAlign = isCentered ? 'center' : 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.direction = 'rtl';
      setTracking(ctx, '0px');
      const baseline = y + Math.round(arabicLineHeight * 0.68);
      ctx.fillText(item.text, isCentered ? centerX : rightX, baseline);
      ctx.restore();
      y += item.height;
      continue;
    }

    if (item.kind === 'english' && item.text) {
      ctx.save();
      ctx.font = englishFont;
      ctx.fillStyle = palette.ink;
      ctx.textAlign = isCentered ? 'center' : 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.direction = 'ltr';
      setTracking(ctx, '0px');

      const baseline = y + Math.round(englishLineHeight * 0.76);
      const drawX = isCentered ? centerX : leftX;

      if (showEditorialQuotes && item.isFirstQuoteLine && !isCentered) {
        // Tuck small ochre-gold opening quote cleanly in the left gutter (Dār as-Saʿādah Image 1)
        drawEditorialQuoteGlyph(
          ctx,
          '“',
          leftX - Math.round(englishFontSize * 0.88),
          baseline + 2,
          englishFontSize,
          palette.accent
        );
      }

      ctx.fillText(item.text, drawX, baseline);

      if (showEditorialQuotes && item.isLastQuoteLine && !isCentered) {
        const lineW = ctx.measureText(item.text).width;
        if (lineW + englishFontSize * 0.9 < width) {
          drawEditorialQuoteGlyph(
            ctx,
            '”',
            leftX + lineW + 8,
            baseline + 2,
            englishFontSize,
            palette.accent
          );
        }
      }

      ctx.restore();
      y += item.height;
    }
  }

  return y;
}

/**
 * Helper to paint a MeasuredTextBlock cleanly.
 */
function paintMeasuredBlock(
  ctx: CanvasRenderingContext2D,
  block: MeasuredTextBlock,
  params: {
    x: number;
    topY: number;
    font: string;
    color: string;
    align: CanvasTextAlign;
    direction: 'ltr' | 'rtl';
    baselineOffsetRatio: number;
  }
): number {
  if (block.paragraphs.length === 0) return params.topY;
  ctx.save();
  ctx.font = params.font;
  ctx.fillStyle = params.color;
  ctx.textAlign = params.align;
  ctx.textBaseline = 'alphabetic';
  ctx.direction = params.direction;
  setTracking(ctx, '0px');

  let y = params.topY + Math.round(block.lineHeight * params.baselineOffsetRatio);
  for (let pIdx = 0; pIdx < block.paragraphs.length; pIdx++) {
    const para = block.paragraphs[pIdx];
    for (const line of para.lines) {
      ctx.fillText(line, params.x, y);
      y += block.lineHeight;
    }
    if (pIdx < block.paragraphs.length - 1) {
      y += block.paragraphGap;
    }
  }
  ctx.restore();
  return params.topY + block.totalHeight;
}

/**
 * Computes the complete Carousel Slide Deck plan so both live preview and batch ZIP export share identical pagination.
 */
function computeCarouselDeck(
  ctx: CanvasRenderingContext2D,
  params: {
    doc: PrintCardDocument;
    options: PrintCardOptions;
    scanImg: HTMLImageElement | null;
    W: number;
    H: number;
  }
): {
  slides: CarouselSlidePlan[];
  titleBlock: MeasuredTextBlock;
  introBlock: MeasuredTextBlock;
  arabicFontSize: number;
  englishFontSize: number;
  arabicLineHeight: number;
  englishLineHeight: number;
  marginX: number;
  marginTop: number;
  marginBottom: number;
} {
  const { doc, options, scanImg, W, H } = params;
  const template = options.template;
  const isCentered = template === 'classical';

  const marginX = 94;
  const marginTop = 64;
  const marginBottom = 64;
  const contentWidth = W - marginX * 2;
  const textWidth = isCentered ? Math.round(contentWidth * 0.92) : contentWidth;

  const { arabic, english, title } = resolveActiveText(doc, options.languageMode);

  const arabicFontSize = H >= 1300 ? 40 : 36;
  const englishFontSize = H >= 1300 ? 29 : 26;
  const titleFontSize = H >= 1300 ? 40 : 35;
  const introFontSize = 23;

  const titleBlock = measureParagraphBlock(
    ctx,
    title,
    textWidth,
    `700 ${titleFontSize}px ${FONT_SERIF}`,
    titleFontSize,
    1.24,
    0.35,
    'ltr'
  );

  const introText = template !== 'classical' ? buildAttributionIntro(doc) : '';
  const introBlock = measureParagraphBlock(
    ctx,
    introText,
    textWidth,
    `400 ${introFontSize}px ${FONT_SERIF}`,
    introFontSize,
    1.36,
    0.3,
    'ltr'
  );

  const { items, arabicBlock, englishBlock } = buildReadingFlow(ctx, {
    arabic,
    english,
    maxWidth: textWidth,
    isPoetry: !!doc.isPoetry,
    arabicFontSize,
    englishFontSize,
    englishFirst: template === 'editorial' && !doc.isPoetry && Boolean(title),
  });

  const colophonHeight = measureColophon(ctx, doc, contentWidth, template, '9 / 9').height;
  const slide1HeaderH = template === 'editorial' ? 126 : template === 'modern' ? 98 : 74;
  const contHeaderH = 76;

  const slides: CarouselSlidePlan[] = [];

  // Dedicated Slide 1 Archival Scan Cover Plate whenever a manuscript scan is included with text
  const hasScan = Boolean(scanImg && options.includeImage);
  if (hasScan) {
    slides.push({
      slideNumber: 1,
      totalSlides: 1,
      kind: 'cover_scan',
      includeTitle: titleBlock.totalLines > 0,
      includeAttributionIntro: introBlock.totalLines > 0,
      includeScan: true,
      includeFooter: items.length === 0,
      items: [],
    });
  }

  let cursor = 0;
  let isFirstTextSlide = !hasScan;

  while (cursor < items.length || slides.length === 0) {
    const headerH = isFirstTextSlide ? slide1HeaderH : contHeaderH;
    const titleExtra =
      isFirstTextSlide && titleBlock.totalLines > 0 ? titleBlock.totalHeight + 24 : 0;
    const introExtra =
      isFirstTextSlide && introBlock.totalLines > 0 ? introBlock.totalHeight + 18 : 0;

    // Reserve bottom room (for continuation marker or full colophon if this ends up being last slide)
    const maxBodyWithColophon =
      H - marginTop - marginBottom - headerH - titleExtra - introExtra - colophonHeight - 36;
    const maxBodyWithoutColophon =
      H - marginTop - marginBottom - headerH - titleExtra - introExtra - 56;

    // Check if ALL remaining items fit with the full colophon on this slide
    let remainingTotalH = 0;
    for (let i = cursor; i < items.length; i++) {
      remainingTotalH += items[i].height + (i > cursor ? items[i].gapBefore : 0);
    }

    if (remainingTotalH <= maxBodyWithColophon) {
      slides.push({
        slideNumber: slides.length + 1,
        totalSlides: 1,
        kind: 'content',
        includeTitle: isFirstTextSlide && titleBlock.totalLines > 0,
        includeAttributionIntro: isFirstTextSlide && introBlock.totalLines > 0,
        includeScan: false,
        includeFooter: true,
        items: items.slice(cursor),
      });
      cursor = items.length;
      break;
    }

    // Otherwise pack lines up to maxBodyWithoutColophon without splitting cleanly into tiny orphans
    const slice: FlowLineItem[] = [];
    let usedH = 0;

    while (cursor < items.length) {
      const next = items[cursor];
      const added = next.height + (slice.length > 0 ? next.gapBefore : 0);

      // Avoid starting a slide with a dangling hairline divider
      if (slice.length === 0 && next.kind === 'divider') {
        cursor++;
        continue;
      }

      if (slice.length > 0 && usedH + added > maxBodyWithoutColophon) {
        break;
      }

      slice.push(next);
      usedH += added;
      cursor++;
    }

    // Remove trailing divider at the bottom of a slide
    while (slice.length > 1 && slice[slice.length - 1].kind === 'divider') {
      slice.pop();
    }

    slides.push({
      slideNumber: slides.length + 1,
      totalSlides: 1,
      kind: 'content',
      includeTitle: isFirstTextSlide && titleBlock.totalLines > 0,
      includeAttributionIntro: isFirstTextSlide && introBlock.totalLines > 0,
      includeScan: false,
      includeFooter: false,
      items: slice,
    });

    isFirstTextSlide = false;
    if (slides.length >= 20) break; // safety guard
  }

  // Ensure the final slide always carries the full colophon
  if (slides.length > 0) {
    slides[slides.length - 1].includeFooter = true;
  }

  const total = slides.length;
  slides.forEach((s, idx) => {
    s.slideNumber = idx + 1;
    s.totalSlides = total;
  });

  return {
    slides,
    titleBlock,
    introBlock,
    arabicFontSize,
    englishFontSize,
    arabicLineHeight: arabicBlock.lineHeight,
    englishLineHeight: englishBlock.lineHeight,
    marginX,
    marginTop,
    marginBottom,
  };
}

/**
 * Main unified render entry point supporting:
 * 1. Auto-Height Sheet ('auto') — 1080px wide, dynamic exact height, zero clipping, natural-ratio scans
 * 2. Multi-Slide Carousel ('carousel_portrait' / 'carousel_square') — clean paginated deck
 * 3. Fixed Single-Card Ratios ('portrait', 'square', 'story', 'landscape') — adaptive fit-to-box
 */
export async function renderPrintCard(
  doc: PrintCardDocument,
  options: PrintCardOptions,
  targetCanvas?: HTMLCanvasElement,
  slideIndex = 0
): Promise<{ canvas: HTMLCanvasElement; meta: RenderLayoutMeta }> {
  await ensurePrintFontsReady();

  const formatCfg = CARD_FORMATS[options.format] || CARD_FORMATS.auto;
  const palette = CARD_PALETTES[options.palette] || CARD_PALETTES.midnight_amber;
  const template = options.template || 'editorial';

  const [scanImg, logoStamp, watermarkStamp] = await Promise.all([
    options.includeImage && doc.manuscriptImageUrl
      ? loadCardImage(doc.manuscriptImageUrl)
      : Promise.resolve(null),
    getTintedCalligraphyStamp(palette.logoTint),
    template === 'editorial'
      ? getTintedCalligraphyStamp(palette.watermarkColor)
      : Promise.resolve(null),
  ]);

  const canvas = targetCanvas || document.createElement('canvas');

  // =========================================================================
  // PIPELINE 1: AUTO-HEIGHT PRINT SHEET (Telegram / Long-Form / Full Scan)
  // =========================================================================
  if (formatCfg.isAutoHeight) {
    const W = formatCfg.width; // 1080
    const marginX = 94;
    const marginTop = 64;
    const marginBottom = 72;
    const contentLeft = marginX;
    const contentRight = W - marginX;
    const contentWidth = contentRight - contentLeft;
    const isCentered = template === 'classical';
    const textWidth = isCentered ? Math.round(contentWidth * 0.92) : contentWidth;

    const { arabic, english, title } = resolveActiveText(doc, options.languageMode);

    // Measure everything first using a temporary sizing setup on canvas
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height < 400) canvas.height = 1350;
    const measureCtx = canvas.getContext('2d');
    if (!measureCtx) throw new Error('Could not acquire 2D canvas context');

    const arabicFontSize = 42;
    const englishFontSize = 30;
    const titleFontSize = 44;
    const introFontSize = 24;

    const titleBlock = measureParagraphBlock(
      measureCtx,
      title,
      textWidth,
      `700 ${titleFontSize}px ${FONT_SERIF}`,
      titleFontSize,
      1.22,
      0.35,
      'ltr'
    );

    const introText = template !== 'classical' ? buildAttributionIntro(doc) : '';
    const introBlock = measureParagraphBlock(
      measureCtx,
      introText,
      textWidth,
      `400 ${introFontSize}px ${FONT_SERIF}`,
      introFontSize,
      1.36,
      0.3,
      'ltr'
    );

    const { items, arabicBlock, englishBlock } = buildReadingFlow(measureCtx, {
      arabic,
      english,
      maxWidth: textWidth,
      isPoetry: !!doc.isPoetry,
      arabicFontSize,
      englishFontSize,
      englishFirst: template === 'editorial' && !doc.isPoetry && Boolean(title),
    });

    const scanHeight =
      scanImg && options.includeImage
        ? computeNaturalScanHeight(scanImg, contentWidth, 1400)
        : 0;
    const scanGap = scanHeight > 0 ? 44 : 0;

    const headerHeight = template === 'editorial' ? 126 : template === 'modern' ? 98 : 74;
    const titleH = titleBlock.totalLines > 0 ? titleBlock.totalHeight + 24 : 0;
    const introH = introBlock.totalLines > 0 ? introBlock.totalHeight + 22 : 0;

    let flowHeight = 0;
    items.forEach((it, idx) => {
      flowHeight += it.height + (idx > 0 ? it.gapBefore : 0);
    });

    const colophonPlan = measureColophon(measureCtx, doc, contentWidth, template);
    const bodyBottomGap = 52;

    const naturalH =
      marginTop +
      headerHeight +
      introH +
      titleH +
      scanHeight +
      scanGap +
      flowHeight +
      bodyBottomGap +
      colophonPlan.height +
      marginBottom;

    const maxAutoHeight = 6400;
    const H = Math.min(maxAutoHeight, Math.max(1080, Math.round(naturalH)));
    const didClamp = naturalH > maxAutoHeight;

    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    paintAtmosphericSurface(ctx, W, H, palette, template, watermarkStamp);

    const kickerText = toCurlyQuotes(doc.kicker || 'Dār al-Waḥī').toUpperCase();
    let cursorY = paintHeaderChrome(ctx, {
      W,
      marginX,
      marginTop,
      template,
      palette,
      logoStamp,
      kickerText,
    });

    const totalBodyBlockH = introH + titleH + scanHeight + scanGap + flowHeight;
    const footerTopY = H - marginBottom - colophonPlan.height;
    const availableCenterZone = footerTopY - bodyBottomGap - cursorY;

    if (availableCenterZone > totalBodyBlockH + 20) {
      cursorY += Math.round((availableCenterZone - totalBodyBlockH) * 0.44);
    }

    const alignX = isCentered ? W / 2 : contentLeft;
    const alignMode: CanvasTextAlign = isCentered ? 'center' : 'left';

    // In Dār as-Saʿādah (Image 1), attribution intro sits right above the bold lead-in/title;
    // in Editorial Haze (Image 3), bold headline sits first and attribution intro right underneath.
    if (template === 'editorial') {
      if (introBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, introBlock, {
          x: alignX,
          topY: cursorY,
          font: `400 ${introFontSize}px ${FONT_SERIF}`,
          color: palette.attribution,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.76,
        });
        cursorY += 22;
      }
      if (titleBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, titleBlock, {
          x: alignX,
          topY: cursorY,
          font: `700 ${titleFontSize}px ${FONT_SERIF}`,
          color: palette.titleInk,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.78,
        });
        cursorY += 24;
      }
    } else {
      if (titleBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, titleBlock, {
          x: alignX,
          topY: cursorY,
          font: `700 ${titleFontSize}px ${FONT_SERIF}`,
          color: palette.titleInk,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.78,
        });
        cursorY += 22;
      }
      if (introBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, introBlock, {
          x: alignX,
          topY: cursorY,
          font: `400 ${introFontSize}px ${FONT_SERIF}`,
          color: palette.attribution,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.76,
        });
        cursorY += 24;
      }
    }

    if (scanImg && options.includeImage && scanHeight > 0) {
      drawArchivalScan(ctx, scanImg, contentLeft, cursorY, contentWidth, scanHeight, palette);
      cursorY += scanHeight + scanGap;
    }

    paintFlowItems(ctx, items, {
      leftX: isCentered ? Math.round((W - textWidth) / 2) : contentLeft,
      width: textWidth,
      startY: cursorY,
      template,
      palette,
      arabicFontSize,
      englishFontSize,
      arabicLineHeight: arabicBlock.lineHeight,
      englishLineHeight: englishBlock.lineHeight,
      showEditorialQuotes: template !== 'classical' && !doc.isPoetry,
    });

    paintColophon(ctx, colophonPlan, {
      leftX: contentLeft,
      rightX: contentRight,
      centerX: W / 2,
      topY: footerTopY,
      template,
      palette,
      logoStamp,
    });

    return {
      canvas,
      meta: {
        didClamp,
        fontScale: 1,
        width: W,
        height: H,
        slideCount: 1,
        activeSlideIndex: 0,
        recommendedFormat: didClamp ? 'carousel_portrait' : undefined,
      },
    };
  }

  // =========================================================================
  // PIPELINE 2: MULTI-SLIDE CAROUSEL (4:5 or 1:1 Auto-Paginated Deck)
  // =========================================================================
  if (formatCfg.isCarousel) {
    const W = formatCfg.width;
    const H = formatCfg.height;
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');

    const deck = computeCarouselDeck(ctx, { doc, options, scanImg, W, H });
    const clampedIdx = Math.max(0, Math.min(slideIndex, deck.slides.length - 1));
    const slide = deck.slides[clampedIdx];
    const slideBadge = `${slide.slideNumber} / ${slide.totalSlides}`;

    paintAtmosphericSurface(ctx, W, H, palette, template, watermarkStamp);

    const contentLeft = deck.marginX;
    const contentRight = W - deck.marginX;
    const contentWidth = contentRight - contentLeft;
    const isCentered = template === 'classical';
    const textWidth = isCentered ? Math.round(contentWidth * 0.92) : contentWidth;

    const kickerText = toCurlyQuotes(doc.kicker || 'Dār al-Waḥī').toUpperCase();
    let cursorY = paintHeaderChrome(ctx, {
      W,
      marginX: deck.marginX,
      marginTop: deck.marginTop,
      template,
      palette,
      logoStamp,
      kickerText,
      slideBadge,
      isContinuationSlide: slide.slideNumber > 1,
      runningTitle: doc.title || doc.attribution || doc.kicker,
    });

    const alignX = isCentered ? W / 2 : contentLeft;
    const alignMode: CanvasTextAlign = isCentered ? 'center' : 'left';

    if (slide.kind === 'cover_scan' && scanImg) {
      // Dedicated Archival Manuscript Cover Plate (Slide 1)
      if (slide.includeTitle && deck.titleBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, deck.titleBlock, {
          x: alignX,
          topY: cursorY,
          font: `700 ${deck.titleBlock.fontSize}px ${FONT_SERIF}`,
          color: palette.titleInk,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.78,
        });
        cursorY += 16;
      }

      if (slide.includeAttributionIntro && deck.introBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, deck.introBlock, {
          x: alignX,
          topY: cursorY,
          font: `400 ${deck.introBlock.fontSize}px ${FONT_SERIF}`,
          color: palette.attribution,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.76,
        });
        cursorY += 26;
      }

      const footerReserve = slide.includeFooter
        ? measureColophon(ctx, doc, contentWidth, template, slideBadge).height + 32
        : 64;
      const scanAvailH = Math.max(240, H - deck.marginBottom - footerReserve - cursorY);

      drawArchivalScan(ctx, scanImg, contentLeft, cursorY, contentWidth, scanAvailH, palette);

      if (slide.includeFooter) {
        const colophon = measureColophon(ctx, doc, contentWidth, template, slideBadge);
        paintColophon(ctx, colophon, {
          leftX: contentLeft,
          rightX: contentRight,
          centerX: W / 2,
          topY: H - deck.marginBottom - colophon.height,
          template,
          palette,
          logoStamp,
        });
      } else {
        paintSlideContinuationFooter(ctx, {
          leftX: contentLeft,
          rightX: contentRight,
          bottomY: H - deck.marginBottom,
          palette,
          brand: doc.brandHeader || 'Dār al-Waḥī',
          hint: 'Swipe for text & translation →',
        });
      }
    } else {
      // Paginated Text Slide
      if (slide.includeTitle && deck.titleBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, deck.titleBlock, {
          x: alignX,
          topY: cursorY,
          font: `700 ${deck.titleBlock.fontSize}px ${FONT_SERIF}`,
          color: palette.titleInk,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.78,
        });
        cursorY += 20;
      }

      if (slide.includeAttributionIntro && deck.introBlock.totalLines > 0) {
        cursorY = paintMeasuredBlock(ctx, deck.introBlock, {
          x: alignX,
          topY: cursorY,
          font: `400 ${deck.introBlock.fontSize}px ${FONT_SERIF}`,
          color: palette.attribution,
          align: alignMode,
          direction: 'ltr',
          baselineOffsetRatio: 0.76,
        });
        cursorY += 20;
      }

      const colophon = slide.includeFooter
        ? measureColophon(ctx, doc, contentWidth, template, slideBadge)
        : null;
      const bottomLimit = colophon ? H - deck.marginBottom - colophon.height - 32 : H - deck.marginBottom - 56;

      let sliceH = 0;
      slide.items.forEach((it, idx) => {
        sliceH += it.height + (idx > 0 ? it.gapBefore : 0);
      });
      const slack = Math.max(0, bottomLimit - cursorY - sliceH);
      const startY = cursorY + Math.round(slack * (slide.slideNumber === 1 ? 0.36 : 0.25));

      paintFlowItems(ctx, slide.items, {
        leftX: isCentered ? Math.round((W - textWidth) / 2) : contentLeft,
        width: textWidth,
        startY,
        template,
        palette,
        arabicFontSize: deck.arabicFontSize,
        englishFontSize: deck.englishFontSize,
        arabicLineHeight: deck.arabicLineHeight,
        englishLineHeight: deck.englishLineHeight,
        showEditorialQuotes: template !== 'classical' && !doc.isPoetry,
      });

      if (colophon) {
        paintColophon(ctx, colophon, {
          leftX: contentLeft,
          rightX: contentRight,
          centerX: W / 2,
          topY: H - deck.marginBottom - colophon.height,
          template,
          palette,
          logoStamp,
        });
      } else {
        paintSlideContinuationFooter(ctx, {
          leftX: contentLeft,
          rightX: contentRight,
          bottomY: H - deck.marginBottom,
          palette,
          brand: doc.brandHeader || 'Dār al-Waḥī',
          hint: `Continued (${slide.slideNumber + 1} / ${slide.totalSlides}) →`,
        });
      }
    }

    return {
      canvas,
      meta: {
        didClamp: false,
        fontScale: 1,
        width: W,
        height: H,
        slideCount: deck.slides.length,
        activeSlideIndex: clampedIdx,
      },
    };
  }

  // =========================================================================
  // PIPELINE 3: FIXED SINGLE-CARD RATIOS (4:5, 1:1, 9:16, 16:9)
  // =========================================================================
  const W = formatCfg.width;
  const H = formatCfg.height;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not acquire 2D canvas context');

  paintAtmosphericSurface(ctx, W, H, palette, template, watermarkStamp);

  const isStory = options.format === 'story';
  const isLandscape = options.format === 'landscape';
  const isCentered = template === 'classical';

  const marginX = isLandscape ? 116 : isStory ? 88 : 90;
  const marginTop = isStory ? 112 : isLandscape ? 60 : 62;
  const marginBottom = isStory ? 108 : isLandscape ? 58 : 62;
  const contentLeft = marginX;
  const contentRight = W - marginX;
  const contentWidth = contentRight - contentLeft;

  const kickerText = toCurlyQuotes(doc.kicker || 'Dār al-Waḥī').toUpperCase();
  const bodyTopY = paintHeaderChrome(ctx, {
    W,
    marginX,
    marginTop,
    template,
    palette,
    logoStamp,
    kickerText,
  });

  const colophon = measureColophon(ctx, doc, contentWidth, template);
  const footerTopY = H - marginBottom - colophon.height;
  const bodyBottomY = footerTopY - (isStory ? 40 : 28);
  const availableBodyH = Math.max(120, bodyBottomY - bodyTopY);

  const { arabic, english, title, showArabic, showEnglish } = resolveActiveText(
    doc,
    options.languageMode
  );
  const introText = template !== 'classical' ? buildAttributionIntro(doc) : '';

  const useDualPane = isLandscape && Boolean(scanImg && options.includeImage);
  let didClamp = false;
  let finalScale = 1;

  if (useDualPane && scanImg) {
    // Echoing Sharḥ as-Sunnah thumbnail composition: crisp framed scan on the right, editorial text on left
    const scanColW = Math.round(contentWidth * 0.36);
    const colGap = 64;
    const textColW = contentWidth - scanColW - colGap;
    const scanColX = contentRight - scanColW;

    drawArchivalScan(ctx, scanImg, scanColX, bodyTopY, scanColW, availableBodyH, palette);

    const solved = solveFixedBox(ctx, {
      title,
      introText,
      arabic,
      english,
      maxWidth: textColW,
      availableHeight: availableBodyH,
      isPoetry: !!doc.isPoetry,
      hasBoth: showArabic && showEnglish,
      isStory,
      isDualPane: true,
    });
    didClamp = solved.didClamp;
    finalScale = solved.fontScale;

    const startY = bodyTopY + Math.max(0, Math.round((availableBodyH - solved.totalHeight) * 0.45));
    paintFixedSolution(ctx, solved, {
      leftX: contentLeft,
      width: textColW,
      startY,
      template,
      palette,
      isPoetry: !!doc.isPoetry,
    });
  } else {
    let textTop = bodyTopY;
    let textAvailH = availableBodyH;

    if (scanImg && options.includeImage) {
      const totalChars = arabic.length + english.length;
      const ratio = isStory ? (totalChars > 500 ? 0.24 : 0.34) : totalChars > 380 ? 0.24 : 0.34;
      const scanH = Math.max(140, Math.round(availableBodyH * ratio));
      drawArchivalScan(ctx, scanImg, contentLeft, textTop, contentWidth, scanH, palette);
      textTop += scanH + 26;
      textAvailH = Math.max(100, bodyBottomY - textTop);
    }

    const effectiveWidth = isCentered ? Math.round(contentWidth * 0.92) : contentWidth;
    const solved = solveFixedBox(ctx, {
      title,
      introText,
      arabic,
      english,
      maxWidth: effectiveWidth,
      availableHeight: textAvailH,
      isPoetry: !!doc.isPoetry,
      hasBoth: showArabic && showEnglish,
      isStory,
      isDualPane: false,
    });
    didClamp = solved.didClamp;
    finalScale = solved.fontScale;

    const optical = isStory || options.format === 'portrait' ? 0.44 : 0.48;
    const startY = textTop + Math.max(0, Math.round((textAvailH - solved.totalHeight) * optical));
    paintFixedSolution(ctx, solved, {
      leftX: isCentered ? Math.round((W - effectiveWidth) / 2) : contentLeft,
      width: effectiveWidth,
      startY,
      template,
      palette,
      isPoetry: !!doc.isPoetry,
    });
  }

  paintColophon(ctx, colophon, {
    leftX: contentLeft,
    rightX: contentRight,
    centerX: W / 2,
    topY: footerTopY,
    template,
    palette,
    logoStamp,
  });

  return {
    canvas,
    meta: {
      didClamp,
      fontScale: finalScale,
      width: W,
      height: H,
      slideCount: 1,
      activeSlideIndex: 0,
      recommendedFormat: didClamp ? 'auto' : undefined,
    },
  };
}

function paintSlideContinuationFooter(
  ctx: CanvasRenderingContext2D,
  params: {
    leftX: number;
    rightX: number;
    bottomY: number;
    palette: CardPalette;
    brand: string;
    hint: string;
  }
): void {
  const { leftX, rightX, bottomY, palette, brand, hint } = params;
  ctx.save();
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillStyle = palette.muted;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  setTracking(ctx, '1.8px');
  ctx.fillText(brand.toUpperCase(), leftX, bottomY);

  ctx.fillStyle = palette.accent;
  ctx.textAlign = 'right';
  setTracking(ctx, '0.8px');
  ctx.fillText(hint, rightX, bottomY);
  setTracking(ctx, '0px');
  ctx.restore();
}

interface FixedSolution {
  introBlock: MeasuredTextBlock;
  titleBlock: MeasuredTextBlock;
  arabicBlock: MeasuredTextBlock;
  englishBlock: MeasuredTextBlock;
  introGap: number;
  titleGap: number;
  dividerGap: number;
  totalHeight: number;
  fontScale: number;
  didClamp: boolean;
}

function solveFixedBox(
  ctx: CanvasRenderingContext2D,
  params: {
    title: string;
    introText: string;
    arabic: string;
    english: string;
    maxWidth: number;
    availableHeight: number;
    isPoetry: boolean;
    hasBoth: boolean;
    isStory: boolean;
    isDualPane: boolean;
  }
): FixedSolution {
  const {
    title,
    introText,
    arabic,
    english,
    maxWidth,
    availableHeight,
    isPoetry,
    hasBoth,
    isStory,
    isDualPane,
  } = params;

  const baseIntro = isDualPane ? 22 : isStory ? 25 : 23;
  const baseTitle = isDualPane ? 36 : isStory ? 44 : 38;
  const baseArabic = isDualPane
    ? 36
    : hasBoth
      ? isStory
        ? 46
        : 42
      : isStory
        ? 54
        : 48;
  const baseEnglish = isDualPane
    ? 27
    : hasBoth
      ? isStory
        ? 32
        : 29
      : isStory
        ? 38
        : 35;

  const minScale = 0.62;

  const measureAt = (scale: number): FixedSolution => {
    const introSize = Math.max(18, Math.round(baseIntro * scale));
    const titleSize = Math.max(24, Math.round(baseTitle * scale));
    const arabicSize = Math.max(24, Math.round(baseArabic * scale));
    const englishSize = Math.max(20, Math.round(baseEnglish * scale));

    const introBlock = measureParagraphBlock(
      ctx,
      introText,
      maxWidth,
      `400 ${introSize}px ${FONT_SERIF}`,
      introSize,
      1.35,
      0.3,
      'ltr'
    );
    const titleBlock = measureParagraphBlock(
      ctx,
      title,
      maxWidth,
      `700 ${titleSize}px ${FONT_SERIF}`,
      titleSize,
      1.22,
      0.35,
      'ltr'
    );
    const arabicBlock = measureParagraphBlock(
      ctx,
      arabic,
      maxWidth,
      `400 ${arabicSize}px ${FONT_ARABIC}`,
      arabicSize,
      1.96,
      isPoetry ? 0.52 : 0.48,
      'rtl'
    );
    const englishBlock = measureParagraphBlock(
      ctx,
      english,
      maxWidth,
      `400 ${englishSize}px ${FONT_SERIF}`,
      englishSize,
      isPoetry ? 1.52 : 1.5,
      isPoetry ? 0.52 : 0.62,
      'ltr'
    );

    const introGap = introBlock.totalLines > 0 ? Math.round(18 * Math.max(0.75, scale)) : 0;
    const titleGap = titleBlock.totalLines > 0 ? Math.round(22 * Math.max(0.75, scale)) : 0;
    const dividerGap =
      arabicBlock.totalLines > 0 && englishBlock.totalLines > 0
        ? Math.round(40 * Math.max(0.72, scale))
        : 0;

    const totalHeight =
      introBlock.totalHeight +
      introGap +
      titleBlock.totalHeight +
      titleGap +
      arabicBlock.totalHeight +
      dividerGap +
      englishBlock.totalHeight;

    return {
      introBlock,
      titleBlock,
      arabicBlock,
      englishBlock,
      introGap,
      titleGap,
      dividerGap,
      totalHeight,
      fontScale: scale,
      didClamp: false,
    };
  };

  let best = measureAt(1.0);
  if (best.totalHeight <= availableHeight) return best;

  for (let s = 0.96; s >= minScale - 0.001; s -= 0.04) {
    const scale = Math.max(minScale, Number(s.toFixed(2)));
    const cand = measureAt(scale);
    best = cand;
    if (cand.totalHeight <= availableHeight) return cand;
  }

  // Clamp smoothly at readability floor
  const clampedTitle = clampMeasuredBlock(
    ctx,
    best.titleBlock,
    Math.min(best.titleBlock.totalHeight, Math.round(availableHeight * 0.24)),
    maxWidth,
    `700 ${best.titleBlock.fontSize}px ${FONT_SERIF}`,
    'ltr'
  );

  const rem = Math.max(
    60,
    availableHeight -
      best.introBlock.totalHeight -
      best.introGap -
      clampedTitle.block.totalHeight -
      best.titleGap -
      best.dividerGap
  );

  let arBudget = rem;
  let enBudget = rem;
  if (best.arabicBlock.totalLines > 0 && best.englishBlock.totalLines > 0) {
    const sum = best.arabicBlock.totalHeight + best.englishBlock.totalHeight || 1;
    const arShare = Math.min(0.58, Math.max(0.38, best.arabicBlock.totalHeight / sum));
    arBudget = Math.round(rem * arShare);
    enBudget = Math.max(40, rem - arBudget);
  }

  const clampedAr = clampMeasuredBlock(
    ctx,
    best.arabicBlock,
    arBudget,
    maxWidth,
    `400 ${best.arabicBlock.fontSize}px ${FONT_ARABIC}`,
    'rtl'
  );
  const clampedEn = clampMeasuredBlock(
    ctx,
    best.englishBlock,
    enBudget,
    maxWidth,
    `400 ${best.englishBlock.fontSize}px ${FONT_SERIF}`,
    'ltr'
  );

  return {
    introBlock: best.introBlock,
    titleBlock: clampedTitle.block,
    arabicBlock: clampedAr.block,
    englishBlock: clampedEn.block,
    introGap: best.introGap,
    titleGap: best.titleGap,
    dividerGap: best.dividerGap,
    totalHeight:
      best.introBlock.totalHeight +
      best.introGap +
      clampedTitle.block.totalHeight +
      best.titleGap +
      clampedAr.block.totalHeight +
      best.dividerGap +
      clampedEn.block.totalHeight,
    fontScale: best.fontScale,
    didClamp: clampedTitle.clamped || clampedAr.clamped || clampedEn.clamped,
  };
}

function paintFixedSolution(
  ctx: CanvasRenderingContext2D,
  solved: FixedSolution,
  params: {
    leftX: number;
    width: number;
    startY: number;
    template: CardTemplateId;
    palette: CardPalette;
    isPoetry: boolean;
  }
): void {
  const { leftX, width, startY, template, palette, isPoetry } = params;
  const isCentered = template === 'classical';
  const centerX = leftX + width / 2;
  const rightX = leftX + width;
  const alignX = isCentered ? centerX : leftX;
  const alignMode: CanvasTextAlign = isCentered ? 'center' : 'left';

  let cursorY = startY;

  if (template === 'editorial') {
    if (solved.introBlock.totalLines > 0) {
      cursorY = paintMeasuredBlock(ctx, solved.introBlock, {
        x: alignX,
        topY: cursorY,
        font: `400 ${solved.introBlock.fontSize}px ${FONT_SERIF}`,
        color: palette.attribution,
        align: alignMode,
        direction: 'ltr',
        baselineOffsetRatio: 0.76,
      });
      cursorY += solved.introGap;
    }
    if (solved.titleBlock.totalLines > 0) {
      cursorY = paintMeasuredBlock(ctx, solved.titleBlock, {
        x: alignX,
        topY: cursorY,
        font: `700 ${solved.titleBlock.fontSize}px ${FONT_SERIF}`,
        color: palette.titleInk,
        align: alignMode,
        direction: 'ltr',
        baselineOffsetRatio: 0.78,
      });
      cursorY += solved.titleGap;
    }
  } else {
    if (solved.titleBlock.totalLines > 0) {
      cursorY = paintMeasuredBlock(ctx, solved.titleBlock, {
        x: alignX,
        topY: cursorY,
        font: `700 ${solved.titleBlock.fontSize}px ${FONT_SERIF}`,
        color: palette.titleInk,
        align: alignMode,
        direction: 'ltr',
        baselineOffsetRatio: 0.78,
      });
      cursorY += solved.titleGap;
    }
    if (solved.introBlock.totalLines > 0) {
      cursorY = paintMeasuredBlock(ctx, solved.introBlock, {
        x: alignX,
        topY: cursorY,
        font: `400 ${solved.introBlock.fontSize}px ${FONT_SERIF}`,
        color: palette.attribution,
        align: alignMode,
        direction: 'ltr',
        baselineOffsetRatio: 0.76,
      });
      cursorY += solved.introGap;
    }
  }

  // Arabic block
  if (solved.arabicBlock.totalLines > 0) {
    cursorY = paintMeasuredBlock(ctx, solved.arabicBlock, {
      x: isCentered ? centerX : rightX,
      topY: cursorY,
      font: `400 ${solved.arabicBlock.fontSize}px ${FONT_ARABIC}`,
      color: palette.arabicInk,
      align: isCentered ? 'center' : 'right',
      direction: 'rtl',
      baselineOffsetRatio: 0.68,
    });
  }

  // Divider between Arabic & English
  if (solved.arabicBlock.totalLines > 0 && solved.englishBlock.totalLines > 0) {
    const ruleY = cursorY + Math.round(solved.dividerGap / 2);
    ctx.save();
    ctx.strokeStyle = palette.rule;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    if (isCentered) {
      ctx.moveTo(centerX - 42, ruleY + 0.5);
      ctx.lineTo(centerX + 42, ruleY + 0.5);
    } else {
      ctx.moveTo(leftX, ruleY + 0.5);
      ctx.lineTo(leftX + 108, ruleY + 0.5);
    }
    ctx.stroke();
    ctx.restore();
    cursorY += solved.dividerGap;
  }

  // English block with optional crisp gold opening/closing quote marks
  if (solved.englishBlock.totalLines > 0) {
    const enFont = `400 ${solved.englishBlock.fontSize}px ${FONT_SERIF}`;
    const showQuotes = template !== 'classical' && !isPoetry;

    if (showQuotes && !isCentered) {
      const firstBaseline = cursorY + Math.round(solved.englishBlock.lineHeight * 0.76);
      drawEditorialQuoteGlyph(
        ctx,
        '“',
        leftX - Math.round(solved.englishBlock.fontSize * 0.88),
        firstBaseline + 2,
        solved.englishBlock.fontSize,
        palette.accent
      );
    }

    const endY = paintMeasuredBlock(ctx, solved.englishBlock, {
      x: alignX,
      topY: cursorY,
      font: enFont,
      color: palette.ink,
      align: alignMode,
      direction: 'ltr',
      baselineOffsetRatio: 0.76,
    });

    if (showQuotes && !isCentered) {
      const lastPara = solved.englishBlock.paragraphs[solved.englishBlock.paragraphs.length - 1];
      const lastLine = lastPara?.lines[lastPara.lines.length - 1] || '';
      if (lastLine) {
        ctx.save();
        ctx.font = enFont;
        setTracking(ctx, '0px');
        const lw = ctx.measureText(lastLine).width;
        ctx.restore();
        if (lw + solved.englishBlock.fontSize * 0.9 < width) {
          const lastBaseline =
            endY -
            solved.englishBlock.lineHeight +
            Math.round(solved.englishBlock.lineHeight * 0.76);
          drawEditorialQuoteGlyph(
            ctx,
            '”',
            leftX + lw + 8,
            lastBaseline + 2,
            solved.englishBlock.fontSize,
            palette.accent
          );
        }
      }
    }
  }
}

/**
 * Renders every slide in a Carousel deck and triggers a single .zip archive download.
 */
export async function downloadCarouselAsZip(
  doc: PrintCardDocument,
  options: PrintCardOptions,
  filenamePrefix: string
): Promise<{ success: boolean; count: number }> {
  const offscreen = document.createElement('canvas');
  const first = await renderPrintCard(doc, options, offscreen, 0);
  const total = first.meta.slideCount;

  const cleanPrefix = filenamePrefix
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 36);

  const entries: ZipEntryInput[] = [];

  for (let i = 0; i < total; i++) {
    const rendered =
      i === 0 ? first : await renderPrintCard(doc, options, offscreen, i);
    const blob = await new Promise<Blob | null>((resolve) =>
      rendered.canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
    );
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const pad = String(i + 1).padStart(2, '0');
    entries.push({
      name: `${cleanPrefix}_slide_${pad}_of_${String(total).padStart(2, '0')}.png`,
      data: bytes,
    });
  }

  if (entries.length === 0) return { success: false, count: 0 };

  const zipBlob = createZipBlob(entries);
  triggerBlobDownload(zipBlob, `${cleanPrefix}_slides.zip`);
  return { success: true, count: entries.length };
}

/**
 * Downloads a canvas as a crisp PNG file.
 */
export async function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  filename: string
): Promise<{ success: boolean; blobUrl?: string }> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve({ success: false });
          return;
        }
        const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;
        triggerBlobDownload(blob, safeName);
        resolve({ success: true });
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Copies a canvas directly as a PNG blob to the system clipboard.
 */
export async function copyCanvasToClipboard(
  canvas: HTMLCanvasElement
): Promise<{ success: boolean; reason?: string }> {
  return new Promise((resolve) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          resolve({ success: false, reason: 'Could not encode PNG image.' });
          return;
        }
        try {
          if (navigator.clipboard && typeof window.ClipboardItem !== 'undefined') {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            resolve({ success: true });
          } else {
            resolve({
              success: false,
              reason:
                'Image clipboard copy is not supported in this browser. Use Download PNG instead.',
            });
          }
        } catch {
          resolve({
            success: false,
            reason:
              'Browser blocked clipboard image access. Use Download PNG or right-click the card.',
          });
        }
      },
      'image/png',
      1.0
    );
  });
}
