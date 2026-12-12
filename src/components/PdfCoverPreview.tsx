import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toCurlyQuotes } from '../utils/typography';
import { getPdfJs } from '../utils/pdfjs';
import { VERTICAL_CALLIGRAPHY_URL } from './Logo';

interface PdfCoverPreviewProps {
  pdfUrl: string;
  id: string;
  title: string;
  category: string;
  className?: string;
}

const thumbnailMemoryCache = new Map<string, string>();

export function PdfCoverPreview({
  pdfUrl,
  id,
  title,
  category,
  className = '',
}: PdfCoverPreviewProps) {
  const [coverUrl, setCoverUrl] = useState<string | null>(() => {
    return thumbnailMemoryCache.get(pdfUrl) || sessionStorage.getItem(`pdf_cover_${id}`);
  });
  const [loading, setLoading] = useState<boolean>(!coverUrl);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    if (coverUrl) return;

    let isCancelled = false;

    async function loadCover() {
      try {
        setLoading(true);
        setHasError(false);

        const pdfjsLib = await getPdfJs();
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const doc = await loadingTask.promise;
        if (isCancelled) return;

        const page = await doc.getPage(1);
        if (isCancelled) return;

        const unscaledViewport = page.getViewport({ scale: 1 });
        const targetWidth = 640;
        const scale = targetWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          throw new Error('Canvas context unavailable');
        }

        const renderTask = page.render({
          canvasContext: ctx,
          viewport,
        });

        await renderTask.promise;
        if (isCancelled) return;

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        thumbnailMemoryCache.set(pdfUrl, dataUrl);
        try {
          sessionStorage.setItem(`pdf_cover_${id}`, dataUrl);
        } catch {
          // ignore storage quota errors
        }

        setCoverUrl(dataUrl);
        setLoading(false);
      } catch (err) {
        console.warn(`Could not render cover for ${pdfUrl}:`, err);
        if (!isCancelled) {
          setHasError(true);
          setLoading(false);
        }
      }
    }

    loadCover();

    return () => {
      isCancelled = true;
    };
  }, [pdfUrl, id, coverUrl]);

  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={title}
        className={`w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300 ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#222222] flex flex-col items-center justify-center p-5 relative overflow-hidden text-center select-none ${className}`}
    >
      <div className="absolute inset-3 border border-[#B2A07A]/30 pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center max-w-[85%]">
        <div className="mb-2.5 flex items-center justify-center">
          {loading && !hasError ? (
            <Loader2 className="w-4 h-4 text-[#B2A07A] animate-spin" />
          ) : (
            <div className="relative overflow-hidden w-7 h-11 flex items-center justify-center">
              <img
                src={VERTICAL_CALLIGRAPHY_URL}
                alt=""
                aria-hidden="true"
                className="h-[104%] w-auto max-w-none object-contain opacity-90"
              />
            </div>
          )}
        </div>
        <p className="text-xs font-heading font-semibold text-white line-clamp-2 leading-snug">
          {toCurlyQuotes(title)}
        </p>
        <span className="text-[10px] text-[#B2A07A] uppercase tracking-[0.14em] font-semibold mt-1.5">
          {category} &middot; PDF Treatise
        </span>
      </div>
    </div>
  );
}
