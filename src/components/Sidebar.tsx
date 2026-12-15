import { X, Bookmark, Library, ChevronDown, Users, Layers, Newspaper, PlayCircle, Headphones, Download, Quote, BookOpen, PenTool, BookMarked, Compass, Highlighter } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useBookmarks } from '../hooks/useBookmarks';
import { useAllNotes, hasMeaningfulNoteContent } from '../hooks/useNotes';
import { useHighlights } from '../hooks/useHighlights';
import { Logo } from './Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormatOption {
  id: 'article' | 'video' | 'audio' | 'pdf' | 'quote' | 'short treatise';
  label: string;
  icon: typeof BookOpen;
}

const FORMAT_OPTIONS: FormatOption[] = [
  { id: 'pdf', label: 'PDFs & Treatises', icon: Download },
  { id: 'quote', label: 'Quotes & Āthār', icon: Quote },
  { id: 'short treatise', label: 'Short Treatises', icon: BookOpen },
  { id: 'article', label: 'Articles', icon: Newspaper },
  { id: 'video', label: 'Videos', icon: PlayCircle },
  { id: 'audio', label: 'Audios', icon: Headphones },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { bookmarks } = useBookmarks();
  const { notes } = useAllNotes();
  const { allHighlights } = useHighlights();
  const notesCount = notes.filter(
    (n) => !n.documentId || hasMeaningfulNoteContent(n.content)
  ).length;
  const [isFormatsOpen, setIsFormatsOpen] = useState(true);
  const [openFormatDropdown, setOpenFormatDropdown] = useState<string | null>(null);
  const [isTranslatorsOpen, setIsTranslatorsOpen] = useState(true);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleFormatNav = (tag: string, translator: string = 'all') => {
    const params = new URLSearchParams();
    if (tag !== 'all') params.set('tag', tag);
    if (translator !== 'all') params.set('translator', translator);
    const query = params.toString() ? `?${params.toString()}` : '';
    navigate(`/search${query}`);
    onClose();
  };

  const handleTranslatorNav = (translator: string) => {
    if (translator === 'all') {
      navigate('/search');
    } else {
      navigate(`/search?translator=${encodeURIComponent(translator)}`);
    }
    onClose();
  };

  const handleCategoryNav = (category: string) => {
    navigate(`/search?category=${encodeURIComponent(category)}`);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 transition-opacity duration-200 z-40 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        aria-label="Archive Navigation"
        className={`fixed inset-y-0 left-0 w-[84vw] max-w-80 bg-white text-[#292929] border-r border-[#E5E5E5] shadow-xl transform transition-transform duration-200 ease-out z-50 overflow-y-auto overscroll-contain flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center px-5 py-3.5 bg-[#222222] text-white border-b border-[#333333] sticky top-0 z-10">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 text-white hover:text-[#B2A07A] transition-colors"
          >
            <Logo variant="mark" theme="light" className="w-5 h-8" />
            <span className="font-brand text-[18px] font-bold tracking-normal">Dār al-Waḥī</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-white/80 hover:text-white transition-colors cursor-pointer touch-manipulation"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 py-6 px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] space-y-7">
          {/* PERSONAL STUDY */}
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5]">
              <Bookmark className="w-3.5 h-3.5 text-[#8E7B55]" />
              <span>Personal Study</span>
            </div>
            <ul className="space-y-1.5 text-sm text-[#292929]">
              <li>
                <Link
                  to="/bookmarks"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center justify-between py-1.5"
                >
                  <span>Study Desk · Bookmarks</span>
                  {bookmarks.length > 0 && (
                    <span className="text-xs font-semibold text-[#8E7B55] tabular-nums">
                      {bookmarks.length}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link
                  to="/notes"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center justify-between py-1.5"
                >
                  <span className="flex items-center gap-2">
                    <PenTool className="w-3.5 h-3.5 text-[#666666]" />
                    <span>Study Notes</span>
                  </span>
                  {notesCount > 0 && (
                    <span className="text-xs font-semibold text-[#8E7B55] tabular-nums">
                      {notesCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link
                  to="/study?tab=highlights"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center justify-between py-1.5"
                >
                  <span className="flex items-center gap-2">
                    <Highlighter className="w-3.5 h-3.5 text-[#666666]" />
                    <span>Passage Highlights</span>
                  </span>
                  {allHighlights.length > 0 && (
                    <span className="text-xs font-semibold text-[#8E7B55] tabular-nums">
                      {allHighlights.length}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link
                  to="/study?tab=flashcards"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center justify-between py-1.5"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-[#666666]" />
                    <span>Flashcards &amp; Review</span>
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* ARCHIVE INDEXES & GUIDED READING */}
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5]">
              <BookMarked className="w-3.5 h-3.5 text-[#8E7B55]" />
              <span>Indexes &amp; Tracks</span>
            </div>
            <ul className="space-y-1.5 text-sm text-[#292929]">
              <li>
                <Link
                  to="/scholars"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center gap-2 py-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Scholars &amp; Ṭabaqāt</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/sources"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center gap-2 py-1.5"
                >
                  <BookMarked className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Source &amp; Book Index</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/tracks"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center gap-2 py-1.5"
                >
                  <Compass className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Curated Study Tracks</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/glossary"
                  onClick={onClose}
                  className="hover:text-[#8E7B55] transition-colors flex items-center gap-2 py-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Glossary of Terms</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* CONTENT FORMATS */}
          <div>
            <button
              onClick={() => setIsFormatsOpen(!isFormatsOpen)}
              className="flex items-center justify-between w-full text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5] group cursor-pointer hover:text-[#222222] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Content Formats</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#666666] transition-transform duration-200 ${
                  isFormatsOpen ? 'rotate-180 text-[#222222]' : ''
                }`}
              />
            </button>

            <div
              className={`grid transition-all duration-200 ease-in-out ${
                isFormatsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <ul className="space-y-1.5 text-sm text-[#292929] overflow-hidden">
                <li>
                  <button
                    onClick={() => handleFormatNav('all')}
                    className="hover:text-[#8E7B55] transition-colors text-left block w-full py-1.5 font-medium cursor-pointer"
                  >
                    All Publications
                  </button>
                </li>

                {FORMAT_OPTIONS.map((fmt) => {
                  const IconComponent = fmt.icon;
                  const isExpanded = openFormatDropdown === fmt.id;

                  return (
                    <li key={fmt.id}>
                      <div className="flex items-center justify-between group">
                        <button
                          onClick={() => handleFormatNav(fmt.id, 'all')}
                          className="flex items-center gap-2.5 hover:text-[#8E7B55] transition-colors text-left flex-1 py-1.5 cursor-pointer"
                        >
                          <IconComponent className="w-3.5 h-3.5 text-[#666666] group-hover:text-[#8E7B55] transition-colors shrink-0" />
                          <span>{fmt.label}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenFormatDropdown(isExpanded ? null : fmt.id);
                          }}
                          className="p-1 text-[#666666] hover:text-[#222222] transition-colors cursor-pointer"
                          title={`Filter ${fmt.label} by translator`}
                          aria-label={`Filter ${fmt.label} by translator`}
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[#222222]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <div
                        className={`grid transition-all duration-200 ease-in-out ${
                          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <ul className="pl-5 ml-1.5 space-y-1 border-l border-[#E5E5E5] overflow-hidden my-1 text-xs text-[#666666]">
                          <li>
                            <button
                              onClick={() => handleFormatNav(fmt.id, 'all')}
                              className="hover:text-[#222222] transition-colors text-left block w-full py-1 cursor-pointer"
                            >
                              All Translators
                            </button>
                          </li>
                          <li>
                            <button
                              onClick={() => handleFormatNav(fmt.id, 'Abu_Talhah')}
                              className="hover:text-[#222222] transition-colors text-left block w-full py-1 cursor-pointer"
                            >
                              Abū Ṭalḥah al-ʾAfġhānī
                            </button>
                          </li>
                          <li>
                            <button
                              onClick={() => handleFormatNav(fmt.id, 'Abu_Mundhir')}
                              className="hover:text-[#222222] transition-colors text-left block w-full py-1 cursor-pointer"
                            >
                              Abū Mundhir ar-Ruwāndī
                            </button>
                          </li>
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* TRANSLATORS */}
          <div>
            <button
              onClick={() => setIsTranslatorsOpen(!isTranslatorsOpen)}
              className="flex items-center justify-between w-full text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5] group cursor-pointer hover:text-[#222222] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Translators</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#666666] transition-transform duration-200 ${
                  isTranslatorsOpen ? 'rotate-180 text-[#222222]' : ''
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-200 ease-in-out ${
                isTranslatorsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <ul className="space-y-1.5 text-sm text-[#292929] overflow-hidden">
                <li>
                  <button
                    onClick={() => handleTranslatorNav('all')}
                    className="hover:text-[#8E7B55] transition-colors text-left block w-full py-1.5 cursor-pointer"
                  >
                    All Translators
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTranslatorNav('Abu_Talhah')}
                    className="hover:text-[#8E7B55] transition-colors text-left block w-full py-1.5 cursor-pointer font-medium"
                  >
                    Abū Ṭalḥah al-ʾAfġhānī
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTranslatorNav('Abu_Mundhir')}
                    className="hover:text-[#8E7B55] transition-colors text-left block w-full py-1.5 cursor-pointer font-medium"
                  >
                    Abū Mundhir ar-Ruwāndī
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* CATEGORIES */}
          <div>
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center justify-between w-full text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5] group cursor-pointer hover:text-[#222222] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Library className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Subjects</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#666666] transition-transform duration-200 ${
                  isCategoriesOpen ? 'rotate-180 text-[#222222]' : ''
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-200 ease-in-out ${
                isCategoriesOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <ul className="space-y-1 text-sm text-[#292929] overflow-hidden">
                {['ʿAqīdah', 'al-Sunnah', 'Uṣool', 'Ḥadīth', 'Heart-Softeners'].map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => handleCategoryNav(cat)}
                      className="hover:text-[#8E7B55] transition-colors text-left block w-full py-1.5 cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* CHANNELS & SOCIALS */}
          <div className="pt-2">
            <div className="text-[11px] font-semibold text-[#666666] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-[#E5E5E5]">
              Channels & Socials
            </div>

            <div className="space-y-3">
              <div className="bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] p-3">
                <p className="text-xs font-semibold text-[#222222] mb-2">Abū Mundhir ar-Ruwāndī</p>
                <div className="flex items-center gap-2">
                  <a
                    href="https://www.tiktok.com/@wahyite"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:border-[#222222] border border-[#E5E5E5] rounded-[2px] text-[11px] font-medium text-[#292929] transition-colors"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.6a6.34 6.34 0 0 0 6.34-6.32V8.62a8.28 8.28 0 0 0 3.91 1.07V6.69z" />
                    </svg>
                    <span>TikTok</span>
                  </a>
                  <a
                    href="https://www.instagram.com/wahyite"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:border-[#222222] border border-[#E5E5E5] rounded-[2px] text-[11px] font-medium text-[#292929] transition-colors"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                </div>
              </div>

              <div className="bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] p-3">
                <p className="text-xs font-semibold text-[#222222] mb-2">Abū Ṭalḥah al-ʾAfġhānī</p>
                <div className="flex items-center gap-2">
                  <a
                    href="https://www.tiktok.com/@abu_talhah.1430"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:border-[#222222] border border-[#E5E5E5] rounded-[2px] text-[11px] font-medium text-[#292929] transition-colors"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.6a6.34 6.34 0 0 0 6.34-6.32V8.62a8.28 8.28 0 0 0 3.91 1.07V6.69z" />
                    </svg>
                    <span>TikTok</span>
                  </a>
                  <a
                    href="https://www.instagram.com/kulfiking99"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:border-[#222222] border border-[#E5E5E5] rounded-[2px] text-[11px] font-medium text-[#292929] transition-colors"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
