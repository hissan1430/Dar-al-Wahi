import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Info,
  Layers,
  Save,
} from 'lucide-react';
import {
  CARD_FORMATS,
  CARD_TEMPLATES,
  CardFormatId,
  CardLanguageMode,
  CardPaletteId,
  CardTemplateId,
  CardTextureMode,
  PrintCardDocument,
  PrintCardOptions,
  RenderLayoutMeta,
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  downloadCarouselAsZip,
  formatFileSize,
  renderPrintCard,
} from '../utils/printCardEngine';
import { CardPalettePicker } from './CardPalettePicker';
import { copyTextToClipboard } from '../utils/clipboard';
import { buildTikTokCaption } from '../utils/tiktokCaption';
import { CREATOR_LIMITS, PostingStatus } from '../services/creatorStudioService';

export interface ActiveStudioItemMeta {
  canonicalKey: string;
  label: string;
  speaker: string;
  speakerTitle?: string;
  englishText: string;
  arabicText?: string;
  source?: string;
  note?: string;
  filenamePrefix: string;
  isUnsavedComposer?: boolean;
}

interface CreatorCardCanvasDeskProps {
  item: ActiveStudioItemMeta;
  document: PrintCardDocument;
  status: PostingStatus;
  postedAt: string;
  savedHook: string;
  isSavingStatus: boolean;
  onChangeStatus: (nextStatus: PostingStatus) => Promise<void>;
  onSaveHook: (hook: string) => Promise<void>;
  onNotify: (message: string) => void;
}

const PRIMARY_TIKTOK_FORMATS: CardFormatId[] = [
  'story',
  'carousel_portrait',
  'portrait',
  'auto',
];
const EXTRA_FORMATS: CardFormatId[] = ['carousel_square', 'square', 'landscape'];

function formatPostedDate(iso: string): string {
  if (!iso) return '';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function CreatorCardCanvasDesk({
  item,
  document: cardDoc,
  status,
  postedAt,
  savedHook,
  isSavingStatus,
  onChangeStatus,
  onSaveHook,
  onNotify,
}: CreatorCardCanvasDeskProps) {
  const hasArabic = Boolean(cardDoc.arabicText?.trim());
  const hasEnglish = Boolean(cardDoc.englishText?.trim());
  const hasBothLanguages = hasArabic && hasEnglish;
  const hasManuscriptImage = Boolean(cardDoc.manuscriptImageUrl);

  // Preserve TikTok-first presets across item switches for rapid batch production
  const [palette, setPalette] = useState<CardPaletteId>('twilight_slate');
  const [texture, setTexture] = useState<CardTextureMode>('subtle');
  const [template, setTemplate] = useState<CardTemplateId>('editorial');
  const [format, setFormat] = useState<CardFormatId>('story');
  const [languageMode, setLanguageMode] = useState<CardLanguageMode>(
    hasBothLanguages ? 'bilingual' : hasEnglish ? 'english' : 'arabic'
  );
  const [includeImage, setIncludeImage] = useState<boolean>(false);
  const [showKicker, setShowKicker] = useState<boolean>(true);
  const [showAttribution, setShowAttribution] = useState<boolean>(true);
  const [showExtraFormats, setShowExtraFormats] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Caption state
  const [hookDraft, setHookDraft] = useState(savedHook);
  const [includeArabicInCaption, setIncludeArabicInCaption] = useState(false);
  const [showCaptionPreview, setShowCaptionPreview] = useState(false);
  const [savingHook, setSavingHook] = useState(false);

  // Render & export state
  const [isRendering, setIsRendering] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [layoutMeta, setLayoutMeta] = useState<RenderLayoutMeta>({
    didClamp: false,
    fontScale: 1,
    width: 2160,
    height: 3840,
    slideCount: 1,
    activeSlideIndex: 0,
  });
  const [downloadDone, setDownloadDone] = useState<string | null>(null);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTokenRef = useRef(0);

  // Sync hook draft when switching items or when Firestore updates
  useEffect(() => {
    setHookDraft(savedHook);
  }, [item.canonicalKey, savedHook]);

  // Keep language mode valid when switching between bilingual and English-only items
  useEffect(() => {
    if (!hasArabic && languageMode !== 'english') {
      setLanguageMode('english');
    } else if (!hasEnglish && languageMode !== 'arabic') {
      setLanguageMode('arabic');
    } else if (hasBothLanguages && languageMode === 'english') {
      // keep user choice if they intentionally selected english
    }
    setActiveSlideIndex(0);
    setRenderError(null);
  }, [item.canonicalKey, hasArabic, hasEnglish, hasBothLanguages]);

  useEffect(() => {
    setActiveSlideIndex(0);
  }, [format, template, languageMode, includeImage]);

  // Keyboard slide navigation for carousel mode
  useEffect(() => {
    if (layoutMeta.slideCount <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setActiveSlideIndex((i) => Math.min(layoutMeta.slideCount - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layoutMeta.slideCount]);

  // Live WYSIWYG Canvas Render (debounced slightly during live composer typing)
  useEffect(() => {
    if (!canvasRef.current) return;
    const currentToken = ++renderTokenRef.current;
    setIsRendering(true);
    setRenderError(null);

    const timer = window.setTimeout(() => {
      if (!canvasRef.current || renderTokenRef.current !== currentToken) return;
      const opts: PrintCardOptions = {
        palette,
        template,
        format,
        languageMode,
        includeImage: hasManuscriptImage && includeImage,
        texture,
        showKicker,
        showAttribution,
      };
      renderPrintCard(cardDoc, opts, canvasRef.current, activeSlideIndex)
        .then(({ meta }) => {
          if (renderTokenRef.current !== currentToken) return;
          setLayoutMeta(meta);
          if (meta.activeSlideIndex !== activeSlideIndex) {
            setActiveSlideIndex(meta.activeSlideIndex);
          }
          setIsRendering(false);
        })
        .catch((err) => {
          if (renderTokenRef.current !== currentToken) return;
          console.error('Creator card render failed:', err);
          setRenderError('Unable to render card preview. Check text fields or try another format.');
          setIsRendering(false);
        });
    }, item.isUnsavedComposer ? 140 : 15);

    return () => window.clearTimeout(timer);
  }, [
    cardDoc,
    palette,
    texture,
    template,
    format,
    languageMode,
    includeImage,
    showKicker,
    showAttribution,
    hasManuscriptImage,
    activeSlideIndex,
    item.isUnsavedComposer,
  ]);

  const activeFormatCfg = CARD_FORMATS[format];
  const isTallAutoSheet =
    activeFormatCfg.isAutoHeight && layoutMeta.height > layoutMeta.width * 1.42;
  const isMultiSlide = activeFormatCfg.isCarousel && layoutMeta.slideCount > 1;

  const captionText = useMemo(
    () =>
      buildTikTokCaption({
        hook: hookDraft,
        speaker: item.speaker,
        speakerTitle: item.speakerTitle,
        englishText: item.englishText,
        arabicText: item.arabicText,
        source: item.source,
        note: item.note,
        includeArabic: includeArabicInCaption,
      }),
    [
      hookDraft,
      item.speaker,
      item.speakerTitle,
      item.englishText,
      item.arabicText,
      item.source,
      item.note,
      includeArabicInCaption,
    ]
  );

  const currentOptions: PrintCardOptions = {
    palette,
    template,
    format,
    languageMode,
    includeImage: hasManuscriptImage && includeImage,
    texture,
    showKicker,
    showAttribution,
  };

  const handleDownloadSingle = async () => {
    if (!canvasRef.current) return;
    const cleanPrefix = item.filenamePrefix
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 42);
    const slidePart = activeFormatCfg.isCarousel
      ? `-slide-${activeSlideIndex + 1}-of-${layoutMeta.slideCount}`
      : '';
    const filename = `daralwahi-${cleanPrefix}-${format}${slidePart}`;
    const result = await downloadCanvasAsPng(canvasRef.current, filename);
    if (result.success) {
      const sizeStr = result.sizeBytes ? ` · ${formatFileSize(result.sizeBytes)}` : '';
      setDownloadDone(`4K HD Saved${sizeStr}`);
      onNotify(`Saved 4K HD card${sizeStr}`);
      window.setTimeout(() => setDownloadDone(null), 2800);
    } else {
      onNotify('Could not start download. Long-press or right-click the card image to save.');
    }
  };

  const handleDownloadAllSlides = async () => {
    setIsExportingZip(true);
    try {
      const res = await downloadCarouselAsZip(
        cardDoc,
        currentOptions,
        `daralwahi-${item.filenamePrefix}`
      );
      if (res.success) {
        const sizeStr = res.totalBytes ? ` · ${formatFileSize(res.totalBytes)}` : '';
        setDownloadDone(`${layoutMeta.slideCount} 4K Slides Saved${sizeStr}`);
        onNotify(`Saved ${layoutMeta.slideCount} 4K TikTok slides${sizeStr}`);
        window.setTimeout(() => setDownloadDone(null), 3000);
      } else {
        onNotify('Could not package slides. Try downloading slides individually.');
      }
    } catch (err) {
      console.error('Carousel ZIP export error:', err);
      onNotify('Could not package slides. Try downloading slides individually.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    const result = await copyCanvasToClipboard(canvasRef.current);
    if (result.success) {
      setCopiedImage(true);
      onNotify('Card image copied to clipboard');
      window.setTimeout(() => setCopiedImage(false), 2200);
    } else if (result.reason) {
      onNotify(result.reason);
    }
  };

  const handleCopyCaption = async () => {
    await copyTextToClipboard(captionText);
    setCopiedCaption(true);
    onNotify('TikTok caption copied to clipboard');
    window.setTimeout(() => setCopiedCaption(false), 2200);
  };

  const handleSaveHook = async () => {
    if (item.isUnsavedComposer) return;
    if (hookDraft.trim() === savedHook.trim()) return;
    setSavingHook(true);
    try {
      await onSaveHook(hookDraft.trim());
    } finally {
      setSavingHook(false);
    }
  };

  const hookDirty = !item.isUnsavedComposer && hookDraft.trim() !== savedHook.trim();

  return (
    <div className="flex flex-col xl:flex-row h-full min-h-0 bg-[#FAF8F4]">
      {/* Center Stage: Live Framed Print Preview */}
      <div className="flex-1 min-w-0 bg-[#EAE5DD] border-b xl:border-b-0 xl:border-r border-[#DDD6CA] p-4 sm:p-6 flex flex-col justify-between">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#D8D1C5]">
          <div className="min-w-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B645A]">
              {item.label}
            </span>
            <h2 className="font-heading text-base sm:text-lg font-medium text-[#1A1816] truncate">
              {item.speaker || 'Untitled Narration'}
            </h2>
          </div>

          {/* 3-State Posting Status Strip */}
          {!item.isUnsavedComposer && (
            <div className="flex items-center border border-[#D4CCC0] bg-white">
              {(
                [
                  { id: 'unposted', label: 'Unposted', dot: 'bg-[#9A9287]' },
                  { id: 'queued', label: 'Queued', dot: 'bg-[#8E7B55]' },
                  { id: 'posted', label: 'Posted', dot: 'bg-[#14532D]' },
                ] as { id: PostingStatus; label: string; dot: string }[]
              ).map((opt) => {
                const active = status === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSavingStatus}
                    onClick={() => void onChangeStatus(opt.id)}
                    className={`px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60 border-r last:border-r-0 border-[#E5E0D7] ${
                      active
                        ? 'bg-[#1A1816] text-white'
                        : 'bg-white text-[#5C554C] hover:bg-[#FAF8F4] hover:text-[#1A1816]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        active && opt.id === 'posted'
                          ? 'bg-[#4ADE80]'
                          : active && opt.id === 'queued'
                            ? 'bg-[#DDA94B]'
                            : opt.dot
                      }`}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Canvas Frame */}
        <div
          className={`relative w-full flex-1 flex justify-center min-h-[300px] sm:min-h-[400px] ${
            isTallAutoSheet
              ? 'items-start max-h-[56vh] xl:max-h-[68vh] overflow-y-auto px-1 py-1'
              : 'items-center'
          }`}
        >
          <canvas
            ref={canvasRef}
            className={
              isTallAutoSheet
                ? 'block w-full max-w-[400px] h-auto border border-[#CFC8BC] bg-[#0B1224]'
                : 'block max-w-full max-h-[50vh] sm:max-h-[58vh] xl:max-h-[68vh] w-auto h-auto border border-[#CFC8BC] bg-[#0B1224]'
            }
          />
          {isRendering && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#EAE5DD]/40 pointer-events-none">
              <span className="px-3 py-1.5 bg-white border border-[#DCD6CA] font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A453E]">
                Typesetting…
              </span>
            </div>
          )}
        </div>

        {/* Carousel Slide Pager */}
        {activeFormatCfg.isCarousel && (
          <div className="w-full mt-3 flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#DCD6CA]">
            <button
              type="button"
              onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
              disabled={activeSlideIndex === 0}
              className="inline-flex items-center gap-1 px-2 py-1 font-sans text-xs font-semibold text-[#1A1816] hover:bg-[#FAF8F4] disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {Array.from({ length: layoutMeta.slideCount }).map((_, idx) => {
                const active = idx === activeSlideIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`min-w-[26px] h-[26px] px-1.5 font-mono text-[11px] tabular-nums font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A1816] text-white border-[#1A1816]'
                        : 'bg-[#FAF8F4] text-[#5C554C] border-[#E0D9CE] hover:border-[#1A1816]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() =>
                setActiveSlideIndex((i) => Math.min(layoutMeta.slideCount - 1, i + 1))
              }
              disabled={activeSlideIndex >= layoutMeta.slideCount - 1}
              className="inline-flex items-center gap-1 px-2 py-1 font-sans text-xs font-semibold text-[#1A1816] hover:bg-[#FAF8F4] disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bottom Info & Clamping Advisory */}
        <div className="w-full mt-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-[11px] text-[#665F55]">
            <span>
              {status === 'posted' && postedAt
                ? `Marked posted on ${formatPostedDate(postedAt)}`
                : activeFormatCfg.isCarousel
                  ? `Slide ${activeSlideIndex + 1} of ${layoutMeta.slideCount} · 4K HD compact TikTok Carousel`
                  : '4K HD preview · Compact low-storage export'}
            </span>
            <span className="font-mono tabular-nums">
              {layoutMeta.width} × {layoutMeta.height}px · 4K
            </span>
          </div>

          {layoutMeta.didClamp && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border border-[#D8D0C2] font-sans text-xs text-[#3C3730]">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#7F262D] shrink-0" />
                <span>Long narration trimmed in single frame.</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFormat('carousel_portrait')}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#1A1816] text-white hover:bg-[#322F2B] cursor-pointer"
                >
                  Split into TikTok Slides
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('auto')}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#FAF8F4] border border-[#CFC7B8] text-[#1A1816] hover:border-[#1A1816] cursor-pointer"
                >
                  Auto-Height
                </button>
              </div>
            </div>
          )}

          {renderError && (
            <div className="px-3 py-2 bg-white border border-[#9A3412]/40 font-sans text-xs text-[#7F262D]">
              {renderError}
            </div>
          )}
        </div>
      </div>

      {/* Right Control Column: Style, Caption & Export */}
      <div className="w-full xl:w-[340px] shrink-0 bg-white flex flex-col justify-between">
        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1">
          {/* 1. TikTok Format Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                TikTok Format
              </span>
              <button
                type="button"
                onClick={() => setShowExtraFormats((v) => !v)}
                className="font-sans text-[11px] font-medium text-[#8E7B55] hover:text-[#1A1816] cursor-pointer"
              >
                {showExtraFormats ? 'Hide extra sizes' : 'More sizes'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PRIMARY_TIKTOK_FORMATS.map((id) => {
                const cfg = CARD_FORMATS[id];
                const active = format === id;
                const displayName =
                  id === 'story'
                    ? 'TikTok 9:16'
                    : id === 'carousel_portrait'
                      ? 'Carousel 4:5'
                      : id === 'portrait'
                        ? 'Portrait 4:5'
                        : 'Auto Sheet';
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFormat(id)}
                    className={`px-2.5 py-2 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A1816] text-white border-[#1A1816]'
                        : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                    }`}
                  >
                    <span className="block font-sans text-xs font-semibold leading-tight">
                      {displayName}
                    </span>
                    <span
                      className={`block font-mono text-[10px] tabular-nums mt-0.5 ${
                        active ? 'text-[#DDA94B]' : 'text-[#736B60]'
                      }`}
                    >
                      {cfg.ratioLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {showExtraFormats && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {EXTRA_FORMATS.map((id) => {
                  const cfg = CARD_FORMATS[id];
                  const active = format === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFormat(id)}
                      className={`py-1.5 px-2 border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1A1816] text-white border-[#1A1816]'
                          : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                      }`}
                    >
                      <span className="block font-mono text-[11px] font-semibold">
                        {cfg.ratioLabel}
                      </span>
                      <span
                        className={`block font-sans text-[9px] truncate ${
                          active ? 'text-white/70' : 'text-[#736B60]'
                        }`}
                      >
                        {cfg.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Color Palette & Surface Finish */}
          <CardPalettePicker
            palette={palette}
            onChangePalette={setPalette}
            texture={texture}
            onChangeTexture={setTexture}
          />

          {/* 3. Layout Style, Language & Card Details */}
          <div className="space-y-3 pt-3 border-t border-[#ECE7DE]">
            <div className="space-y-1.5">
              <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                Layout Style
              </span>
              <div className="grid grid-cols-3 gap-1">
                {CARD_TEMPLATES.map((t) => {
                  const active = template === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplate(t.id)}
                      className={`py-1.5 px-1.5 font-sans text-[11px] font-semibold border transition-colors cursor-pointer truncate ${
                        active
                          ? 'bg-[#1A1816] text-white border-[#1A1816]'
                          : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                      }`}
                      title={`${t.label} — ${t.sublabel}`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasBothLanguages && (
              <div className="space-y-1.5">
                <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                  Language
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'bilingual', label: 'Bilingual' },
                      { id: 'english', label: 'English' },
                      { id: 'arabic', label: 'Arabic' },
                    ] as { id: CardLanguageMode; label: string }[]
                  ).map((opt) => {
                    const active = languageMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLanguageMode(opt.id)}
                        className={`py-1.5 px-2 font-sans text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setShowKicker((v) => !v)}
                className={`px-2.5 py-1.5 border font-sans text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                  showKicker
                    ? 'bg-[#FAF8F4] border-[#1A1816] text-[#1A1816]'
                    : 'bg-[#FAF8F4] border-[#E4DFD6] text-[#7D756A]'
                }`}
              >
                <span className="truncate">Category</span>
                <span className="font-mono text-[10px] uppercase">
                  {showKicker ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowAttribution((v) => !v)}
                className={`px-2.5 py-1.5 border font-sans text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                  showAttribution
                    ? 'bg-[#FAF8F4] border-[#1A1816] text-[#1A1816]'
                    : 'bg-[#FAF8F4] border-[#E4DFD6] text-[#7D756A]'
                }`}
              >
                <span className="truncate">Speaker Line</span>
                <span className="font-mono text-[10px] uppercase">
                  {showAttribution ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {hasManuscriptImage && (
              <button
                type="button"
                onClick={() => setIncludeImage((prev) => !prev)}
                className={`w-full px-3 py-2 border font-sans text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                  includeImage
                    ? 'bg-[#FAF8F4] border-[#1A1816] text-[#1A1816]'
                    : 'bg-[#FAF8F4] border-[#E4DFD6] text-[#6B645A]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Include Manuscript Scan</span>
                </span>
                <span className="font-mono text-[10px] uppercase">{includeImage ? 'On' : 'Off'}</span>
              </button>
            )}
          </div>

          {/* 4. TikTok Caption Hook & Preview */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DE]">
            <div className="flex items-center justify-between">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                TikTok Caption Hook
              </span>
              <button
                type="button"
                onClick={() => setShowCaptionPreview((v) => !v)}
                className="font-sans text-[11px] font-medium text-[#8E7B55] hover:text-[#1A1816] cursor-pointer"
              >
                {showCaptionPreview ? 'Hide preview' : 'Preview caption'}
              </button>
            </div>

            <div className="space-y-1.5">
              <textarea
                rows={2}
                value={hookDraft}
                maxLength={CREATOR_LIMITS.tiktokHookMax}
                onChange={(e) => setHookDraft(e.target.value)}
                onBlur={() => {
                  if (hookDirty) void handleSaveHook();
                }}
                placeholder="Optional opening line for your TikTok caption…"
                className="w-full px-2.5 py-2 bg-[#FAF8F4] border border-[#E4DFD6] focus:border-[#1A1816] focus:bg-white font-sans text-xs text-[#1A1816] placeholder:text-[#9A9287] resize-none"
              />
              <div className="flex items-center justify-between gap-2">
                {hasArabic ? (
                  <label className="inline-flex items-center gap-1.5 font-sans text-[11px] text-[#5C554C] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeArabicInCaption}
                      onChange={(e) => setIncludeArabicInCaption(e.target.checked)}
                      className="accent-[#1A1816]"
                    />
                    <span>Include Arabic in caption</span>
                  </label>
                ) : (
                  <span />
                )}

                {hookDirty && (
                  <button
                    type="button"
                    disabled={savingHook}
                    onClick={() => void handleSaveHook()}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-[#1A1816] text-white font-sans text-[10px] font-semibold uppercase tracking-[0.08em] cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3 h-3" />
                    <span>{savingHook ? 'Saving…' : 'Save Hook'}</span>
                  </button>
                )}
              </div>
            </div>

            {showCaptionPreview && (
              <pre className="p-2.5 bg-[#FAF8F4] border border-[#E4DFD6] font-sans text-[11px] text-[#3C3730] whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                {captionText}
              </pre>
            )}
          </div>
        </div>

        {/* Sticky Export Footer */}
        <div className="p-4 sm:p-5 border-t border-[#E5E0D7] bg-[#FAF8F4] space-y-2 shrink-0">
          {isMultiSlide ? (
            <button
              type="button"
              onClick={() => void handleDownloadAllSlides()}
              disabled={isRendering || isExportingZip}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A1816] hover:bg-[#2E2B27] text-white font-sans text-xs font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isExportingZip ? (
                <span>Packaging {layoutMeta.slideCount} 4K Slides…</span>
              ) : downloadDone ? (
                <>
                  <Check className="w-4 h-4 text-[#DDA94B]" />
                  <span>{downloadDone}</span>
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4 text-[#DDA94B]" />
                  <span>Download {layoutMeta.slideCount} 4K Slides (.zip)</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleDownloadSingle()}
              disabled={isRendering}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A1816] hover:bg-[#2E2B27] text-white font-sans text-xs font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {downloadDone ? (
                <>
                  <Check className="w-4 h-4 text-[#DDA94B]" />
                  <span>{downloadDone}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#DDA94B]" />
                  <span>
                    Download 4K {format === 'story' ? '9:16 TikTok' : activeFormatCfg.shortLabel}
                  </span>
                </>
              )}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            {isMultiSlide ? (
              <button
                type="button"
                onClick={() => void handleDownloadSingle()}
                disabled={isRendering}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] font-sans text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Slide {activeSlideIndex + 1} (4K)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleCopyImage()}
                disabled={isRendering}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] font-sans text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {copiedImage ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Image</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] font-sans text-xs font-semibold transition-colors cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
