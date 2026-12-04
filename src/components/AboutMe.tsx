import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {ArrowUpRight, Award, FileText, GraduationCap, Layers} from 'lucide-react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface StatItem {
  id: string;
  target: number;
  padZero: boolean;
  suffix: string;
  title: string;
  subtitle: string;
}

const STATS: StatItem[] = [
  {
    id: 'projects',
    target: 5,
    padZero: true,
    suffix: '+',
    title: 'Projects Completed',
    subtitle: 'Design & development projects',
  },
  {
    id: 'tools',
    target: 10,
    padZero: false,
    suffix: '+',
    title: 'Tools & Technologies',
    subtitle: 'Design and development tools',
  },
  {
    id: 'skills',
    target: 3,
    padZero: true,
    suffix: '',
    title: 'Core Skill Areas',
    subtitle: 'UI/UX · Web Development · GenAI',
  },
  {
    id: 'cases',
    target: 2,
    padZero: true,
    suffix: '',
    title: 'Case Studies',
    subtitle: 'Research-driven design explorations',
  },
];

const PORTRAIT_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_4.51.37_PM_681e74d1.jpeg';

const BEYOND_URL = 'https://seemyworks.com/portfolio/Sravya-70';

const JOURNEY_HEADING_CHARS = Array.from('My Journey');

interface QuoteWord {
  text: string;
  accent?: boolean;
}

const QUOTE_WORDS: QuoteWord[] = [
  {text: 'A'},
  {text: 'journey'},
  {text: 'of'},
  {text: 'curiosity,', accent: true},
  {text: 'creativity,', accent: true},
  {text: 'development,', accent: true},
  {text: 'and'},
  {text: 'continuous', accent: true},
  {text: 'growth.', accent: true},
];

function CountUpNumber({
  target,
  padZero,
  suffix,
  active,
  reducedMotion,
}: {
  target: number;
  padZero: boolean;
  suffix: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!active) return;

    let frameId = 0;
    const duration = 950;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [active, target, reducedMotion]);

  const formatted = padZero && value < 10 ? `0${value}` : `${value}`;
  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

interface AboutMeProps {
  resumeUrl?: string;
  onResumeMissing: () => void;
  onNavigateProjects: () => void;
}

export function AboutMe({
  resumeUrl,
  onResumeMissing,
  onNavigateProjects,
}: AboutMeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [imageError, setImageError] = useState(false);
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [photoHovered, setPhotoHovered] = useState(false);

  const headingRef = useRef<HTMLDivElement | null>(null);
  const headingInView = useInView(headingRef, {once: true, amount: 0.5});

  const statsRef = useRef<HTMLDivElement | null>(null);
  const statsInView = useInView(statsRef, {once: true, amount: 0.3});

  const photoFrameRef = useRef<HTMLDivElement | null>(null);
  const photoRafRef = useRef<number | null>(null);
  const photoPendingRef = useRef<{x: number; y: number} | null>(null);

  // Exact same cursor glow + circular dotted orbit as Home section
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useSpring(mouseX, {stiffness: 130, damping: 24, mass: 0.5});
  const glowY = useSpring(mouseY, {stiffness: 130, damping: 24, mass: 0.5});
  const orbitX = useSpring(mouseX, {stiffness: 95, damping: 20, mass: 0.65});
  const orbitY = useSpring(mouseY, {stiffness: 95, damping: 20, mass: 0.65});
  const cursorGlow = useMotionTemplate`radial-gradient(440px circle at ${glowX}px ${glowY}px, var(--hero-cursor-glow), transparent 72%)`;

  const photoMouseX = useMotionValue(150);
  const photoMouseY = useMotionValue(150);
  const subjectHighlight = useMotionTemplate`radial-gradient(170px circle at ${photoMouseX}px ${photoMouseY}px, rgba(255, 244, 255, 0.30), rgba(233, 200, 232, 0.08) 48%, transparent 74%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 768px)');
    const updatePointer = () => setSupportsFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => {
      mq.removeEventListener('change', updatePointer);
      if (photoRafRef.current !== null) cancelAnimationFrame(photoRafRef.current);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!supportsFinePointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    if (!cursorActive) setCursorActive(true);
  };

  const handleMouseLeave = () => {
    setCursorActive(false);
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

  const handleMissingResumeClick = () => {
    onResumeMissing();
  };

  const handleStatClick = () => {
    const projectsEl = document.querySelector('#projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth'});
      return;
    }
    onNavigateProjects();
  };

  return (
    <section
      id="about"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden py-20 sm:py-24 lg:py-28"
    >
      {/* Exact Same Background Palette, Gradient Layers & Cursor Animation as Home Section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(113,57,181,0.10),transparent_48%),radial-gradient(ellipse_at_top_right,rgba(233,200,232,0.50),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(113,57,181,0.12),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(152,100,233,0.24),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(226,168,220,0.18),transparent_54%),radial-gradient(ellipse_at_bottom_right,rgba(152,100,233,0.22),transparent_52%)]" />

        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {x: [0, 20, 0], y: [0, -14, 0], scale: [1, 1.04, 1]}
          }
          transition={{duration: 15, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute -top-24 -left-24 h-[460px] w-[460px] rounded-[46%_54%_62%_38%/45%_55%_45%_55%] bg-[#E9DDF8]/85 dark:bg-[#9864E9]/24 blur-3xl"
        />
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {x: [0, -18, 0], y: [0, 16, 0], scale: [1, 1.05, 1]}
          }
          transition={{duration: 17, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute bottom-8 right-[-5%] h-[500px] w-[500px] rounded-[58%_42%_48%_52%/52%_38%_62%_48%] bg-[#E9C8E8]/55 dark:bg-[#E2A8DC]/16 blur-3xl"
        />

        {supportsFinePointer && !prefersReducedMotion && (
          <>
            <motion.div
              style={{background: cursorGlow}}
              animate={{opacity: cursorActive ? 1 : 0}}
              transition={{duration: 0.35}}
              className="absolute inset-0 [--hero-cursor-glow:rgba(113,57,181,0.11)] dark:[--hero-cursor-glow:rgba(199,168,250,0.22)]"
            />
            <motion.div
              style={{x: orbitX, y: orbitY}}
              animate={{opacity: cursorActive ? 1 : 0}}
              transition={{duration: 0.25}}
              className="absolute top-0 left-0 -ml-[30px] -mt-[30px] h-[60px] w-[60px]"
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

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading: Blur-to-sharp reveal followed by left-to-right underline draw */}
        <div ref={headingRef} className="text-center mb-14 sm:mb-16">
          <motion.h2
            initial={
              prefersReducedMotion
                ? false
                : {opacity: 0, y: 12, filter: 'blur(8px)'}
            }
            animate={
              headingInView
                ? {opacity: 1, y: 0, filter: 'blur(0px)'}
                : undefined
            }
            transition={{duration: 0.6, ease: easeCurve}}
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#291B39] dark:text-[#F5EEFF]"
          >
            About Me
          </motion.h2>

          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : {scaleX: 0, opacity: 0}}
            animate={
              headingInView ? {scaleX: 1, opacity: 1} : {scaleX: 0, opacity: 0}
            }
            transition={{
              duration: 0.5,
              delay: prefersReducedMotion ? 0 : 0.38,
              ease: easeCurve,
            }}
            className="mx-auto mt-3 h-[3px] w-16 origin-left rounded-full bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#E9C8E8] dark:from-[#9864E9] dark:to-[#D5A8E8]"
          />
        </div>

        {/* Top Row: Circular Portrait + Glassmorphism Identity Tag & Creative Quote + My Journey */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Circular Portrait + Unified Glassmorphism Floating Tag */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.95}}
            whileInView={{opacity: 1, scale: 1}}
            viewport={{once: true, amount: 0.3}}
            transition={{duration: 0.55, ease: easeCurve}}
            className="lg:col-span-5 flex flex-col items-center pb-6 lg:pb-4"
          >
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 lg:h-[304px] lg:w-[304px]">
              {/* Soft radial aura */}
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#7139B5]/24 via-[#E9C8E8]/52 to-[#E9DDF8]/40 dark:from-[#9864E9]/30 dark:via-[#D5A8E8]/20 dark:to-transparent blur-2xl"
              />

              {/* Rotating multi-shade violet, purple, and soft pink gradient ring */}
              <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {rotate: 360}}
                transition={{duration: 14, repeat: Infinity, ease: 'linear'}}
                className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#2D0F52,#7139B5,#A855C7,#E9C8E8,#8E5AD1,#431775,#2D0F52)] dark:bg-[conic-gradient(from_0deg,#241735,#9864E9,#C7A8FA,#D5A8E8,#7139B5,#3B1C66,#241735)] shadow-[0_22px_48px_-14px_rgba(41,27,57,0.42)] dark:shadow-[0_24px_52px_-14px_rgba(0,0,0,0.72)]"
              />

              {/* Stationary Inner Circular Portrait + Clipped Smooth Cursor Hover Zoom (matching Home portrait) */}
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
                className="group/about-photo relative h-full w-full p-3.5 sm:p-4"
              >
                <div className="relative h-full w-full overflow-hidden rounded-full bg-white ring-1 ring-white/40 dark:ring-[#C7A8FA]/25">
                  {!imageError ? (
                    <img
                      src={PORTRAIT_SRC}
                      alt="Sravya Mamidi — UI/UX Designer and Web Developer"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      style={{objectPosition: '50% 34%'}}
                      className={`h-full w-full object-cover origin-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        photoHovered ? 'scale-[1.01]' : 'scale-[0.92]'
                      } group-hover/about-photo:scale-[1.01]`}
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
              </div>

              {/* Unified Glassmorphism Floating Tag Below Circle (Sravya Mamidi + UI/UX Designer / Developer) */}
              <motion.div
                initial={prefersReducedMotion ? false : {opacity: 0, y: 12}}
                whileInView={
                  prefersReducedMotion
                    ? {opacity: 1, y: 0}
                    : {opacity: 1, y: [0, -6, 0]}
                }
                viewport={{once: true, amount: 0.3}}
                transition={
                  prefersReducedMotion
                    ? {duration: 0.3}
                    : {
                        opacity: {duration: 0.5, delay: 0.2},
                        y: {
                          duration: 5.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 0.2,
                        },
                      }
                }
                className="absolute -bottom-7 left-1/2 -translate-x-1/2 z-10 w-max max-w-[92%] rounded-2xl border border-white/65 dark:border-[#C7A8FA]/30 bg-white/75 dark:bg-[#241735]/78 px-4 py-2.5 shadow-[0_14px_32px_-10px_rgba(113,57,181,0.28)] dark:shadow-[0_16px_34px_-10px_rgba(0,0,0,0.65)] backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E9DDF8] to-[#E9C8E8] dark:from-[#9864E9]/28 dark:to-[#D5A8E8]/22 text-[#7139B5] dark:text-[#C7A8FA]">
                    <Layers className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs sm:text-[13px] font-bold text-[#291B39] dark:text-[#F5EEFF] whitespace-nowrap">
                      Sravya Mamidi
                    </p>
                    <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#7139B5] dark:text-[#D5A8E8] whitespace-nowrap">
                      UI/UX Designer / Developer
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Column: Creative Quotation Immediately Before My Journey + Letter-by-Letter Heading + Bio + Resume & Beyond */}
          <div className="lg:col-span-7 space-y-5">
            {/* Moved Creative Quotation Immediately Before "My Journey" */}
            <motion.blockquote
              initial="hidden"
              whileInView="visible"
              viewport={{once: true, amount: 0.45}}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: prefersReducedMotion ? 0 : 0.055,
                  },
                },
              }}
              className="font-display text-2xl sm:text-[28px] lg:text-[32px] font-semibold leading-[1.32] tracking-tight text-[#291B39] dark:text-[#F5EEFF] text-balance"
            >
              {QUOTE_WORDS.map((word, idx) => (
                <motion.span
                  key={`${word.text}-${idx}`}
                  variants={{
                    hidden: prefersReducedMotion
                      ? {opacity: 1, y: 0}
                      : {opacity: 0, y: 10},
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {duration: 0.42, ease: easeCurve},
                    },
                  }}
                  className={`inline-block mr-[0.26em] ${
                    word.accent
                      ? 'font-bold bg-gradient-to-r from-[#7139B5] via-[#A04BB6] to-[#7139B5] dark:from-[#C7A8FA] dark:via-[#D5A8E8] dark:to-[#9864E9] bg-clip-text text-transparent'
                      : ''
                  }`}
                >
                  {word.text}
                </motion.span>
              ))}
            </motion.blockquote>

            {/* Letter-by-Letter "My Journey" Heading */}
            <motion.h3
              aria-label="My Journey"
              initial="hidden"
              whileInView="visible"
              viewport={{once: true, amount: 0.5}}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: prefersReducedMotion ? 0 : 0.035,
                  },
                },
              }}
              className="pt-1 font-display text-xl sm:text-[26px] font-bold tracking-tight text-[#291B39] dark:text-[#F5EEFF]"
            >
              {JOURNEY_HEADING_CHARS.map((char, index) => (
                <motion.span
                  key={`${char}-${index}`}
                  aria-hidden="true"
                  variants={{
                    hidden: prefersReducedMotion
                      ? {opacity: 1, y: 0}
                      : {opacity: 0, y: 12},
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {duration: 0.35, ease: easeCurve},
                    },
                  }}
                  className="inline-block whitespace-pre"
                >
                  {char}
                </motion.span>
              ))}
            </motion.h3>

            <motion.div
              initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.35}}
              transition={{
                duration: 0.55,
                delay: prefersReducedMotion ? 0 : 0.25,
                ease: easeCurve,
              }}
              className="space-y-4 text-[15.5px] sm:text-base leading-[1.78] text-[#665873] dark:text-[#D3C8E8] max-w-[60ch]"
            >
              <p>
                I&apos;m a passionate UI/UX Designer with a B.Tech in Computer Science from YSR
                Engineering College of YVU. I&apos;m a curious, quick learner who enjoys growing my
                skills through real-world design and development projects.
              </p>
              <p>
                My journey began with a curiosity to explore how creativity and technology come
                together, which gradually grew into a passion for designing meaningful digital
                experiences, developing websites, and exploring Generative AI.
              </p>
            </motion.div>

            {/* Resume & Beyond Buttons */}
            <motion.div
              initial={prefersReducedMotion ? false : {opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.4}}
              transition={{
                duration: 0.48,
                delay: prefersReducedMotion ? 0 : 0.35,
                ease: easeCurve,
              }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl bg-[#7139B5] dark:bg-[#9864E9] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#140D26] shadow-[0_10px_22px_-8px_rgba(113,57,181,0.48)] dark:shadow-[0_12px_26px_-8px_rgba(152,100,233,0.48)] transition-all duration-200 hover:bg-[#5E2D9B] dark:hover:bg-[#AA7BF3] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
                >
                  <FileText className="h-4 w-4 transition-transform duration-200 group-hover:scale-105" />
                  <span>Resume</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleMissingResumeClick}
                  className="group inline-flex items-center gap-2 rounded-xl bg-[#7139B5] dark:bg-[#9864E9] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#140D26] shadow-[0_10px_22px_-8px_rgba(113,57,181,0.48)] dark:shadow-[0_12px_26px_-8px_rgba(152,100,233,0.48)] transition-all duration-200 hover:bg-[#5E2D9B] dark:hover:bg-[#AA7BF3] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
                >
                  <FileText className="h-4 w-4 transition-transform duration-200 group-hover:scale-105" />
                  <span>Resume</span>
                </button>
              )}

              <a
                href={BEYOND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-xl border border-[#7139B5]/28 dark:border-[#C7A8FA]/36 bg-white/85 dark:bg-[#25183C]/95 px-5 py-2.5 text-sm font-semibold text-[#7139B5] dark:text-[#D5A8E8] shadow-xs transition-all duration-200 hover:border-[#7139B5] dark:hover:border-[#C7A8FA] hover:bg-[#E9DDF8]/65 dark:hover:bg-[#322150] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
              >
                <span>Beyond</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </motion.div>
          </div>
        </div>

        {/* Box-Free Editorial Statistics Strip (Clickable, linking to Projects) */}
        <div
          ref={statsRef}
          className="mt-16 sm:mt-20 border-y border-[var(--border-subtle)] py-6 sm:py-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
            {STATS.map((stat, index) => (
              <motion.button
                key={stat.id}
                type="button"
                onClick={handleStatClick}
                initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.3}}
                transition={{duration: 0.45, delay: index * 0.07, ease: easeCurve}}
                className="group relative flex flex-col items-start text-left py-5 sm:py-4 sm:px-6 first:pt-2 sm:first:pl-2 lg:last:pr-2 transition-transform duration-250 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#9864E9] rounded-lg cursor-pointer"
              >
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-display text-3xl sm:text-[38px] font-bold leading-none tracking-tight bg-gradient-to-r from-[#7139B5] via-[#9E4DB8] to-[#C674B8] dark:from-[#E8D995] dark:via-[#C7A8FA] dark:to-[#F0B4E6] bg-clip-text text-transparent">
                    <CountUpNumber
                      target={stat.target}
                      padZero={stat.padZero}
                      suffix={stat.suffix}
                      active={statsInView}
                      reducedMotion={prefersReducedMotion}
                    />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#7139B5]/60 dark:text-[#C7A8FA]/80 opacity-0 -translate-x-1 translate-y-1 transition-all duration-250 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0" />
                </div>

                <span className="mt-3 text-[15px] font-semibold text-[#291B39] dark:text-[#F8F3FF] transition-colors duration-200 group-hover:text-[#7139B5] dark:group-hover:text-[#C7A8FA]">
                  {stat.title}
                </span>
                <span className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#665873] dark:text-[#D3C8E8]">
                  {stat.subtitle}
                </span>

                <span
                  aria-hidden="true"
                  className="mt-3 h-[2px] w-10 origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#7139B5] to-[#E9C8E8] dark:from-[#9864E9] dark:to-[#E2A8DC] transition-transform duration-300 group-hover:scale-x-100"
                />
              </motion.button>
            ))}
          </div>
        </div>

        {/* Education and Certifications Fields (Full-Field Hover Lift, Violet Border/Glow, Icon Accent Shift & Pressed Click State) */}
        <motion.div
          initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.25}}
          transition={{duration: 0.5, ease: easeCurve}}
          className="mt-12 sm:mt-14 mx-auto max-w-4xl rounded-2xl border border-[var(--border-subtle)] bg-[#EFE6FA]/70 dark:bg-[#221638]/92 p-4 sm:p-6 shadow-[var(--shadow-soft)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* Complete Interactive Education Field */}
            <motion.div
              role="group"
              tabIndex={0}
              whileHover={prefersReducedMotion ? undefined : {y: -4}}
              whileTap={prefersReducedMotion ? undefined : {scale: 0.985}}
              transition={{duration: 0.22, ease: easeCurve}}
              className="group/edu rounded-xl border border-transparent dark:border-[#C7A8FA]/12 p-4 sm:p-5 transition-all duration-300 hover:border-[#7139B5]/35 dark:hover:border-[#C7A8FA]/45 hover:bg-white/75 dark:hover:bg-[#2B1D45]/90 hover:shadow-[0_14px_30px_-12px_rgba(113,57,181,0.24)] dark:hover:shadow-[0_14px_30px_-12px_rgba(199,168,250,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 dark:bg-[#2E1F4A] border border-transparent dark:border-[#C7A8FA]/28 text-[#7139B5] dark:text-[#C7A8FA] shadow-xs transition-all duration-300 group-hover/edu:scale-105 group-hover/edu:bg-gradient-to-br group-hover/edu:from-[#7139B5] group-hover/edu:to-[#C674B8] group-hover/edu:text-white dark:group-hover/edu:from-[#9864E9] dark:group-hover/edu:to-[#E2A8DC] dark:group-hover/edu:text-[#140D26] group-hover/edu:shadow-[0_0_18px_rgba(113,57,181,0.35)]">
                    <GraduationCap className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <h4 className="text-sm font-bold tracking-[0.06em] uppercase text-[#7139B5] dark:text-[#C7A8FA]">
                    Education
                  </h4>
                </div>
                <div className="pl-1 space-y-1">
                  <p className="text-[15.5px] font-semibold text-[#291B39] dark:text-[#F8F3FF]">
                    B.Tech – Computer Science &amp; Engineering
                  </p>
                  <p className="text-sm leading-relaxed text-[#665873] dark:text-[#D3C8E8]">
                    YSR Engineering College of YVU University | 2022–2026
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Complete Interactive Certifications & Training Field */}
            <motion.div
              role="group"
              tabIndex={0}
              whileHover={prefersReducedMotion ? undefined : {y: -4}}
              whileTap={prefersReducedMotion ? undefined : {scale: 0.985}}
              transition={{duration: 0.22, ease: easeCurve}}
              className="group/cert rounded-xl border border-transparent dark:border-[#E2A8DC]/12 p-4 sm:p-5 transition-all duration-300 hover:border-[#7139B5]/35 dark:hover:border-[#E2A8DC]/45 hover:bg-white/75 dark:hover:bg-[#2B1D45]/90 hover:shadow-[0_14px_30px_-12px_rgba(113,57,181,0.24)] dark:hover:shadow-[0_14px_30px_-12px_rgba(226,168,220,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 dark:bg-[#2E1F4A] border border-transparent dark:border-[#E2A8DC]/28 text-[#7139B5] dark:text-[#E2A8DC] shadow-xs transition-all duration-300 group-hover/cert:scale-105 group-hover/cert:bg-gradient-to-br group-hover/cert:from-[#7139B5] group-hover/cert:to-[#C674B8] group-hover/cert:text-white dark:group-hover/cert:from-[#9864E9] dark:group-hover/cert:to-[#E2A8DC] dark:group-hover/cert:text-[#140D26] group-hover/cert:shadow-[0_0_18px_rgba(213,168,232,0.42)]">
                    <Award className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <h4 className="text-sm font-bold tracking-[0.06em] uppercase text-[#7139B5] dark:text-[#E2A8DC]">
                    Certifications &amp; Training
                  </h4>
                </div>
                <div className="pl-1 space-y-2.5 text-sm leading-relaxed text-[#291B39] dark:text-[#F8F3FF]">
                  <p className="font-medium">
                    Python Full Stack Development &amp; Generative AI{' '}
                    <span className="font-normal text-[#665873] dark:text-[#D3C8E8]">
                      — Palle Technologies Institute ( Bengaluru )
                    </span>
                  </p>
                  <p className="font-medium">
                    Google UI/UX Design Certificate{' '}
                    <span className="font-normal text-[#665873] dark:text-[#D3C8E8]">
                      — Google
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
