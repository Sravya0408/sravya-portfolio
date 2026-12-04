import {useEffect, useRef, useState, type PointerEvent, type TouchEvent} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Download,
  Figma,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import {SkillsMarquee} from './SkillsMarquee';

interface HeroProps {
  notice: string | null;
  onActionNotice: (message: string | null) => void;
  resumeUrl?: string;
  behanceUrl?: string;
}

interface FloatingTag {
  id: string;
  label: string;
  icon: typeof Layers;
  positionClass: string;
  floatY: number[];
  duration: number;
  delay: number;
  iconBgClass: string;
}

const FLOATING_TAGS: FloatingTag[] = [
  {
    id: 'uiux',
    label: 'UI/UX Designer',
    icon: Layers,
    positionClass: 'top-2 left-0 sm:top-10 sm:-left-6 lg:top-12 lg:-left-10',
    floatY: [0, -7, 0],
    duration: 5.0,
    delay: 0.2,
    iconBgClass: 'bg-[#E9DDF8] dark:bg-[#9864E9]/25 text-[#7139B5] dark:text-[#C7A8FA]',
  },
  {
    id: 'figma',
    label: 'Figma Expert',
    icon: Figma,
    positionClass: '-top-1 right-0 sm:top-4 sm:-right-2 lg:top-6 lg:-right-5',
    floatY: [0, 8, 0],
    duration: 5.8,
    delay: 0.35,
    iconBgClass: 'bg-[#E9C8E8]/75 dark:bg-[#D5A8E8]/22 text-[#7139B5] dark:text-[#D5A8E8]',
  },
  {
    id: 'developer',
    label: 'Developer',
    icon: Code2,
    positionClass: 'bottom-6 left-0 sm:bottom-16 sm:-left-4 lg:bottom-20 lg:-left-8',
    floatY: [0, 7, 0],
    duration: 6.4,
    delay: 0.45,
    iconBgClass: 'bg-[#E9DDF8] dark:bg-[#9864E9]/25 text-[#7139B5] dark:text-[#C7A8FA]',
  },
  {
    id: 'ai',
    label: 'AI Enthusiast',
    icon: Sparkles,
    positionClass: '-bottom-2 right-0 sm:bottom-6 sm:-right-2 lg:bottom-8 lg:-right-5',
    floatY: [0, -8, 0],
    duration: 5.4,
    delay: 0.55,
    iconBgClass: 'bg-[#E9C8E8]/80 dark:bg-[#D5A8E8]/22 text-[#7139B5] dark:text-[#D5A8E8]',
  },
];

// Exact Figma-reference flowing freehand wave silhouette (normalized 0..1 for objectBoundingBox clipPath):
// Starts near top edge, flows smoothly inward/left into a soft curve, sweeps broadly through the bottom wave, and rises up the right side
const FIGMA_WAVE_NORM_PATH =
  'M 0.2429,0.0125 C 0.2643,0.1500 0.0286,0.3042 0.0286,0.4458 C 0.0286,0.5875 0.2357,0.6125 0.4000,0.7000 C 0.5429,0.7750 0.5750,0.9750 0.6929,0.9708 C 0.8143,0.9667 0.9536,0.8583 0.9857,0.6958 C 0.9964,0.5417 0.9929,0.1917 0.9786,0.0458 C 0.9643,0.0083 0.5000,0.0083 0.2429,0.0125 Z';

// Matching 560x480 SVG outer boundary stroke path
const FIGMA_WAVE_STROKE_PATH =
  'M 136,6 C 148,72 16,146 16,214 C 16,282 132,294 224,336 C 304,372 322,468 388,466 C 456,464 534,412 552,334 C 558,260 556,92 548,22 C 540,4 280,4 136,6 Z';

const HERO_PORTRAIT_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-01_at_6.40.43_PM_eb063ce6.jpeg';

export function Hero({
  notice,
  onActionNotice,
  resumeUrl,
  behanceUrl = 'https://www.behance.net/sravyamamidi',
}: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [photoHovered, setPhotoHovered] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const photoFrameRef = useRef<HTMLDivElement | null>(null);
  const heroRafRef = useRef<number | null>(null);
  const heroPendingRef = useRef<{x: number; y: number} | null>(null);
  const touchFadeTimerRef = useRef<number | null>(null);
  const photoRafRef = useRef<number | null>(null);
  const photoPendingRef = useRef<{x: number; y: number} | null>(null);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const cursorGlow = useMotionTemplate`radial-gradient(440px circle at ${cursorX}px ${cursorY}px, var(--hero-cursor-glow), transparent 72%)`;

  const photoMouseX = useMotionValue(230);
  const photoMouseY = useMotionValue(260);
  const subjectHighlight = useMotionTemplate`radial-gradient(190px circle at ${photoMouseX}px ${photoMouseY}px, rgba(255, 244, 255, 0.30), rgba(233, 200, 232, 0.08) 48%, transparent 74%)`;

  useEffect(() => {
    return () => {
      if (heroRafRef.current !== null) cancelAnimationFrame(heroRafRef.current);
      if (photoRafRef.current !== null) cancelAnimationFrame(photoRafRef.current);
      if (touchFadeTimerRef.current !== null) window.clearTimeout(touchFadeTimerRef.current);
    };
  }, []);

  const commitHeroCoords = (clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    cursorX.set(clientX - rect.left);
    cursorY.set(clientY - rect.top);
  };

  const scheduleHeroTrack = (clientX: number, clientY: number, immediate = false) => {
    if (prefersReducedMotion) return;
    if (immediate) {
      if (heroRafRef.current !== null) {
        cancelAnimationFrame(heroRafRef.current);
        heroRafRef.current = null;
      }
      heroPendingRef.current = null;
      commitHeroCoords(clientX, clientY);
      setCursorActive(true);
      return;
    }

    heroPendingRef.current = {x: clientX, y: clientY};
    setCursorActive((prev) => (prev ? prev : true));
    if (heroRafRef.current === null) {
      heroRafRef.current = requestAnimationFrame(() => {
        heroRafRef.current = null;
        const pt = heroPendingRef.current;
        if (pt) commitHeroCoords(pt.x, pt.y);
      });
    }
  };

  const handleHeroPointerEnter = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    scheduleHeroTrack(e.clientX, e.clientY, true);
  };

  const handleHeroPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    scheduleHeroTrack(e.clientX, e.clientY);
  };

  const handleHeroPointerLeave = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    setCursorActive(false);
  };

  const handleHeroTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (touchFadeTimerRef.current !== null) {
      window.clearTimeout(touchFadeTimerRef.current);
      touchFadeTimerRef.current = null;
    }
    const touch = e.touches[0];
    if (touch) scheduleHeroTrack(touch.clientX, touch.clientY, true);
  };

  const handleHeroTouchMove = (e: TouchEvent<HTMLElement>) => {
    if (touchFadeTimerRef.current !== null) {
      window.clearTimeout(touchFadeTimerRef.current);
      touchFadeTimerRef.current = null;
    }
    const touch = e.touches[0];
    if (touch) scheduleHeroTrack(touch.clientX, touch.clientY);
  };

  const handleHeroTouchEnd = () => {
    if (touchFadeTimerRef.current !== null) window.clearTimeout(touchFadeTimerRef.current);
    touchFadeTimerRef.current = window.setTimeout(() => {
      setCursorActive(false);
    }, 850);
  };

  const schedulePhotoTrack = (clientX: number, clientY: number, immediate = false) => {
    if (prefersReducedMotion) return;
    const commit = (x: number, y: number) => {
      const el = photoFrameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      photoMouseX.set(x - rect.left);
      photoMouseY.set(y - rect.top);
    };

    if (immediate) {
      if (photoRafRef.current !== null) {
        cancelAnimationFrame(photoRafRef.current);
        photoRafRef.current = null;
      }
      photoPendingRef.current = null;
      commit(clientX, clientY);
      return;
    }

    photoPendingRef.current = {x: clientX, y: clientY};
    if (photoRafRef.current === null) {
      photoRafRef.current = requestAnimationFrame(() => {
        photoRafRef.current = null;
        const pt = photoPendingRef.current;
        if (pt) commit(pt.x, pt.y);
      });
    }
  };

  const easeCurve: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const handleViewProjects = () => {
    const projectsEl = document.querySelector('#projects') as HTMLElement | null;
    if (projectsEl) {
      const headerHeight =
        document.querySelector('header')?.getBoundingClientRect().height ?? 74;
      const targetY = Math.max(
        0,
        Math.round(projectsEl.getBoundingClientRect().top + window.scrollY - headerHeight - 8),
      );
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      return;
    }
    onActionNotice(
      'Projects section is up next — once you approve the Navbar & Hero section, we can continue section by section.',
    );
  };

  const handleMissingResumeClick = () => {
    onActionNotice(
      'Your final Resume PDF link will be connected once all portfolio sections are completed and approved.',
    );
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerEnter={handleHeroPointerEnter}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      onTouchStart={handleHeroTouchStart}
      onTouchMove={handleHeroTouchMove}
      onTouchEnd={handleHeroTouchEnd}
      onTouchCancel={handleHeroTouchEnd}
      className="relative overflow-hidden pt-4 pb-0 sm:pt-6 lg:pt-4"
    >
      {/* Layered Static + Subtle Interactive Lavender/Violet Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(113,57,181,0.10),transparent_48%),radial-gradient(ellipse_at_top_right,rgba(233,200,232,0.50),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(113,57,181,0.12),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(152,100,233,0.24),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(226,168,220,0.18),transparent_54%),radial-gradient(ellipse_at_bottom_right,rgba(152,100,233,0.22),transparent_52%)]" />

        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {x: [0, 20, 0], y: [0, -14, 0], scale: [1, 1.04, 1]}
          }
          transition={{duration: 15, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-[46%_54%_62%_38%/45%_55%_45%_55%] bg-[#E9DDF8]/85 dark:bg-[#9864E9]/24 blur-3xl"
        />
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {x: [0, -18, 0], y: [0, 16, 0], scale: [1, 1.05, 1]}
          }
          transition={{duration: 17, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute top-6 right-[-5%] h-[500px] w-[500px] rounded-[58%_42%_48%_52%/52%_38%_62%_48%] bg-[#E9C8E8]/55 dark:bg-[#E2A8DC]/16 blur-3xl"
        />

        {!prefersReducedMotion && (
          <>
            <motion.div
              style={{background: cursorGlow}}
              animate={{opacity: cursorActive ? 1 : 0}}
              transition={{duration: 0.22}}
              className="absolute inset-0 will-change-[opacity] [--hero-cursor-glow:rgba(113,57,181,0.11)] dark:[--hero-cursor-glow:rgba(199,168,250,0.22)]"
            />
            <motion.div
              style={{x: cursorX, y: cursorY}}
              animate={{opacity: cursorActive ? 1 : 0}}
              transition={{duration: 0.18}}
              className="absolute top-0 left-0 -ml-[30px] -mt-[30px] h-[60px] w-[60px] will-change-transform"
            >
              <motion.svg
                viewBox="0 0 60 60"
                animate={{rotate: 360}}
                transition={{duration: 14, repeat: Infinity, ease: 'linear'}}
                className="h-full w-full"
              >
                <circle
                  cx="30"
                  cy="30"
                  r="26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="2.5 5.5"
                  className="text-[#7139B5]/35 dark:text-[#C7A8FA]/55"
                />
                <circle
                  cx="30"
                  cy="4"
                  r="2.4"
                  className="fill-[#C674B8] dark:fill-[#E2A8DC]"
                />
              </motion.svg>
            </motion.div>
          </>
        )}
      </div>

      {/* Main Hero Grid */}
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Availability Pill, Prominent Gradient Name, Minimal Role & CTAs */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-7 pt-6 sm:pt-10 lg:pt-16">
            <motion.div
              initial={prefersReducedMotion ? false : {opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.42, ease: easeCurve}}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#7139B5]/22 dark:border-[#C7A8FA]/35 bg-[#E9DDF8]/75 dark:bg-[#2A1B44]/92 px-3.5 py-1.5 shadow-xs dark:shadow-[0_0_20px_rgba(152,100,233,0.22)] backdrop-blur-xs"
            >
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                {!prefersReducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C674B8] dark:bg-[#E2A8DC] opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7139B5] dark:bg-[#E2A8DC] shadow-[0_0_8px_rgba(113,57,181,0.55)] dark:shadow-[0_0_8px_rgba(226,168,220,0.8)]" />
              </span>
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] uppercase text-[#291B39] dark:text-[#F8F3FF] whitespace-nowrap">
                Available for New Projects
              </span>
            </motion.div>

            {/* Prominent Highlighted Name (Violet-to-Pink Gradient, Bold, Zero Underline) + Minimal Role */}
            <div className="space-y-3 sm:space-y-4">
              <motion.h1
                initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.52, delay: 0.08, ease: easeCurve}}
                className="font-display text-[clamp(2.5rem,4.8vw,4.1rem)] font-bold leading-[1.16] tracking-tight text-[#291B39] dark:text-[#F8F3FF] text-balance"
              >
                Hi, I’m{' '}
                <span className="inline-block pb-[0.18em] -mb-[0.18em] pr-[0.04em] text-[1.08em] leading-[1.18] font-bold bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#D473C3] dark:from-[#B589F7] dark:via-[#D5A8E8] dark:to-[#F0B4E6] bg-clip-text text-transparent">
                  Sravya
                </span>
                .
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5, delay: 0.16, ease: easeCurve}}
                className="font-display text-2xl sm:text-[32px] lg:text-[36px] font-semibold leading-[1.2] tracking-tight text-[#291B39]/90 dark:text-[#E7D8FC]"
              >
                Designer &amp; Developer
              </motion.p>

              <motion.p
                initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5, delay: 0.2, ease: easeCurve}}
                className="max-w-[50ch] pt-1 text-[15px] sm:text-base leading-[1.72] text-[#665873] dark:text-[#D3C8E8]"
              >
                Designing with creativity, developing engaging web experiences with purpose, and
                bringing innovative ideas to life through AI.
              </motion.p>
            </div>

            {/* Hero CTA Buttons */}
            <motion.div
              initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.52, delay: 0.24, ease: easeCurve}}
              className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 w-full sm:flex sm:flex-wrap sm:items-center sm:gap-3.5 sm:w-auto pt-1"
            >
              <button
                type="button"
                onClick={handleViewProjects}
                className="group min-[360px]:col-span-2 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#7139B5] dark:bg-[#9864E9] px-5 py-3 text-sm font-semibold text-white dark:text-[#140D26] shadow-[0_10px_22px_-8px_rgba(113,57,181,0.52)] dark:shadow-[0_12px_26px_-8px_rgba(152,100,233,0.52)] transition-all duration-200 hover:bg-[#5E2D9B] dark:hover:bg-[#AA7BF3] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] cursor-pointer"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  download="Sravya_Mamidi_UIUX_Resume.pdf"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-[var(--border-strong)] bg-white/95 dark:bg-[#25183C]/95 px-2.5 sm:px-5 py-3 text-[12.5px] sm:text-sm font-semibold text-[#291B39] dark:text-[#F8F3FF] shadow-xs transition-all duration-200 hover:border-[#7139B5] dark:hover:border-[#C7A8FA] hover:bg-[#E9DDF8]/45 dark:hover:bg-[#322150] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#7139B5] dark:text-[#C7A8FA] shrink-0" />
                  <span>Download Resume</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleMissingResumeClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-[var(--border-strong)] bg-white/95 dark:bg-[#25183C]/95 px-2.5 sm:px-5 py-3 text-[12.5px] sm:text-sm font-semibold text-[#291B39] dark:text-[#F8F3FF] shadow-xs transition-all duration-200 hover:border-[#7139B5] dark:hover:border-[#C7A8FA] hover:bg-[#E9DDF8]/45 dark:hover:bg-[#322150] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#7139B5] dark:text-[#C7A8FA] shrink-0" />
                  <span>Download Resume</span>
                </button>
              )}

              <a
                href={behanceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#7139B5]/25 dark:border-[#C7A8FA]/32 bg-[#E9DDF8]/75 dark:bg-[#2B1D45]/88 px-2.5 sm:px-5 py-3 text-[12.5px] sm:text-sm font-semibold text-[#7139B5] dark:text-[#D5A8E8] transition-all duration-200 hover:bg-[#E9C8E8]/55 dark:hover:bg-[#382558] hover:border-[#7139B5]/50 dark:hover:border-[#C7A8FA]/55 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
              >
                <span>Behance</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
              </a>
            </motion.div>

            <AnimatePresence>
              {notice && (
                <motion.div
                  role="status"
                  initial={prefersReducedMotion ? false : {opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  exit={prefersReducedMotion ? undefined : {opacity: 0, y: -4}}
                  transition={{duration: 0.18}}
                  className="flex items-start justify-between gap-3 max-w-xl rounded-xl border border-[var(--border-subtle)] bg-white/92 dark:bg-[#221638]/95 px-4 py-3 text-sm text-[#291B39] dark:text-[#F8F3FF] shadow-[var(--shadow-soft)]"
                >
                  <p className="leading-relaxed text-[#665873] dark:text-[#D3C8E8]">{notice}</p>
                  <button
                    type="button"
                    onClick={() => onActionNotice(null)}
                    aria-label="Dismiss message"
                    className="shrink-0 rounded-md p-1 text-[#665873] dark:text-[#D3C8E8] hover:text-[#291B39] dark:hover:text-[#F8F3FF] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Figma-Matched Flowing Wave Silhouette in Upper-Right Hero Area */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.96}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.6, delay: 0.12, ease: easeCurve}}
            className="lg:col-span-6 relative flex flex-col items-center justify-start lg:items-end lg:-mt-2"
          >
            {/* Hidden SVG clipPath using normalized objectBoundingBox coordinates */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <defs>
                <clipPath id="sravyaFigmaWaveMask" clipPathUnits="objectBoundingBox">
                  <path d={FIGMA_WAVE_NORM_PATH} />
                </clipPath>
              </defs>
            </svg>

            <div className="relative w-full max-w-[360px] sm:max-w-[500px] lg:max-w-[560px] pt-3 pb-4 sm:pt-0 sm:pb-0">
              {/* Soft violet/pink ambient aura behind the wave frame */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {scale: [1, 1.03, 1], opacity: [0.46, 0.68, 0.46]}
                }
                transition={{duration: 7, repeat: Infinity, ease: 'easeInOut'}}
                className="absolute -inset-3 rounded-[40%] bg-gradient-to-tr from-[#7139B5]/20 via-[#E9C8E8]/48 to-[#E9DDF8]/36 dark:from-[#9864E9]/38 dark:via-[#E2A8DC]/24 dark:to-[#2A1B44]/40 blur-2xl"
              />

              {/* Stationary Outer Freehand Wave Frame + Clipped Smooth Hover Zoom */}
              <div
                ref={photoFrameRef}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'touch') return;
                  setPhotoHovered(true);
                  schedulePhotoTrack(e.clientX, e.clientY, true);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch') return;
                  schedulePhotoTrack(e.clientX, e.clientY);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'touch') return;
                  setPhotoHovered(false);
                }}
                onTouchStart={(e) => {
                  setPhotoHovered(true);
                  const t = e.touches[0];
                  if (t) schedulePhotoTrack(t.clientX, t.clientY, true);
                }}
                onTouchMove={(e) => {
                  const t = e.touches[0];
                  if (t) schedulePhotoTrack(t.clientX, t.clientY);
                }}
                onTouchEnd={() => setPhotoHovered(false)}
                onTouchCancel={() => setPhotoHovered(false)}
                className="group relative aspect-[560/480] w-full drop-shadow-[0_20px_36px_rgba(41,27,57,0.16)] dark:drop-shadow-[0_24px_46px_rgba(12,4,28,0.68)]"
              >
                <div
                  style={{clipPath: 'url(#sravyaFigmaWaveMask)'}}
                  className="absolute inset-0 overflow-hidden bg-[var(--bg-surface-soft)]"
                >
                  {!imageError ? (
                    <img
                      src={HERO_PORTRAIT_SRC}
                      alt="Sravya Mamidi — Designer and Developer"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      style={{objectPosition: '42% 82%'}}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-card)] text-sm font-semibold text-[var(--text-secondary)]">
                      Sravya Mamidi
                    </div>
                  )}

                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      style={{background: subjectHighlight}}
                      animate={{opacity: photoHovered ? 1 : 0}}
                      transition={{duration: 0.22}}
                      className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                    />
                  )}
                </div>

                {/* Thin stationary violet/purple outline tracing exact outer boundary */}
                <svg
                  viewBox="0 0 560 480"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <path
                    d={FIGMA_WAVE_STROKE_PATH}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* 4 Floating Designer Identity Tags Around Profile Image (Desktop, Tablet & Mobile) */}
              {FLOATING_TAGS.map((tag) => {
                const Icon = tag.icon;
                return (
                  <motion.div
                    key={tag.id}
                    initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.92}}
                    animate={
                      prefersReducedMotion
                        ? {opacity: 1, scale: 1}
                        : {opacity: 1, scale: 1, y: tag.floatY}
                    }
                    transition={
                      prefersReducedMotion
                        ? {duration: 0.25}
                        : {
                            opacity: {duration: 0.45, delay: tag.delay},
                            scale: {duration: 0.45, delay: tag.delay, ease: easeCurve},
                            y: {
                              duration: tag.duration,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: tag.delay,
                            },
                          }
                    }
                    whileHover={prefersReducedMotion ? undefined : {scale: 1.05, y: -3}}
                    className={`inline-flex ${tag.positionClass} absolute z-10 items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border border-[#7139B5]/18 dark:border-[#C7A8FA]/36 bg-[#F4EDFC]/92 dark:bg-[#26193E]/95 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-[#291B39] dark:text-[#F8F3FF] shadow-[0_12px_26px_-10px_rgba(113,57,181,0.24)] dark:shadow-[0_16px_32px_-10px_rgba(6,2,18,0.75)] backdrop-blur-md transition-colors duration-200 select-none`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-md sm:rounded-lg ${tag.iconBgClass}`}
                    >
                      <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.1} />
                    </span>
                    <span className="whitespace-nowrap">{tag.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Seamless Moving Horizontal Skills Strip Immediately Below Hero */}
      <SkillsMarquee />
    </section>
  );
}
