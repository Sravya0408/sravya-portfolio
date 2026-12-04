import {useCallback, useEffect, useRef, useState, type MouseEvent} from 'react';
import {ArrowUpRight, Moon, Sun} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useTheme} from '../context/ThemeContext';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  {id: 'home', label: 'Home', href: '#home'},
  {id: 'about', label: 'About', href: '#about'},
  {id: 'experience', label: 'Experience', href: '#experience'},
  {id: 'projects', label: 'Projects', href: '#projects'},
  {id: 'skills', label: 'Skills', href: '#skills'},
  {id: 'contact', label: 'Contact', href: '#contact'},
];

interface NavbarProps {
  onNavigate?: (label: string, href: string) => void;
}

export function Navbar({onNavigate}: NavbarProps) {
  const {theme, toggleTheme} = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const topBarRef = useRef<HTMLDivElement | null>(null);
  const scrollLockRef = useRef<{id: string; targetY: number; expiresAt: number} | null>(
    null,
  );
  const scrollRafRef = useRef<number | null>(null);

  const syncActiveSection = useCallback(() => {
    const scrollY = window.scrollY;
    setScrolled(scrollY > 18);

    const lock = scrollLockRef.current;
    if (lock) {
      const reachedTarget = Math.abs(scrollY - lock.targetY) <= 10;
      if (reachedTarget || Date.now() > lock.expiresAt) {
        scrollLockRef.current = null;
      } else {
        setActiveId(lock.id);
        return;
      }
    }

    if (scrollY <= 24) {
      setActiveId('home');
      return;
    }

    const docEl = document.documentElement;
    if (scrollY + window.innerHeight >= docEl.scrollHeight - 20) {
      setActiveId('contact');
      return;
    }

    const topBarHeight = topBarRef.current?.getBoundingClientRect().height ?? 74;
    const activationLine = topBarHeight + Math.min(130, Math.round(window.innerHeight * 0.22));

    let nextActive = 'home';
    for (const item of NAV_ITEMS) {
      const el = document.querySelector(item.href);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= activationLine) {
        nextActive = item.id;
      }
    }

    setActiveId(nextActive);
  }, []);

  useEffect(() => {
    const handleScrollOrResize = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        syncActiveSection();
      });
    };

    const clearLockOnManualInput = () => {
      if (scrollLockRef.current) {
        scrollLockRef.current = null;
      }
    };

    syncActiveSection();
    window.addEventListener('scroll', handleScrollOrResize, {passive: true});
    window.addEventListener('resize', handleScrollOrResize, {passive: true});
    window.addEventListener('wheel', clearLockOnManualInput, {passive: true});
    window.addEventListener('touchstart', clearLockOnManualInput, {passive: true});

    const sectionElements = NAV_ITEMS.map((item) => document.querySelector(item.href)).filter(
      (el): el is Element => el !== null,
    );

    const observer =
      typeof IntersectionObserver !== 'undefined' && sectionElements.length > 0
        ? new IntersectionObserver(
            () => {
              syncActiveSection();
            },
            {
              rootMargin: '-74px 0px -55% 0px',
              threshold: [0, 0.1, 0.25],
            },
          )
        : null;

    sectionElements.forEach((el) => observer?.observe(el));

    return () => {
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('wheel', clearLockOnManualInput);
      window.removeEventListener('touchstart', clearLockOnManualInput);
      observer?.disconnect();
    };
  }, [syncActiveSection]);

  const scrollToSection = (item: NavItem) => {
    const target = document.querySelector(item.href) as HTMLElement | null;
    setMobileOpen(false);
    setActiveId(item.id);

    if (!target) {
      if (onNavigate) onNavigate(item.label, item.href);
      return;
    }

    const topBarHeight = topBarRef.current?.getBoundingClientRect().height ?? 74;
    const rawTargetY =
      item.id === 'home'
        ? 0
        : Math.max(
            0,
            Math.round(target.getBoundingClientRect().top + window.scrollY - topBarHeight - 8),
          );

    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = Math.min(rawTargetY, maxScrollY);

    scrollLockRef.current = {
      id: item.id,
      targetY,
      expiresAt: Date.now() + 950,
    };

    window.scrollTo({
      top: targetY,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    e.preventDefault();
    scrollToSection(item);
  };

  const handleLetsTalkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const contactItem = NAV_ITEMS.find((item) => item.id === 'contact') ?? {
      id: 'contact',
      label: 'Contact',
      href: '#contact',
    };
    scrollToSection(contactItem);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#F7F3FC]/90 dark:bg-[#160E2A]/92 backdrop-blur-md border-b border-[var(--border-subtle)] dark:shadow-[0_10px_30px_-14px_rgba(5,2,16,0.7)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div
          ref={topBarRef}
          className="flex h-16 sm:h-[74px] items-center justify-between gap-6"
        >
          {/* Open Editorial Brand Name — zero underline */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, NAV_ITEMS[0])}
            className="inline-flex items-center font-display text-xl sm:text-[22px] font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF] md:hover:text-[#7139B5] dark:md:hover:text-[#C7A8FA] transition-colors duration-300 whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#9864E9] rounded-sm"
          >
            Sravya
          </a>

          {/* Open Minimal Text-Based Navigation (no boxed items, capsules, or borders) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 xl:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative py-1.5 text-[14px] font-medium tracking-[0.01em] transition-colors duration-250 whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#9864E9] rounded-sm ${
                    isActive
                      ? 'text-[#7139B5] dark:text-[#D5A8E8] font-semibold'
                      : 'text-[#665873] dark:text-[#D3C8E8] hover:text-[#7139B5] dark:hover:text-[#F8F3FF]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={
                        prefersReducedMotion
                          ? {duration: 0}
                          : {type: 'spring', stiffness: 380, damping: 32}
                      }
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#7139B5] dark:bg-gradient-to-r dark:from-[#9864E9] dark:to-[#E2A8DC]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 rounded-full bg-[#7139B5]/65 dark:bg-[#C7A8FA]/80 transition-transform duration-250 group-hover:scale-x-100"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Theme Toggle immediately before Let's Talk */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Light theme active, switch to dark theme' : 'Dark theme active, switch to light theme'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#291B39] dark:text-[#F8F3FF] hover:text-[#7139B5] dark:hover:text-[#C7A8FA] hover:bg-[#E9DDF8]/60 dark:hover:bg-[#2B1D45]/80 transition-colors duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'light' ? (
                  <motion.span
                    key="sun-active"
                    initial={prefersReducedMotion ? false : {opacity: 0, rotate: -45, scale: 0.8}}
                    animate={{opacity: 1, rotate: 0, scale: 1}}
                    exit={prefersReducedMotion ? undefined : {opacity: 0, rotate: 45, scale: 0.8}}
                    transition={{duration: 0.2}}
                    className="flex items-center justify-center text-[#7139B5]"
                  >
                    <Sun className="h-[19px] w-[19px]" strokeWidth={1.9} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon-active"
                    initial={prefersReducedMotion ? false : {opacity: 0, rotate: 45, scale: 0.8}}
                    animate={{opacity: 1, rotate: 0, scale: 1}}
                    exit={prefersReducedMotion ? undefined : {opacity: 0, rotate: -45, scale: 0.8}}
                    transition={{duration: 0.2}}
                    className="flex items-center justify-center text-[#C7A8FA]"
                  >
                    <Moon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <a
              href="#contact"
              onClick={handleLetsTalkClick}
              className="group relative hidden sm:inline-flex items-center gap-1.5 overflow-hidden rounded-lg bg-[#7139B5] dark:bg-[#9864E9] px-4 py-2.5 text-[13px] font-semibold text-[#F8F3FF] dark:text-[#140D26] shadow-[0_6px_18px_-6px_rgba(113,57,181,0.45)] transition-all duration-300 hover:shadow-[0_0_24px_rgba(213,168,232,0.58)] dark:hover:shadow-[0_0_24px_rgba(213,168,232,0.42)] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
            >
              {/* Smooth violet-to-pink gradient crossfade overlay */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7139B5] via-[#B45BB8] to-[#D47CC3] dark:from-[#9864E9] dark:via-[#C278D9] dark:to-[#E2A8DC] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="relative z-10 transition-colors duration-300 group-hover:text-white dark:group-hover:text-[#140D26]">
                Let’s Talk
              </span>
              <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white dark:group-hover:text-[#140D26]" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white/75 dark:bg-[#221638]/85 text-[#291B39] dark:text-[#F8F3FF] shadow-xs hover:border-[#7139B5]/35 dark:hover:border-[#C7A8FA]/45 hover:bg-[#E9DDF8]/65 dark:hover:bg-[#2B1D45]/90 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
            >
              <span aria-hidden="true" className="relative flex h-4 w-[18px] items-center justify-center">
                <span
                  className={`absolute left-0 h-[1.75px] w-[18px] rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileOpen ? 'translate-y-0 rotate-45' : '-translate-y-[3.5px]'
                  }`}
                />
                <span
                  className={`absolute right-0 h-[1.75px] rounded-full transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileOpen
                      ? 'w-[18px] translate-y-0 -rotate-45 bg-current'
                      : 'w-[12px] translate-y-[3.5px] bg-[#7139B5] dark:bg-[#C7A8FA]'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Overlay Mobile / Tablet Menu (absolute so opening/closing never shifts section positions) */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={prefersReducedMotion ? false : {opacity: 0, y: -6}}
              animate={{opacity: 1, y: 0}}
              exit={prefersReducedMotion ? undefined : {opacity: 0, y: -6}}
              transition={{duration: 0.16}}
              className="lg:hidden absolute inset-x-0 top-full px-5 sm:px-8 pb-4 pt-2 border-b border-[var(--border-subtle)] bg-[#F7F3FC]/97 dark:bg-[#140D26]/97 backdrop-blur-lg shadow-[0_18px_34px_-14px_rgba(41,27,57,0.24)] dark:shadow-[0_20px_40px_-14px_rgba(5,2,16,0.82)]"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex items-center justify-between px-2 py-2.5 text-sm font-medium transition-colors touch-manipulation ${
                        isActive
                          ? 'text-[#7139B5] dark:text-[#D5A8E8] font-semibold'
                          : 'text-[#665873] dark:text-[#D3C8E8] hover:text-[#291B39] dark:hover:text-[#F8F3FF]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-0.5 w-6 rounded-full bg-[#7139B5] dark:bg-gradient-to-r dark:from-[#9864E9] dark:to-[#E2A8DC]"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 sm:hidden">
                <span className="text-xs font-medium text-[#665873] dark:text-[#D3C8E8]">
                  {theme === 'light' ? 'Light theme active' : 'Dark theme active'}
                </span>
                <a
                  href="#contact"
                  onClick={handleLetsTalkClick}
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-[#7139B5] dark:bg-[#9864E9] px-4 py-2 text-xs font-semibold text-white dark:text-[#140D26] touch-manipulation"
                >
                  <span>Let’s Talk</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
