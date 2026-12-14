import { Home, Bookmark, BookOpen, Layers } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useReadingMode } from '../context/ReadingModeContext';
import { useBookmarks } from '../hooks/useBookmarks';

export function MobileBottomNav() {
  const location = useLocation();
  const { isReadingMode } = useReadingMode();
  const { bookmarks } = useBookmarks();

  if (isReadingMode) {
    return null;
  }

  const isCurrent = (path: string) => {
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

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Library', icon: Layers },
    { to: '/glossary', label: 'Glossary', icon: BookOpen },
    {
      to: '/study',
      label: 'Study',
      icon: Bookmark,
      count: bookmarks.length > 0 ? bookmarks.length : undefined,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] pb-[env(safe-area-inset-bottom)] print:hidden"
    >
      <div className="grid grid-cols-4 max-w-lg mx-auto">
        {navItems.map((item) => {
          const active = isCurrent(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center min-h-[56px] py-2 transition-colors touch-manipulation active:bg-[#F8F8F8] ${
                active ? 'text-[#222222]' : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 left-2.5 right-2.5 h-[2px] bg-[#8E7B55]"
                  aria-hidden="true"
                />
              )}
              <div className="relative">
                <Icon className={`w-[19px] h-[19px] ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
                {item.count !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 text-[10px] font-bold text-[#8E7B55] tabular-nums">
                    {item.count > 9 ? '9+' : item.count}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] mt-1 leading-none tracking-wide ${
                  active ? 'font-semibold text-[#1E1E1E]' : 'font-normal'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
