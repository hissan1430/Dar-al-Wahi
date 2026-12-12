import { Home, Bookmark, BookOpen, Layers, PenTool } from 'lucide-react';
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
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Library', icon: Layers },
    { to: '/glossary', label: 'Glossary', icon: BookOpen },
    {
      to: '/bookmarks',
      label: 'Bookmarks',
      icon: Bookmark,
      count: bookmarks.length > 0 ? bookmarks.length : undefined,
    },
    { to: '/notes', label: 'Notes', icon: PenTool },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E5E5E5] pb-[env(safe-area-inset-bottom)] print:hidden"
    >
      <div className="grid grid-cols-5 max-w-md mx-auto">
        {navItems.map((item) => {
          const active = isCurrent(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center py-2.5 transition-colors touch-manipulation ${
                active ? 'text-[#222222]' : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 left-3 right-3 h-[2px] bg-[#B2A07A]"
                  aria-hidden="true"
                />
              )}
              <div className="relative">
                <Icon className={`w-4 h-4 ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
                {item.count !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 text-[9px] font-bold text-[#8E7B55] tabular-nums">
                    {item.count > 9 ? '9+' : item.count}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-wide ${active ? 'font-semibold' : 'font-normal'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
