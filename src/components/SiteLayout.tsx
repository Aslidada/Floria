import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  ArrowRight,
  Compass,
  Home,
  BookOpen,
  GitBranch,
  FlaskConical,
} from 'lucide-react';
import type { ExplorerAvatarId } from '../utils/explorerProfiles';
import { ExplorerAvatarBadge } from './ExplorerAvatarBadge';

interface SiteLayoutProps {
  children: ReactNode;
  passportStampCount?: number;
  passportBadgeCount?: number;
  activeExplorerAvatar?: ExplorerAvatarId;
  activeExplorerNickname?: string;
  onOpenPassport?: () => void;
}

export function SiteLayout({
  children,
  passportStampCount = 0,
  passportBadgeCount = 0,
  activeExplorerAvatar = 'otter',
  activeExplorerNickname = 'Curious Otter',
  onOpenPassport,
}: SiteLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu and scroll appropriately on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const timer = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleSectionLink = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const isHomeActive = location.pathname === '/';
  const isTreeActive = location.pathname.startsWith('/tree');
  const isLabActive = location.pathname.startsWith('/lab');
  const isAnimalsActive = location.pathname.startsWith('/animals');
  const isEngineeringActive = import.meta.env.DEV && location.pathname.startsWith('/engineering');

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FFFDF7] text-[#172B24]">
      {/* Skip to content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#15803D] focus:text-white focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>

      {/* Thin top progress bar animating subtly on route changes */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 pointer-events-none overflow-hidden">
        <div
          key={`${location.pathname}${location.search}`}
          className="h-full w-full bg-[#16A34A] origin-left animate-route-progress"
        />
      </div>

      {/* Sticky 3-Zone Top Header */}
      <header
        className={`sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-md transition-[border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-b border-[#EBE4D1] shadow-[0_2px_12px_rgba(23,43,36,0.05)]'
            : 'border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-1.5 sm:gap-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 rounded-xl"
          >
            <span
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-xs"
              aria-hidden="true"
            >
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <span className="font-display text-[15px] sm:text-xl font-bold tracking-tight text-[#172B24]">
              David&apos;s Wild World
            </span>
          </Link>

          {/* Zone 2: Clean single-line text nav links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3B5248]"
          >
            <button
              type="button"
              onClick={() => handleSectionLink('ladder')}
              className="hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1"
            >
              The ladder
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('clues')}
              className="hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1"
            >
              Clues
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('cousins')}
              className="hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1"
            >
              Cousins
            </button>
            <Link
              to="/tree"
              className={`transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1 ${
                isTreeActive
                  ? 'text-[#15803D] font-semibold underline decoration-[#16A34A] decoration-2 underline-offset-8'
                  : 'hover:text-[#15803D]'
              }`}
            >
              Tree of life
            </Link>
            <Link
              to="/lab"
              className={`transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1 ${
                isLabActive
                  ? 'text-[#15803D] font-semibold underline decoration-[#16A34A] decoration-2 underline-offset-8'
                  : 'hover:text-[#15803D]'
              }`}
            >
              Discovery lab
            </Link>
            {import.meta.env.DEV && (
              <Link
                to="/engineering"
                data-testid="nav-engineering-link"
                className={`transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-md px-1 py-1 ${
                  isEngineeringActive
                    ? 'text-[#15803D] font-semibold underline decoration-[#16A34A] decoration-2 underline-offset-8'
                    : 'hover:text-[#15803D]'
                }`}
              >
                Engineering
              </Link>
            )}
          </nav>

          {/* Zone 3: Field Passport + Primary Field Guide Action + Mobile Hamburger */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {onOpenPassport && (
              <button
                type="button"
                onClick={onOpenPassport}
                data-testid="open-passport-btn"
                aria-label={`Open ${activeExplorerNickname}'s Field Passport (${passportStampCount} animals stamped, ${passportBadgeCount} badges earned)`}
                className="hidden lg:inline-flex items-center justify-center gap-2 px-3 h-11 rounded-2xl border border-[#DFD7BF] bg-white text-[#172B24] text-sm font-semibold hover:bg-[#FAF5E4] hover:border-[#C9BFA0] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
              >
                <ExplorerAvatarBadge avatarId={activeExplorerAvatar} size="xs" />
                <span>Passport</span>
                <span className="text-xs font-bold text-[#14532D] tabular-nums">
                  {passportStampCount}
                </span>
              </button>
            )}

            <Link
              to="/animals"
              className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-4 lg:px-5 h-10 lg:h-11 rounded-xl lg:rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 ${
                isAnimalsActive
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#15803D] text-white hover:bg-[#166534]'
              }`}
            >
              <span>Field Guide</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl sm:rounded-2xl border border-[#E5DEC9] bg-white text-[#172B24] hover:bg-[#F5F1E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Side Sheet Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#0F2933]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full bg-[#FFFDF7] border-l border-[#EBE4D1] shadow-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#EBE4D1]">
                <span className="font-display font-bold text-lg text-[#172B24]">
                  David&apos;s Wild World
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E5DEC9] bg-white text-[#172B24] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="mt-4 flex flex-col gap-1" aria-label="Mobile menu">
                <Link
                  to="/"
                  className="px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0]"
                >
                  Home
                </Link>
                <Link
                  to="/animals"
                  className="px-3 py-3 rounded-2xl text-base font-semibold text-[#15803D] bg-[#ECFDF3]"
                >
                  Explore all animals
                </Link>
                <button
                  type="button"
                  onClick={() => handleSectionLink('ladder')}
                  className="text-left px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0] cursor-pointer"
                >
                  The ladder
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('clues')}
                  className="text-left px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0] cursor-pointer"
                >
                  Signature clues
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('cousins')}
                  className="text-left px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0] cursor-pointer"
                >
                  Surprising cousins
                </button>
                <div className="my-2 border-t border-[#EBE4D1]" />
                <Link
                  to="/tree"
                  className="px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0]"
                >
                  Tree of life
                </Link>
                <Link
                  to="/tree?mode=build"
                  className="px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0]"
                >
                  Build the branch game
                </Link>
                <Link
                  to="/lab"
                  className="px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0]"
                >
                  Discovery lab
                </Link>
                {import.meta.env.DEV && (
                  <Link
                    to="/engineering"
                    className="px-3 py-3 rounded-2xl text-base font-medium text-[#172B24] hover:bg-[#F3EFE0]"
                  >
                    Engineering mastery (dev)
                  </Link>
                )}
                {onOpenPassport && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenPassport();
                    }}
                    className="mt-1 flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-semibold text-[#14532D] bg-[#F2FAF6] border border-[#CBE4D4] hover:bg-[#E4F4EC] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <ExplorerAvatarBadge avatarId={activeExplorerAvatar} size="xs" />
                      <span className="truncate">{activeExplorerNickname}</span>
                    </span>
                    <span className="text-xs font-bold tabular-nums shrink-0">
                      {passportStampCount} stamps
                    </span>
                  </button>
                )}
              </nav>
            </div>

            <Link
              to="/animals"
              className="inline-flex items-center justify-center gap-2 w-full h-12 rounded-2xl bg-[#15803D] text-white font-semibold text-sm hover:bg-[#166534]"
            >
              <span>Browse Field Guide</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div id="main-content" className="flex-1 flex flex-col">
        {children}
      </div>

      {/* Quiet Sunny Storybook Footer (extra bottom clearance on mobile/tablet for thumb tab bar) */}
      <footer className="border-t border-[#EBE4D1] bg-[#FAF6EA] pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Leaf className="w-4 h-4" />
              </span>
              <span className="font-display font-bold text-base text-[#172B24]">
                David&apos;s Wild World
              </span>
            </Link>
            <p className="text-sm text-[#4B6359]">Animal family trees · Open-licensed wildlife discovery</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#3B5248]">
            <Link to="/animals" className="hover:text-[#15803D] transition-colors">
              Field guide
            </Link>
            <Link to="/tree" className="hover:text-[#15803D] transition-colors">
              Tree of life
            </Link>
            <Link to="/tree?mode=build" className="hover:text-[#15803D] transition-colors">
              Build game
            </Link>
            <Link to="/lab" className="hover:text-[#15803D] transition-colors">
              Discovery lab
            </Link>
            {import.meta.env.DEV && (
              <Link to="/engineering" className="hover:text-[#15803D] transition-colors">
                Engineering (dev)
              </Link>
            )}
            <span className="text-[#6B8076]">© {new Date().getFullYear()} David&apos;s Wild World</span>
          </div>
        </div>
      </footer>

      {/* Kid-Friendly Thumb-Zone Bottom Tab Bar (phones & portrait/small tablets < lg; automatically tucked under z-[45] Full Screen) */}
      <nav
        aria-label="Quick navigation"
        data-testid="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-[38] bg-[#FFFDF7]/95 backdrop-blur-md border-t border-[#E6DFC8] shadow-[0_-4px_20px_rgba(23,43,36,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-xl mx-auto px-1.5 h-[62px] grid grid-cols-5 items-center gap-0.5">
          <Link
            to="/"
            aria-current={isHomeActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              isHomeActive
                ? 'text-[#14532D] bg-[#ECFDF3] font-bold'
                : 'text-[#4B6359] hover:text-[#172B24] font-medium'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[11px] leading-none">Home</span>
          </Link>

          <Link
            to="/animals"
            aria-current={isAnimalsActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              isAnimalsActive
                ? 'text-[#14532D] bg-[#ECFDF3] font-bold'
                : 'text-[#4B6359] hover:text-[#172B24] font-medium'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[11px] leading-none">Animals</span>
          </Link>

          <Link
            to="/tree"
            aria-current={isTreeActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              isTreeActive
                ? 'text-[#14532D] bg-[#ECFDF3] font-bold'
                : 'text-[#4B6359] hover:text-[#172B24] font-medium'
            }`}
          >
            <GitBranch className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[11px] leading-none">Tree</span>
          </Link>

          <Link
            to="/lab"
            aria-current={isLabActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              isLabActive
                ? 'text-[#14532D] bg-[#ECFDF3] font-bold'
                : 'text-[#4B6359] hover:text-[#172B24] font-medium'
            }`}
          >
            <FlaskConical className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[11px] leading-none">Lab</span>
          </Link>

          {onOpenPassport ? (
            <button
              type="button"
              onClick={onOpenPassport}
              data-testid="bottom-nav-passport-btn"
              aria-label={`Open Field Passport (${passportStampCount} animals stamped, ${passportBadgeCount} badges earned)`}
              className="relative flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl text-[#4B6359] hover:text-[#14532D] hover:bg-[#FAF6EA] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
            >
              <span className="relative inline-flex">
                <Compass className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
                {passportStampCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#15803D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-2xs">
                    {passportStampCount > 99 ? '99+' : passportStampCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] leading-none">Passport</span>
            </button>
          ) : (
            <Link
              to="/tree?mode=build"
              className="flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl text-[#4B6359] hover:text-[#172B24] font-medium transition-colors"
            >
              <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] leading-none">Play</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
