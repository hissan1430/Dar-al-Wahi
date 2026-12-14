import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  const handleRefreshCache = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((r) => r.unregister()));
      }
    } catch (e) {
      console.error(e);
    }
    window.location.reload();
  };

  return (
    <footer className="bg-[#222222] text-white/85 border-t-2 border-[#B2A07A] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Column 1: Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <Logo variant="full" theme="light" />
            <p className="text-sm text-white/75 leading-relaxed max-w-md">
              Preserving and translating the heritage of Ahl us-Sunnah wal-Jamāʿah upon the understanding of the Salaf aṣ-Ṣāliḥ.
            </p>
            <p className="text-xs text-white/50 leading-relaxed max-w-md">
              All treatises, āthār, and audio lessons translated with authentic classical references and manuscript scans.
            </p>
          </div>

          {/* Column 2: Archive Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B2A07A]">
              Archive
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-white/75 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/search" className="text-white/75 hover:text-white transition-colors">
                  Full Library
                </Link>
              </li>
              <li>
                <Link to="/scholars" className="text-white/75 hover:text-white transition-colors">
                  Scholars &amp; Ṭabaqāt
                </Link>
              </li>
              <li>
                <Link to="/sources" className="text-white/75 hover:text-white transition-colors">
                  Source &amp; Book Index
                </Link>
              </li>
              <li>
                <Link to="/tracks" className="text-white/75 hover:text-white transition-colors">
                  Study Tracks
                </Link>
              </li>
              <li>
                <Link to="/glossary" className="text-white/75 hover:text-white transition-colors">
                  Glossary
                </Link>
              </li>
              <li>
                <Link to="/study" className="text-white/75 hover:text-white transition-colors">
                  Study Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Translators & Official Channels */}
          <div className="md:col-span-5 space-y-3">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B2A07A]">
              Translators &amp; Channels
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Abū Mundhir ar-Ruwāndī */}
              <div className="border border-white/12 bg-white/[0.03] rounded-[2px] p-4 space-y-3">
                <div className="border-b border-white/10 pb-2">
                  <span className="font-heading text-sm font-semibold text-white block">
                    Abū Mundhir ar-Ruwāndī
                  </span>
                  <span className="text-[11px] text-white/50">Translator</span>
                </div>
                <div className="space-y-2">
                  <a
                    href="https://www.tiktok.com/@wahyite"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 border border-white/15 hover:border-[#B2A07A] rounded-[2px] text-xs text-white/90 hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <svg className="w-3.5 h-3.5 shrink-0 text-[#B2A07A]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.6a6.34 6.34 0 0 0 6.34-6.32V8.62a8.28 8.28 0 0 0 3.91 1.07V6.69z" />
                      </svg>
                      <span className="truncate">TikTok @wahyite</span>
                    </span>
                    <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                  </a>
                  <a
                    href="https://www.instagram.com/wahyite"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 border border-white/15 hover:border-[#B2A07A] rounded-[2px] text-xs text-white/90 hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <svg className="w-3.5 h-3.5 shrink-0 text-[#B2A07A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                      <span className="truncate">Instagram @wahyite</span>
                    </span>
                    <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                  </a>
                </div>
              </div>

              {/* Abū Ṭalḥah al-ʾAfġhānī */}
              <div className="border border-white/12 bg-white/[0.03] rounded-[2px] p-4 space-y-3">
                <div className="border-b border-white/10 pb-2">
                  <span className="font-heading text-sm font-semibold text-white block">
                    Abū Ṭalḥah al-ʾAfġhānī
                  </span>
                  <span className="text-[11px] text-white/50">Translator</span>
                </div>
                <div className="space-y-2">
                  <a
                    href="https://www.tiktok.com/@abu_talhah.1430"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 border border-white/15 hover:border-[#B2A07A] rounded-[2px] text-xs text-white/90 hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <svg className="w-3.5 h-3.5 shrink-0 text-[#B2A07A]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.6a6.34 6.34 0 0 0 6.34-6.32V8.62a8.28 8.28 0 0 0 3.91 1.07V6.69z" />
                      </svg>
                      <span className="truncate">TikTok @abu_talhah.1430</span>
                    </span>
                    <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                  </a>
                  <a
                    href="https://www.instagram.com/kulfiking99"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 border border-white/15 hover:border-[#B2A07A] rounded-[2px] text-xs text-white/90 hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <svg className="w-3.5 h-3.5 shrink-0 text-[#B2A07A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                      <span className="truncate">Instagram @kulfiking99</span>
                    </span>
                    <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/50">
          <span>Dār al-Waḥī &middot; Translations &amp; Classical Āthār</span>
          <button
            onClick={handleRefreshCache}
            className="text-[#B2A07A] hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
            title="Force refresh content and update cache"
          >
            Check for updates
          </button>
        </div>
      </div>
    </footer>
  );
}
