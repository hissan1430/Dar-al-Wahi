import { useState } from 'react';
import { DailyAthar } from '../data/dailyAthar';
import { toCurlyQuotes } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  X,
  Download,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Smartphone,
  Square,
  RectangleVertical,
  Maximize2,
  AlertCircle,
} from 'lucide-react';
import {
  generateAtharCanvas,
  downloadCanvasAsPng,
  PosterTheme,
  CardAspect,
  CardTemplate,
  ASPECT_CONFIGS,
} from '../utils/atharCanvasGenerator';

interface AtharShareModalProps {
  athar: DailyAthar;
  isOpen: boolean;
  onClose: () => void;
}

export function AtharShareModal({ athar, isOpen, onClose }: AtharShareModalProps) {
  const [selectedTheme, setSelectedTheme] = useState<PosterTheme>('midnight');
  const [selectedAspect, setSelectedAspect] = useState<CardAspect>('square');
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>('classical');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentAspectCfg = ASPECT_CONFIGS[selectedAspect];

  const handleDownload = async () => {
    try {
      setIsGenerating(true);
      setStatusMessage(null);
      setDownloadSuccess(false);

      const canvas = await generateAtharCanvas(athar, {
        theme: selectedTheme,
        aspect: selectedAspect,
        template: selectedTemplate,
      });

      const cleanSpeaker = athar.speaker.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `Athar_${cleanSpeaker}_${selectedAspect}_${selectedTemplate}.png`;

      const result = await downloadCanvasAsPng(canvas, filename);
      if (result.blobUrl) {
        setGeneratedImageUrl(result.blobUrl);
      }

      setDownloadSuccess(true);
      setStatusMessage('Download started. You can also right-click or long-press the card below.');
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to export poster:', err);
      setStatusMessage('Could not trigger download. Try rendering the preview below or copying text.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      setIsGenerating(true);
      const canvas = await generateAtharCanvas(athar, {
        theme: selectedTheme,
        aspect: selectedAspect,
        template: selectedTemplate,
      });

      canvas.toBlob(
        async (blob) => {
          if (!blob) return;
          let url = '';
          try {
            url = URL.createObjectURL(blob);
            setGeneratedImageUrl(url);

            if (navigator.clipboard && window.ClipboardItem) {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
              setCopiedImage(true);
              setTimeout(() => setCopiedImage(false), 2500);
            } else {
              const link = document.createElement('a');
              link.href = url;
              link.download = `Athar_${athar.speaker.replace(/[^a-zA-Z0-9]/g, '_')}_${selectedAspect}.png`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
          } catch (copyErr) {
            console.warn('Clipboard write failed:', copyErr);
            setStatusMessage('Card rendered below — right-click or long-press to copy.');
          } finally {
            setIsGenerating(false);
          }
        },
        'image/png',
        1.0
      );
    } catch (e) {
      console.error('Failed to copy image:', e);
      setIsGenerating(false);
    }
  };

  const handlePreviewFullRes = async () => {
    try {
      setIsGenerating(true);
      const canvas = await generateAtharCanvas(athar, {
        theme: selectedTheme,
        aspect: selectedAspect,
        template: selectedTemplate,
      });

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          setGeneratedImageUrl(url);
          setStatusMessage('High-resolution card generated below — right-click or long-press to save.');
          setIsGenerating(false);
        },
        'image/png',
        1.0
      );
    } catch (err) {
      console.error(err);
      setIsGenerating(false);
    }
  };

  const handleCopyText = () => {
    const formatted = `${athar.arabicText}\n\n${athar.englishText}\n\n— ${athar.speaker}${athar.speakerTitle ? ` (${athar.speakerTitle})` : ''}\nReference: ${athar.source}\n\n[Dār al-Waḥī - Translations & Athār]`;
    void copyTextToClipboard(formatted);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Athār from ${athar.speaker}`,
          text: `${athar.englishText}\n\n— ${athar.speaker}\n${athar.source}`,
          url: window.location.origin,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[2px] max-w-2xl w-full shadow-2xl border border-[#E5E5E5] flex flex-col max-h-[95vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#222222] text-white border-b border-[#333333] shrink-0">
          <div>
            <h3 className="font-heading text-base sm:text-lg font-semibold">
              Share Athār of the Day
            </h3>
            <p className="text-xs text-white/65">
              Download formatted quotation cards or share the narration
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/70 hover:text-white transition-colors cursor-pointer"
            title="Close"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto bg-[#F8F8F8]">
          {/* Aspect Ratio */}
          <div className="bg-white p-4 rounded-[2px] border border-[#E5E5E5] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666]">
                Size &amp; Format
              </span>
              <span className="text-xs text-[#666666] tabular-nums">
                {currentAspectCfg.width} &times; {currentAspectCfg.height}px
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'square', label: 'Square', ratio: '1:1', sub: 'Feed Post', icon: Square },
                { id: 'portrait', label: 'Portrait', ratio: '4:5', sub: 'Tall Feed', icon: RectangleVertical },
                { id: 'story', label: 'Story / Reel', ratio: '9:16', sub: 'Vertical', icon: Smartphone },
                { id: 'landscape', label: 'Landscape', ratio: '16:9', sub: 'Wide', icon: Maximize2 },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = selectedAspect === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedAspect(opt.id as CardAspect);
                      setGeneratedImageUrl(null);
                    }}
                    className={`p-2.5 rounded-[2px] text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#222222] border-[#222222] text-white'
                        : 'bg-[#F8F8F8] border-[#E5E5E5] hover:border-[#222222] text-[#292929]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#B2A07A]' : 'text-[#666666]'}`} />
                      <span className={`text-[10px] font-mono ${active ? 'text-[#B2A07A]' : 'text-[#666666]'}`}>
                        {opt.ratio}
                      </span>
                    </div>
                    <span className="text-xs font-semibold block">{opt.label}</span>
                    <span className={`text-[10px] block truncate ${active ? 'text-white/65' : 'text-[#666666]'}`}>
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template & Palette */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-[2px] border border-[#E5E5E5]">
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666] block">
                Template
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'classical', label: 'Classical Frame' },
                  { id: 'modern', label: 'Modern Clean' },
                  { id: 'spotlight', label: 'Quote Spotlight' },
                  { id: 'traditional', label: 'Crest Banner' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(t.id as CardTemplate);
                      setGeneratedImageUrl(null);
                    }}
                    className={`px-2.5 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedTemplate === t.id
                        ? 'bg-[#222222] text-white border-[#222222]'
                        : 'bg-[#F8F8F8] text-[#292929] border-[#E5E5E5] hover:border-[#222222]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666] block">
                Card Palette
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'midnight', label: 'Charcoal', dot: '#B2A07A' },
                  { id: 'parchment', label: 'Parchment', dot: '#8E7B55' },
                  { id: 'emerald', label: 'Emerald', dot: '#d4af37' },
                  { id: 'burgundy', label: 'Burgundy', dot: '#d4af37' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(p.id as PosterTheme);
                      setGeneratedImageUrl(null);
                    }}
                    className={`px-2.5 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                      selectedTheme === p.id
                        ? 'bg-[#222222] text-white border-[#222222]'
                        : 'bg-[#F8F8F8] text-[#292929] border-[#E5E5E5] hover:border-[#222222]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.dot }} />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex flex-col items-center justify-center p-4 sm:p-5 bg-[#EFEFEF] rounded-[2px] border border-[#E0E0E0]">
            <div
              className={`w-full relative shadow-lg rounded-[2px] p-5 sm:p-7 flex flex-col justify-between select-none ${
                selectedAspect === 'square'
                  ? 'max-w-md aspect-square'
                  : selectedAspect === 'portrait'
                    ? 'max-w-sm aspect-[4/5]'
                    : selectedAspect === 'story'
                      ? 'max-w-[300px] aspect-[9/16]'
                      : 'max-w-xl aspect-[16/9]'
              } ${
                selectedTheme === 'emerald'
                  ? 'bg-[#092e22] text-[#f1f6f3]'
                  : selectedTheme === 'parchment'
                    ? 'bg-[#fcf7ec] text-[#2b2216]'
                    : selectedTheme === 'midnight'
                      ? 'bg-[#18191C] text-[#f0f4f8]'
                      : 'bg-[#210c14] text-[#f8ecee]'
              } ${
                selectedTemplate === 'classical' || selectedTemplate === 'traditional'
                  ? 'border-2 border-[#B2A07A]/80'
                  : 'border border-white/15'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-2 border-current/20 mb-2">
                <span className="font-brand text-xs font-bold tracking-normal text-[#C9B58C]">
                  Dār al-Waḥī &middot; Āthār
                </span>
                <span className="text-[10px] font-medium opacity-75">{athar.category}</span>
              </div>

              <div className="my-auto py-2 flex flex-col justify-center text-center">
                <p dir="rtl" className="font-arabic leading-[2.0] text-lg sm:text-xl mb-3">
                  {athar.arabicText}
                </p>
                <div className="w-12 h-px bg-[#B2A07A]/60 mx-auto my-2" />
                <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                  “{toCurlyQuotes(athar.englishText.replace(/^[“"]|[”"]$/g, ''))}”
                </p>
              </div>

              <div className="pt-2 border-t border-current/20 flex flex-col space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-heading text-xs sm:text-sm font-semibold text-[#C9B58C] truncate">
                    {toCurlyQuotes(athar.speaker)}
                  </span>
                  <span className="text-[10px] opacity-80 italic truncate">
                    {toCurlyQuotes(athar.source)}
                  </span>
                </div>
                {athar.speakerTitle && (
                  <span className="text-[9px] opacity-65 italic truncate">
                    {toCurlyQuotes(athar.speakerTitle)}
                  </span>
                )}
              </div>
            </div>

            {generatedImageUrl && (
              <div className="mt-4 p-4 bg-white border border-[#E5E5E5] rounded-[2px] w-full text-center">
                <p className="text-xs font-semibold text-[#222222] mb-1">High-Resolution Card Ready</p>
                <p className="text-[11px] text-[#666666] mb-3">
                  Right-click or long-press the image below to save directly.
                </p>
                <div className="flex justify-center">
                  <img
                    src={generatedImageUrl}
                    alt={`Athar poster - ${athar.speaker}`}
                    className="max-h-48 border border-[#E5E5E5] object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {statusMessage && (
            <div className="flex items-start gap-2 p-3 bg-white border border-[#B2A07A] rounded-[2px] text-xs text-[#222222]">
              <AlertCircle className="w-4 h-4 text-[#8E7B55] shrink-0 mt-0.5" />
              <span className="leading-snug">{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 border-t border-[#E5E5E5] bg-white space-y-3 shrink-0">
          <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isGenerating}
              className="col-span-2 sm:flex-1 inline-flex items-center justify-center gap-2 px-5 min-h-[42px] sm:min-h-0 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Rendering...</span>
                </>
              ) : downloadSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#B2A07A]" />
                  <span>Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[#B2A07A]" />
                  <span>Download {currentAspectCfg.label}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyImage}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] sm:min-h-0 py-2.5 bg-[#F8F8F8] hover:border-[#222222] border border-[#E5E5E5] text-[#292929] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {copiedImage ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Image</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePreviewFullRes}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] sm:min-h-0 py-2.5 bg-[#F8F8F8] hover:border-[#222222] border border-[#E5E5E5] text-[#292929] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview PNG</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={handleCopyText}
              className="text-[#666666] hover:text-[#222222] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-700">Text Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy text only</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWebShare}
              className="text-[#666666] hover:text-[#222222] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share via device</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
