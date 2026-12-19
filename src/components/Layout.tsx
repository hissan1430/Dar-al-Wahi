import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { OfflineIndicator } from './OfflineIndicator';
import { MobileBottomNav } from './MobileBottomNav';
import { useReadingMode } from '../context/ReadingModeContext';
import { isPublicationPathname } from '../utils/slugs';
import { BookOpen, X } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { isReadingMode, toggleReadingMode } = useReadingMode();
  const location = useLocation();
  const isCreatorStudio = location.pathname.startsWith('/creator-studio');
  const isFullBleedPage =
    location.pathname === '/' ||
    isPublicationPathname(location.pathname) ||
    location.pathname === '/study' ||
    location.pathname === '/bookmarks' ||
    location.pathname === '/notes';

  if (isCreatorStudio) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#292929] selection:bg-[#B2A07A]/30 selection:text-[#222222]">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#292929] selection:bg-[#B2A07A]/30 selection:text-[#222222] pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* In-flow Exit Reading Mode bar when reading mode is active */}
      {isReadingMode && (
        <div className="w-full bg-[#222222] text-white px-4 py-2.5 flex items-center justify-between text-xs border-b border-[#B2A07A]/50 print:hidden">
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[#B2A07A]" />
            <span className="font-semibold uppercase tracking-[0.08em]">Reading Mode</span>
          </div>
          <button
            onClick={toggleReadingMode}
            className="text-white/90 hover:text-[#B2A07A] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-white/20 hover:border-[#B2A07A] px-2.5 py-1 rounded-[2px]"
            title="Exit Reading Mode (or press Esc)"
          >
            <span>Exit</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Standard Header - hidden in Reading Mode */}
      {!isReadingMode && (
        <div className="print:hidden">
          <Header />
        </div>
      )}

      {/* Main Content Area */}
      <main
        className={`flex-1 w-full print:py-0 print:px-0 ${
          isReadingMode
            ? 'max-w-none px-0 py-0'
            : isFullBleedPage
              ? 'w-full'
              : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'
        }`}
      >
        {children}
      </main>

      {/* Standard Footer - hidden in Reading Mode */}
      {!isReadingMode && (
        <div className="print:hidden">
          <Footer />
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />

      <OfflineIndicator />
    </div>
  );
}
