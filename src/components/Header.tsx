import { Search, Menu } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Logo } from './Logo';
import { useBookmarks } from '../hooks/useBookmarks';

interface HeaderProps {
  onSearch?: (query: string) => void;
}

export function Header(_props: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { bookmarks } = useBookmarks();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Library' },
    { to: '/glossary', label: 'Glossary' },
    {
      to: '/bookmarks',
      label: bookmarks.length > 0 ? `Bookmarks (${bookmarks.length})` : 'Bookmarks',
    },
    { to: '/notes', label: 'Notes' },
  ];

  const handleSearchAction = () => {
    if (location.pathname === '/') {
      const searchEl = document.getElementById('editorial-home-search');
      if (searchEl) {
        searchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchEl.focus();
        return;
      }
    }
    navigate('/search');
  };

  return (
    <>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <header className="bg-[#222222] text-white border-b border-[#333333] md:sticky md:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-3 sm:gap-4">
            {/* Zone 1: Menu Trigger + Brand */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex items-center justify-center min-h-[44px] min-w-[44px] text-white/85 hover:text-[#B2A07A] transition-colors -ml-2.5 rounded-[2px] hover:bg-white/5 cursor-pointer touch-manipulation"
                title="Browse Archive & Categories"
                aria-label="Open navigation drawer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                to="/"
                className="flex items-center hover:opacity-95 transition-opacity"
                aria-label="Dār al-Waḥī Home"
              >
                <Logo variant="horizontal" theme="light" />
              </Link>
            </div>

            {/* Zone 2: Center Single-Line Navigation */}
            <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 lg:gap-7">
              {navLinks.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative py-5 text-[13px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                      active
                        ? 'text-[#B2A07A]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={handleSearchAction}
                className="inline-flex items-center justify-center gap-2 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 px-2.5 sm:px-3.5 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-white/90 hover:text-white border border-white/20 hover:border-[#B2A07A] bg-transparent hover:bg-white/5 rounded-[2px] transition-colors cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                aria-label="Search Library"
              >
                <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#B2A07A]" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
