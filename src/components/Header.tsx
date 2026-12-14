import { Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Logo } from './Logo';
import { useBookmarks } from '../hooks/useBookmarks';

interface HeaderProps {
  onSearch?: (query: string) => void;
}

export function Header(_props: HeaderProps) {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { bookmarks } = useBookmarks();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/study') {
      return (
        location.pathname.startsWith('/study') ||
        location.pathname.startsWith('/bookmarks') ||
        location.pathname.startsWith('/notes')
      );
    }
    return location.pathname.startsWith(path);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Library' },
    { to: '/scholars', label: 'Scholars' },
    { to: '/glossary', label: 'Glossary' },
    {
      to: '/study',
      label: bookmarks.length > 0 ? `Study (${bookmarks.length})` : 'Study',
    },
  ];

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
          </div>
        </div>
      </header>
    </>
  );
}
