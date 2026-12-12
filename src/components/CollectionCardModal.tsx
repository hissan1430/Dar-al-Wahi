import { useState } from 'react';
import { ContentItem } from '../data';
import { toCurlyQuotes } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  X,
  Download,
  Copy,
  Check,
  ExternalLink,
  Square,
  RectangleVertical,
  Smartphone,
  Maximize2,
  AlertCircle,
} from 'lucide-react';
import {
  PosterTheme,
  CardAspect,
  CardTemplate,
  ASPECT_CONFIGS,
  downloadCanvasAsPng,
} from '../utils/atharCanvasGenerator';
import { generateCollectionCardCanvas } from '../utils/collectionCardGenerator';

interface CollectionCardModalProps {
  item: ContentItem;
  isOpen: boolean;
  onClose: () => void;
}

export function CollectionCardModal({ item, isOpen, onClose }: CollectionCardModalProps) {
  const [selectedTheme, setSelectedTheme] = useState<PosterTheme>('midnight');
  const [selectedAspect, setSelectedAspect] = useState<CardAspect>(
    item.imageUrl ? 'landscape' : 'square'
  );
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>('classical');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentAspectCfg = ASPECT_CONFIGS[selectedAspect];
  const hasImage = !!item.imageUrl;

  const handleDownload = async () => {
    try {
      setIsGenerating(true);
      setStatusMessage(null);
      setDownloadSuccess(false);

      const canvas = await generateCollectionCardCanvas(item, {
        theme: selectedTheme,
        aspect: selectedAspect,
        template: selectedTemplate,
      });

      const cleanTitle = item.title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30);
      const filename = `${cleanTitle}_${selectedAspect}_${selectedTemplate}.png`;

      const result = await downloadCanvasAsPng(canvas, filename);
      if (result.blobUrl) {
        setGeneratedImageUrl(result.blobUrl);
      }

      setDownloadSuccess(true);
      setStatusMessage('Download started. You can also right-click or long-press the rendered card below.');
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to export card:', err);
      setStatusMessage('Could not trigger automatic download. Try opening in a new tab or copying text.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      setIsGenerating(true);
      const canvas = await generateCollectionCardCanvas(item, {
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
              link.download = `${item.title.replace(/[^a-zA-Z0-9]/g, '_')}_${selectedAspect}.png`;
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

  const handleOpenImageInNewTab = async () => {
    try {
      setIsGenerating(true);
      const canvas = await generateCollectionCardCanvas(item, {
        theme: selectedTheme,
        aspect: selectedAspect,
        template: selectedTemplate,
      });

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          setGeneratedImageUrl(url);
          setStatusMessage('High-resolution card ready below — right-click or long-press to save.');
          setIsGenerating(false);
        },
        'image/png',
        1.0
      );
    } catch (e) {
      console.error('Failed to render image:', e);
      setIsGenerating(false);
    }
  };

  const handleCopyText = () => {
    const textLines = [
      item.title,
      '',
      item.arabicText ? `${item.arabicText}\n` : '',
      item.englishText || item.summary || '',
      '',
      item.author || item.speaker ? `Author/Speaker: ${item.author || item.speaker}` : '',
      item.translator && item.translator !== 'None'
        ? `Translator: ${
            item.translatorName ||
            (item.translator === 'Abu_Mundhir' ? 'Abū Mundhir ar-Ruwāndī' : 'Abū Ṭalḥah al-ʾAfġhānī')
          }`
        : '',
      item.citation ? `Source: ${item.citation}` : '',
      '— Dār al-Waḥī',
    ]
      .filter(Boolean)
      .join('\n');

    void copyTextToClipboard(textLines);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const translatorLabel = item.translatorName
    ? item.translatorName
    : item.translator === 'Abu_Mundhir'
      ? 'Abū Mundhir ar-Ruwāndī'
      : item.translator === 'Abu_Talhah'
        ? 'Abū Ṭalḥah al-ʾAfġhānī'
        : 'Dār al-Waḥī';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-[2px] shadow-2xl overflow-hidden border border-[#E5E5E5] flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#E5E5E5] bg-[#222222] text-white shrink-0">
          <div>
            <h3 className="font-heading font-semibold text-base sm:text-lg">
              Export Publication Card
            </h3>
            <p className="text-xs text-white/65">
              High-resolution card layouts for sharing and archiving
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
        <div className="overflow-y-auto p-4 sm:p-6 space-y-4 flex-1 bg-[#F8F8F8]">
          {statusMessage && (
            <div className="bg-white border border-[#B2A07A] text-[#222222] px-4 py-2.5 rounded-[2px] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#8E7B55]" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Aspect Selector */}
          <div className="bg-white p-4 rounded-[2px] border border-[#E5E5E5] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-[0.1em]">
                Format &amp; Aspect Ratio
              </span>
              <span className="text-xs text-[#666666] tabular-nums">
                {currentAspectCfg.width} &times; {currentAspectCfg.height}px
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'landscape', label: 'Landscape', ratio: '16:9', sub: 'Wide / Dual Pane', icon: Maximize2 },
                { id: 'square', label: 'Square', ratio: '1:1', sub: 'Feed Post', icon: Square },
                { id: 'portrait', label: 'Portrait', ratio: '4:5', sub: 'Tall Feed', icon: RectangleVertical },
                { id: 'story', label: 'Story / Reel', ratio: '9:16', sub: 'Vertical', icon: Smartphone },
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
              <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-[0.1em] block">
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
              <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-[0.1em] block">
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

          {/* Live Preview */}
          <div className="flex flex-col items-center justify-center p-4 sm:p-5 bg-[#EFEFEF] rounded-[2px] border border-[#E0E0E0]">
            <div
              className={`w-full relative shadow-lg rounded-[2px] p-5 sm:p-6 flex flex-col justify-between select-none ${
                selectedAspect === 'landscape'
                  ? 'max-w-3xl aspect-[16/9]'
                  : selectedAspect === 'square'
                    ? 'max-w-md aspect-square'
                    : selectedAspect === 'portrait'
                      ? 'max-w-sm aspect-[4/5]'
                      : 'max-w-[320px] aspect-[9/16]'
              } ${
                selectedTheme === 'emerald'
                  ? 'bg-[#092e22] text-[#f1f6f3]'
                  : selectedTheme === 'parchment'
                    ? 'bg-[#fcf7ec] text-[#241a10]'
                    : selectedTheme === 'midnight'
                      ? 'bg-[#18191C] text-[#f1f5f9]'
                      : 'bg-[#210c14] text-[#f8ecee]'
              } ${
                selectedTemplate === 'classical' || selectedTemplate === 'traditional'
                  ? selectedTheme === 'parchment'
                    ? 'border-2 border-[#B2A07A]'
                    : 'border-2 border-[#B2A07A]/80'
                  : 'border border-white/15'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-2 border-current/20 mb-2">
                <span className="font-brand text-xs font-bold tracking-normal text-[#C9B58C]">
                  {item.translator && item.translator !== 'None'
                    ? `Dār al-Waḥī · ${translatorLabel}`
                    : 'Dār al-Waḥī'}
                </span>
                <span className="text-[10px] font-semibold opacity-75">{item.category}</span>
              </div>

              {selectedAspect === 'landscape' && hasImage ? (
                <div className="grid grid-cols-12 gap-4 items-center my-auto py-2">
                  <div className="col-span-5 flex justify-center">
                    <div className="w-full overflow-hidden border border-current/25 bg-black/20 max-h-56 flex items-center justify-center">
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-contain" />
                    </div>
                  </div>
                  <div className="col-span-7 flex flex-col justify-center space-y-2">
                    <h4 className="font-heading font-semibold text-sm sm:text-base leading-snug text-[#C9B58C]">
                      {toCurlyQuotes(item.title)}
                    </h4>
                    {item.arabicText && (
                      <p dir="rtl" className="font-arabic text-sm sm:text-base leading-relaxed opacity-95 line-clamp-3">
                        {item.arabicText}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm leading-relaxed opacity-90 line-clamp-4">
                      {toCurlyQuotes(item.englishText || item.summary)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center my-auto py-2 space-y-2">
                  {hasImage && (
                    <div
                      className={`overflow-hidden border border-current/25 bg-black/20 ${
                        selectedAspect === 'story' ? 'max-h-48' : 'max-h-36'
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={toCurlyQuotes(item.title)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <h4 className="font-heading font-semibold text-sm sm:text-base leading-snug text-[#C9B58C]">
                    {toCurlyQuotes(item.title)}
                  </h4>
                  {item.arabicText && (
                    <p dir="rtl" className="font-arabic text-sm sm:text-base leading-relaxed opacity-95 line-clamp-3">
                      {item.arabicText}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm leading-relaxed opacity-90 line-clamp-3">
                    {toCurlyQuotes(item.englishText || item.summary)}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-current/20 flex items-center justify-between text-[10px] opacity-80">
                <span className="font-semibold truncate max-w-[50%]">
                  {toCurlyQuotes(item.author || item.speaker || 'Classical Statement')}
                </span>
                <span className="italic truncate max-w-[45%]">
                  {toCurlyQuotes(item.citation || 'Dār al-Waḥī')}
                </span>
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
                    alt={`Collection card - ${item.title}`}
                    className="max-h-48 border border-[#E5E5E5] object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-[#E5E5E5] bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyText}
            className="text-xs text-[#666666] hover:text-[#222222] font-semibold inline-flex items-center gap-1.5 order-2 sm:order-1 transition-colors cursor-pointer"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-emerald-700">Text Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy text &amp; citation</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto order-1 sm:order-2 pb-[env(safe-area-inset-bottom)] sm:pb-0">
            <button
              type="button"
              onClick={handleOpenImageInNewTab}
              disabled={isGenerating}
              className="flex-1 sm:flex-initial justify-center px-3 min-h-[40px] sm:min-h-0 py-2 bg-[#F8F8F8] hover:border-[#222222] border border-[#E5E5E5] text-[#292929] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview PNG</span>
            </button>

            <button
              type="button"
              onClick={handleCopyImage}
              disabled={isGenerating}
              className="flex-1 sm:flex-initial justify-center px-3 min-h-[40px] sm:min-h-0 py-2 bg-[#F8F8F8] hover:border-[#222222] border border-[#E5E5E5] text-[#292929] text-xs font-semibold rounded-[2px] transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
              onClick={handleDownload}
              disabled={isGenerating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[42px] sm:min-h-0 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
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
          </div>
        </div>
      </div>
    </div>
  );
}
