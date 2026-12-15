import { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Share2,
  Image as ImageIcon,
  Info,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import {
  CARD_FORMATS,
  CARD_PALETTES,
  CARD_TEMPLATES,
  CardFormatId,
  CardLanguageMode,
  CardPaletteId,
  CardTemplateId,
  PrintCardDocument,
  PrintCardOptions,
  RenderLayoutMeta,
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  downloadCarouselAsZip,
  recommendDefaultFormat,
  renderPrintCard,
} from '../utils/printCardEngine';
import { copyTextToClipboard } from '../utils/clipboard';

interface CardExportStudioProps {
  isOpen: boolean;
  onClose: () => void;
  modalTitle: string;
  modalSubtitle: string;
  document: PrintCardDocument;
  filenamePrefix: string;
  plainTextForCopy: string;
  webSharePayload?: {
    title: string;
    text: string;
    url?: string;
  };
}

const LONG_FORM_FORMATS: CardFormatId[] = ['auto', 'carousel_portrait', 'carousel_square'];
const FIXED_FORMATS: CardFormatId[] = ['portrait', 'square', 'story', 'landscape'];
const PALETTE_ORDER: CardPaletteId[] = [
  'twilight_slate',
  'burgundy_haze',
  'midnight_amber',
  'obsidian',
  'ivory',
];

export function CardExportStudio({
  isOpen,
  onClose,
  modalTitle,
  modalSubtitle,
  document: cardDoc,
  filenamePrefix,
  plainTextForCopy,
  webSharePayload,
}: CardExportStudioProps) {
  const hasArabic = Boolean(cardDoc.arabicText?.trim());
  const hasEnglish = Boolean(cardDoc.englishText?.trim());
  const hasBothLanguages = hasArabic && hasEnglish;
  const hasManuscriptImage = Boolean(cardDoc.manuscriptImageUrl);
  const smartDefaultFormat = useMemo(() => recommendDefaultFormat(cardDoc), [cardDoc]);

  const [palette, setPalette] = useState<CardPaletteId>('twilight_slate');
  const [template, setTemplate] = useState<CardTemplateId>('editorial');
  const [format, setFormat] = useState<CardFormatId>(smartDefaultFormat);
  const [languageMode, setLanguageMode] = useState<CardLanguageMode>(
    hasBothLanguages ? 'bilingual' : hasEnglish ? 'english' : 'arabic'
  );
  const [includeImage, setIncludeImage] = useState<boolean>(hasManuscriptImage);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  const [isRendering, setIsRendering] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [layoutMeta, setLayoutMeta] = useState<RenderLayoutMeta>({
    didClamp: false,
    fontScale: 1,
    width: 1080,
    height: 1350,
    slideCount: 1,
    activeSlideIndex: 0,
  });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [downloadDone, setDownloadDone] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTokenRef = useRef(0);

  // Initialize smart defaults whenever modal opens for a new item
  useEffect(() => {
    if (!isOpen) return;
    setFormat(smartDefaultFormat);
    setLanguageMode(hasBothLanguages ? 'bilingual' : hasEnglish ? 'english' : 'arabic');
    setIncludeImage(hasManuscriptImage);
    setActiveSlideIndex(0);
    setFeedback(null);
  }, [
    isOpen,
    smartDefaultFormat,
    hasBothLanguages,
    hasEnglish,
    hasManuscriptImage,
    filenamePrefix,
  ]);

  // Reset slide index when content/format changes
  useEffect(() => {
    setActiveSlideIndex(0);
  }, [format, template, languageMode, includeImage]);

  // Keyboard support: Escape closes; Left/Right arrows flip carousel slides
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (layoutMeta.slideCount > 1) {
        if (e.key === 'ArrowRight') {
          setActiveSlideIndex((i) => Math.min(layoutMeta.slideCount - 1, i + 1));
        } else if (e.key === 'ArrowLeft') {
          setActiveSlideIndex((i) => Math.max(0, i - 1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, layoutMeta.slideCount]);

  // True WYSIWYG Live Canvas Render
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    const currentToken = ++renderTokenRef.current;
    setIsRendering(true);

    const opts: PrintCardOptions = {
      palette,
      template,
      format,
      languageMode,
      includeImage: hasManuscriptImage && includeImage,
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
        console.error('Card render failed:', err);
        setFeedback('Unable to render card preview. Try refreshing or copying text.');
        setIsRendering(false);
      });
  }, [
    isOpen,
    cardDoc,
    palette,
    template,
    format,
    languageMode,
    includeImage,
    hasManuscriptImage,
    activeSlideIndex,
  ]);

  if (!isOpen) return null;

  const activeFormatCfg = CARD_FORMATS[format];
  const isTallAutoSheet =
    activeFormatCfg.isAutoHeight && layoutMeta.height > layoutMeta.width * 1.42;
  const isMultiSlide = activeFormatCfg.isCarousel && layoutMeta.slideCount > 1;

  const currentOptions: PrintCardOptions = {
    palette,
    template,
    format,
    languageMode,
    includeImage: hasManuscriptImage && includeImage,
  };

  const handleDownloadSingle = async () => {
    if (!canvasRef.current) return;
    setFeedback(null);
    const cleanPrefix = filenamePrefix
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 38);
    const slidePart = activeFormatCfg.isCarousel
      ? `_slide_${activeSlideIndex + 1}_of_${layoutMeta.slideCount}`
      : '';
    const filename = `${cleanPrefix}_${format}_${template}${slidePart}.png`;
    const result = await downloadCanvasAsPng(canvasRef.current, filename);
    if (result.success) {
      setDownloadDone(true);
      setTimeout(() => setDownloadDone(false), 2800);
    } else {
      setFeedback('Could not start download. Right-click or long-press the card to save.');
    }
  };

  const handleDownloadAllSlides = async () => {
    setFeedback(null);
    setIsExportingZip(true);
    try {
      const res = await downloadCarouselAsZip(cardDoc, currentOptions, filenamePrefix);
      if (res.success) {
        setDownloadDone(true);
        setTimeout(() => setDownloadDone(false), 3000);
      } else {
        setFeedback('Could not package slides. Try downloading slides individually.');
      }
    } catch (err) {
      console.error('ZIP export failed:', err);
      setFeedback('Could not package slides. Try downloading slides individually.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    setFeedback(null);
    const result = await copyCanvasToClipboard(canvasRef.current);
    if (result.success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2500);
    } else if (result.reason) {
      setFeedback(result.reason);
    }
  };

  const handleCopyText = () => {
    void copyTextToClipboard(plainTextForCopy);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2200);
  };

  const handleWebShare = async () => {
    if (!webSharePayload) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: webSharePayload.title,
          text: webSharePayload.text,
          url: webSharePayload.url || window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      handleCopyText();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div
        className="w-full max-w-5xl bg-[#FAF8F4] border border-[#DDD7CC] rounded-[2px] flex flex-col max-h-[94vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 bg-white border-b border-[#E5E0D7] shrink-0">
          <div className="min-w-0 pr-4">
            <h3 className="font-heading text-base sm:text-lg font-semibold text-[#1A1816] truncate">
              {modalTitle}
            </h3>
            <p className="text-xs text-[#6B645A] truncate">{modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B645A] hover:text-[#1A1816] transition-colors cursor-pointer"
            title="Close"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Studio Split Layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] min-h-0">
          {/* Left: True WYSIWYG Live Canvas Stage */}
          <div className="bg-[#E9E4DC] border-b lg:border-b-0 lg:border-r border-[#DDD6CA] p-4 sm:p-6 flex flex-col items-center justify-between min-h-[320px] sm:min-h-[420px]">
            {/* Scrollable container for tall Auto-Height Sheets; centered fit frame for standard/carousel */}
            <div
              className={`relative w-full flex-1 flex justify-center ${
                isTallAutoSheet
                  ? 'items-start max-h-[50vh] lg:max-h-[66vh] overflow-y-auto px-1 py-1'
                  : 'items-center'
              }`}
            >
              <canvas
                ref={canvasRef}
                width={layoutMeta.width}
                height={layoutMeta.height}
                className={
                  isTallAutoSheet
                    ? 'block w-full max-w-[440px] h-auto border border-[#CFC8BC] bg-[#0B1224]'
                    : 'block max-w-full max-h-[44vh] sm:max-h-[54vh] lg:max-h-[62vh] w-auto h-auto border border-[#CFC8BC] bg-[#0B1224]'
                }
              />
              {isRendering && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#E9E4DC]/45 pointer-events-none">
                  <span className="px-3 py-1.5 bg-white border border-[#DCD6CA] text-[11px] font-medium text-[#4A453E]">
                    Typesetting…
                  </span>
                </div>
              )}
            </div>

            {/* Carousel Slide Pager */}
            {activeFormatCfg.isCarousel && (
              <div className="w-full mt-3 flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#DCD6CA] rounded-[2px]">
                <button
                  type="button"
                  onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                  disabled={activeSlideIndex === 0}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#1A1816] hover:bg-[#FAF8F4] disabled:opacity-35 cursor-pointer disabled:cursor-default"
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
                        className={`min-w-[26px] h-[26px] px-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#5C554C] border-[#E0D9CE] hover:border-[#1A1816]'
                        }`}
                        title={`View slide ${idx + 1}`}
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
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#1A1816] hover:bg-[#FAF8F4] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Quiet Dimension Bar + Smart Long-Form Advisory */}
            <div className="w-full mt-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] text-[#665F55]">
                <span>
                  {isTallAutoSheet
                    ? 'Scroll preview to inspect full vertical sheet'
                    : activeFormatCfg.isCarousel
                      ? `Slide ${activeSlideIndex + 1} of ${layoutMeta.slideCount} · Full-res PNG preview`
                      : 'Exact PNG preview · Right-click or use Download'}
                </span>
                <span className="font-mono tabular-nums">
                  {layoutMeta.width} × {layoutMeta.height}px
                </span>
              </div>

              {layoutMeta.didClamp && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border border-[#D8D0C2] text-xs text-[#3C3730]">
                  <span className="inline-flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#7F262D] shrink-0" />
                    <span>Fixed box trimmed long text to keep font readable.</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormat('auto')}
                      className="px-2 py-1 text-[11px] font-semibold bg-[#1A1816] text-white hover:bg-[#322F2B] transition-colors cursor-pointer"
                    >
                      Use Auto-Height Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormat('carousel_portrait')}
                      className="px-2 py-1 text-[11px] font-semibold bg-[#FAF8F4] hover:bg-[#1A1816] hover:text-white border border-[#CFC7B8] text-[#1A1816] transition-colors cursor-pointer"
                    >
                      Split into Slides
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Editorial Print Controls & Export Actions */}
          <div className="bg-white flex flex-col justify-between">
            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              {/* 1. Format Mode (Long-Form + Fixed) */}
              <div className="space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                  Format &amp; Pagination
                </span>

                {/* Long-Form Recommended Modes */}
                <div className="grid grid-cols-1 gap-1.5">
                  {LONG_FORM_FORMATS.map((id) => {
                    const cfg = CARD_FORMATS[id];
                    const active = format === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFormat(id)}
                        className={`w-full px-3 py-2 rounded-[2px] border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-semibold block truncate">
                            {cfg.label}
                          </span>
                          <span
                            className={`text-[10px] block truncate ${
                              active ? 'text-white/70' : 'text-[#736B60]'
                            }`}
                          >
                            {cfg.sublabel}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono shrink-0 ${
                            active ? 'text-[#DDA94B]' : 'text-[#736B60]'
                          }`}
                        >
                          {cfg.ratioLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Fixed Single-Card Ratios */}
                <div className="grid grid-cols-4 gap-1 pt-0.5">
                  {FIXED_FORMATS.map((id) => {
                    const cfg = CARD_FORMATS[id];
                    const active = format === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFormat(id)}
                        className={`py-1.5 px-1.5 rounded-[2px] border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                        }`}
                        title={cfg.label}
                      >
                        <span className="block text-[11px] font-semibold leading-tight">
                          {cfg.ratioLabel}
                        </span>
                        <span
                          className={`block text-[9px] leading-tight mt-0.5 truncate ${
                            active ? 'text-white/70' : 'text-[#736B60]'
                          }`}
                        >
                          {cfg.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Atmosphere / Palette */}
              <div className="space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                  Atmosphere &amp; Grain
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PALETTE_ORDER.map((id, idx) => {
                    const p = CARD_PALETTES[id];
                    const active = palette === id;
                    const isLastOdd =
                      idx === PALETTE_ORDER.length - 1 && PALETTE_ORDER.length % 2 === 1;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPalette(id)}
                        className={`px-2.5 py-2 rounded-[2px] border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                          isLastOdd ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 shrink-0 border border-black/20 rounded-[1px]"
                          style={{ background: p.swatchGradient }}
                        />
                        <span className="text-xs font-semibold truncate">{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Editorial Layout Style */}
              <div className="space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                  Layout Style
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {CARD_TEMPLATES.map((t) => {
                    const active = template === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTemplate(t.id)}
                        className={`w-full px-3 py-2 text-left border rounded-[2px] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                        }`}
                      >
                        <span className="text-xs font-semibold">{t.label}</span>
                        <span
                          className={`text-[11px] truncate ${
                            active ? 'text-white/70' : 'text-[#736B60]'
                          }`}
                        >
                          {t.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Bilingual / Scan Toggles */}
              {(hasBothLanguages || hasManuscriptImage) && (
                <div className="space-y-2 pt-2 border-t border-[#ECE7DE]">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
                    Content
                  </span>

                  {hasBothLanguages && (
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
                            className={`py-1.5 px-2 text-xs font-semibold border rounded-[2px] transition-colors cursor-pointer ${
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
                  )}

                  {hasManuscriptImage && (
                    <button
                      type="button"
                      onClick={() => setIncludeImage((prev) => !prev)}
                      className={`w-full px-3 py-2 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                        includeImage
                          ? 'bg-[#FAF8F4] border-[#1A1816] text-[#1A1816]'
                          : 'bg-[#FAF8F4] border-[#E4DFD6] text-[#6B645A]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Include Manuscript Scan</span>
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.08em]">
                        {includeImage ? 'On' : 'Off'}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {feedback && (
                <div className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CBB9] text-xs text-[#3C3730] leading-snug">
                  {feedback}
                </div>
              )}
            </div>

            {/* Export Action Footer */}
            <div className="p-4 sm:p-5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-5 border-t border-[#E5E0D7] bg-[#FAF8F4] space-y-2 shrink-0">
              {isMultiSlide ? (
                <button
                  type="button"
                  onClick={handleDownloadAllSlides}
                  disabled={isRendering || isExportingZip}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A1816] hover:bg-[#2E2B27] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isExportingZip ? (
                    <span>Packaging {layoutMeta.slideCount} Slides…</span>
                  ) : downloadDone ? (
                    <>
                      <Check className="w-4 h-4 text-[#DDA94B]" />
                      <span>All {layoutMeta.slideCount} Slides Saved (.zip)</span>
                    </>
                  ) : (
                    <>
                      <Layers className="w-4 h-4 text-[#DDA94B]" />
                      <span>Download All {layoutMeta.slideCount} Slides (.zip)</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadSingle}
                  disabled={isRendering}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A1816] hover:bg-[#2E2B27] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {downloadDone ? (
                    <>
                      <Check className="w-4 h-4 text-[#DDA94B]" />
                      <span>PNG Saved</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-[#DDA94B]" />
                      <span>Download {activeFormatCfg.shortLabel} PNG</span>
                    </>
                  )}
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                {isMultiSlide ? (
                  <button
                    type="button"
                    onClick={handleDownloadSingle}
                    disabled={isRendering}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Slide {activeSlideIndex + 1} PNG</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCopyImage}
                    disabled={isRendering}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {copiedImage ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2E6B47]" />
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
                  onClick={handleCopyText}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:border-[#1A1816] border border-[#DCD6CA] text-[#1A1816] text-xs font-semibold rounded-[2px] transition-colors cursor-pointer"
                >
                  {copiedText ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2E6B47]" />
                      <span>Copied Text</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>

              {isMultiSlide && (
                <button
                  type="button"
                  onClick={handleCopyImage}
                  disabled={isRendering}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1 text-[11px] font-semibold text-[#6B645A] hover:text-[#1A1816] transition-colors cursor-pointer"
                >
                  {copiedImage ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2E6B47]" />
                      <span>Slide {activeSlideIndex + 1} Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Slide {activeSlideIndex + 1} to clipboard</span>
                    </>
                  )}
                </button>
              )}

              {webSharePayload && !isMultiSlide && (
                <button
                  type="button"
                  onClick={handleWebShare}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1 text-[11px] font-semibold text-[#6B645A] hover:text-[#1A1816] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share text via device</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
