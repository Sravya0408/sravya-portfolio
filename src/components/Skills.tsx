import {useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode} from 'react';
import {Code2, Palette, Wrench} from 'lucide-react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {useTheme} from '../context/ThemeContext';

type SkillCategoryKey = 'design' | 'frontend' | 'backend' | 'genai';

interface CategoryThemeTokens {
  light: {
    color: string;
    bg: string;
    border: string;
    restDot: string;
    restBorder: string;
  };
  dark: {
    color: string;
    bg: string;
    border: string;
    restDot: string;
    restBorder: string;
  };
}

/**
 * Consistent color system per skill category:
 * - Design Skills & Design Tools: Violet
 * - Frontend Technical Skills & Development Tools: Azure Blue
 * - Backend Technical Skills (Backend & Database): Emerald Teal
 * - Generative AI & AI Tools: Orchid Pink
 */
const CATEGORY_COLORS: Record<SkillCategoryKey, CategoryThemeTokens> = {
  design: {
    light: {
      color: '#7139B5',
      bg: 'rgba(113, 57, 181, 0.12)',
      border: 'rgba(113, 57, 181, 0.45)',
      restDot: 'rgba(113, 57, 181, 0.72)',
      restBorder: 'rgba(113, 57, 181, 0.22)',
    },
    dark: {
      color: '#C7A8FA',
      bg: 'rgba(199, 168, 250, 0.16)',
      border: 'rgba(199, 168, 250, 0.52)',
      restDot: 'rgba(199, 168, 250, 0.85)',
      restBorder: 'rgba(199, 168, 250, 0.28)',
    },
  },
  frontend: {
    light: {
      color: '#1D4ED8',
      bg: 'rgba(37, 99, 235, 0.11)',
      border: 'rgba(37, 99, 235, 0.45)',
      restDot: 'rgba(37, 99, 235, 0.72)',
      restBorder: 'rgba(37, 99, 235, 0.22)',
    },
    dark: {
      color: '#7CB2FF',
      bg: 'rgba(124, 178, 255, 0.16)',
      border: 'rgba(124, 178, 255, 0.50)',
      restDot: 'rgba(124, 178, 255, 0.85)',
      restBorder: 'rgba(124, 178, 255, 0.28)',
    },
  },
  backend: {
    light: {
      color: '#0F766E',
      bg: 'rgba(13, 148, 136, 0.11)',
      border: 'rgba(13, 148, 136, 0.45)',
      restDot: 'rgba(13, 148, 136, 0.72)',
      restBorder: 'rgba(13, 148, 136, 0.22)',
    },
    dark: {
      color: '#5EEAD4',
      bg: 'rgba(94, 234, 212, 0.15)',
      border: 'rgba(94, 234, 212, 0.48)',
      restDot: 'rgba(94, 234, 212, 0.85)',
      restBorder: 'rgba(94, 234, 212, 0.28)',
    },
  },
  genai: {
    light: {
      color: '#B83280',
      bg: 'rgba(190, 52, 138, 0.11)',
      border: 'rgba(190, 52, 138, 0.45)',
      restDot: 'rgba(190, 52, 138, 0.72)',
      restBorder: 'rgba(190, 52, 138, 0.22)',
    },
    dark: {
      color: '#F29AD5',
      bg: 'rgba(242, 154, 213, 0.16)',
      border: 'rgba(242, 154, 213, 0.50)',
      restDot: 'rgba(242, 154, 213, 0.85)',
      restBorder: 'rgba(242, 154, 213, 0.28)',
    },
  },
};

interface SkillSubgroup {
  heading: string;
  category: SkillCategoryKey;
  items: string[];
}

interface QuoteToken {
  text: string;
  accent?: boolean;
}

const SKILLS_QUOTE: QuoteToken[] = [
  {text: 'Research'},
  {text: 'to'},
  {text: 'pixels.', accent: true},
  {text: 'Code'},
  {text: 'to'},
  {text: 'intelligence.', accent: true},
];

const DESIGN_SKILLS: string[] = [
  'User Research',
  'User Personas',
  'Empathy Maps',
  'User Flows',
  'Wireframing',
  'Prototyping',
  'High-Fidelity UI Design',
  'Responsive Design',
  'Interaction Design',
  'Usability Testing',
  'Design Systems',
  'User-Centered Design',
  'Information Architecture',
  'User Journey Mapping',
];

const TECHNICAL_GROUPS: SkillSubgroup[] = [
  {
    heading: 'Frontend Development',
    category: 'frontend',
    items: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
  },
  {
    heading: 'Backend & Database',
    category: 'backend',
    items: [
      'Python',
      'Object-Oriented Programming (OOP)',
      'MySQL',
      'CRUD Operations',
    ],
  },
  {
    heading: 'Generative AI',
    category: 'genai',
    items: [
      'Generative AI Fundamentals',
      'Prompt Engineering',
      'Large Language Models (LLMs)',
      'RAG Fundamentals',
    ],
  },
];

const TOOL_GROUPS: SkillSubgroup[] = [
  {
    heading: 'Design Tools',
    category: 'design',
    items: [
      'Figma · Figma Make',
      'Canva',
      'Miro',
      'Rise',
      'Framer',
      'Adobe Illustrator',
      'Inkscape',
      'Behance',
    ],
  },
  {
    heading: 'Development Tools',
    category: 'frontend',
    items: [
      'Visual Studio Code',
      'GitHub',
      'MySQL Workbench',
      'XAMPP',
      'phpMyAdmin',
      'Python IDLE',
    ],
  },
  {
    heading: 'AI & Productivity Tools',
    category: 'genai',
    items: ['Claude', 'ChatGPT', 'Hugging Face', 'Antigravity'],
  },
];

const EASE_CURVE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function InteractiveSkillTile({
  name,
  category,
  index,
  prefersReducedMotion,
  isDark,
}: {
  name: string;
  category: SkillCategoryKey;
  index: number;
  prefersReducedMotion: boolean;
  isDark: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const tokens = isDark
    ? CATEGORY_COLORS[category].dark
    : CATEGORY_COLORS[category].light;

  const tileStyle: CSSProperties = hovered
    ? {
        backgroundColor: tokens.bg,
        borderColor: tokens.border,
        color: tokens.color,
        boxShadow: `0 10px 22px -8px ${tokens.border}`,
      }
    : {
        borderColor: tokens.restBorder,
      };

  return (
    <motion.span
      initial={prefersReducedMotion ? false : {opacity: 0, y: 8, scale: 0.95}}
      whileInView={{opacity: 1, y: 0, scale: 1}}
      viewport={{once: true, amount: 0.15}}
      transition={{
        duration: 0.34,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.025, 0.35),
        ease: EASE_CURVE,
      }}
      whileHover={prefersReducedMotion ? undefined : {y: -3, scale: 1.04}}
      whileTap={prefersReducedMotion ? undefined : {scale: 0.97}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={tileStyle}
      className="group/tile inline-flex items-center gap-2 rounded-lg border bg-[#F7F3FC]/80 dark:bg-[#1A112E]/90 px-3 py-1.5 text-[13px] sm:text-[13.5px] font-medium text-[#291B39]/85 dark:text-[#E5DCF7] transition-colors duration-200 select-none cursor-default"
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: hovered ? tokens.color : tokens.restDot,
          transform: hovered ? 'scale(1.25)' : 'scale(1)',
          boxShadow: hovered ? `0 0 8px ${tokens.color}` : 'none',
        }}
        className="h-2 w-2 shrink-0 rounded-full transition-all duration-200"
      />
      <span>{name}</span>
    </motion.span>
  );
}

function CursorSpotCard({
  children,
  supportsFinePointer,
  prefersReducedMotion,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  supportsFinePointer: boolean;
  prefersReducedMotion: boolean;
  className?: string;
  delay?: number;
}) {
  const [cardHovered, setCardHovered] = useState(false);
  const mouseX = useMotionValue(180);
  const mouseY = useMotionValue(120);
  const smoothX = useSpring(mouseX, {stiffness: 160, damping: 24});
  const smoothY = useSpring(mouseY, {stiffness: 160, damping: 24});
  const spotBg = useMotionTemplate`radial-gradient(320px circle at ${smoothX}px ${smoothY}px, var(--skill-spot-color), transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!supportsFinePointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.18}}
      transition={{
        duration: 0.52,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EASE_CURVE,
      }}
      onMouseEnter={() => setCardHovered(true)}
      onMouseLeave={() => setCardHovered(false)}
      onMouseMove={handleMouseMove}
      className={`group/card relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/84 dark:bg-[#221638]/92 backdrop-blur-md p-6 sm:p-7 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-[#7139B5]/35 dark:hover:border-[#C7A8FA]/45 hover:shadow-[0_20px_42px_-16px_rgba(113,57,181,0.22)] dark:hover:shadow-[0_22px_46px_-16px_rgba(152,100,233,0.28)] ${className}`}
    >
      {/* Subtle Top Gradient Accent Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#7139B5]/45 to-transparent dark:via-[#C7A8FA]/60 opacity-50 transition-opacity duration-300 group-hover/card:opacity-100"
      />

      {/* Interactive Cursor-Tracking Color Glow */}
      {supportsFinePointer && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{background: spotBg}}
          animate={{opacity: cardHovered ? 1 : 0}}
          transition={{duration: 0.25}}
          className="pointer-events-none absolute inset-0 [--skill-spot-color:rgba(168,85,247,0.13)] dark:[--skill-spot-color:rgba(199,168,250,0.20)]"
        />
      )}

      <div className="relative z-10">{children}</div>
    </motion.article>
  );
}

export function Skills() {
  const {theme} = useTheme();
  const isDark = theme === 'dark';
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);

  const headingRef = useRef<HTMLDivElement | null>(null);
  const headingInView = useInView(headingRef, {once: true, amount: 0.45});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 768px)');
    const updatePointer = () => setSupportsFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => mq.removeEventListener('change', updatePointer);
  }, []);

  const getCategoryColor = (category: SkillCategoryKey) =>
    isDark
      ? CATEGORY_COLORS[category].dark.color
      : CATEGORY_COLORS[category].light.color;

  return (
    <section
      id="skills"
      className="relative pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 lg:pb-20"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading: Blur-to-sharp reveal followed by left-to-right underline draw */}
        <div ref={headingRef} className="text-center mb-12 sm:mb-14">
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
            transition={{duration: 0.6, ease: EASE_CURVE}}
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]"
          >
            Skills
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
              ease: EASE_CURVE,
            }}
            className="mx-auto mt-3 h-[3px] w-16 origin-left rounded-full bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#E9C8E8] dark:from-[#9864E9] dark:to-[#E2A8DC]"
          />

          {/* Portfolio-Aligned Quote with Word-by-Word Reveal */}
          <motion.p
            initial="hidden"
            animate={headingInView ? 'visible' : 'hidden'}
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: prefersReducedMotion ? 0 : 0.06,
                  delayChildren: prefersReducedMotion ? 0 : 0.2,
                },
              },
            }}
            className="mx-auto mt-5 max-w-2xl font-display text-lg sm:text-[22px] font-semibold leading-snug tracking-tight text-[#291B39] dark:text-[#F8F3FF]"
          >
            {SKILLS_QUOTE.map((token, idx) => (
              <motion.span
                key={`${token.text}-${idx}`}
                variants={{
                  hidden: prefersReducedMotion
                    ? {opacity: 1, y: 0}
                    : {opacity: 0, y: 8},
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {duration: 0.38, ease: EASE_CURVE},
                  },
                }}
                className={`inline-block mr-[0.26em] ${
                  token.accent
                    ? 'font-bold bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#D473C3] dark:from-[#C7A8FA] dark:via-[#E2A8DC] dark:to-[#9864E9] bg-clip-text text-transparent'
                    : ''
                }`}
              >
                {token.text}
              </motion.span>
            ))}
          </motion.p>
        </div>

        {/* Top Side-by-Side Row: Design Skills (Left) & Technical Skills (Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7 items-stretch">
          {/* Left Side: Design Skills (Unified Violet Category Color) */}
          <CursorSpotCard
            supportsFinePointer={supportsFinePointer}
            prefersReducedMotion={prefersReducedMotion}
            delay={0}
          >
            <div className="pb-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
              <span
                style={{color: getCategoryColor('design')}}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9DDF8]/85 dark:bg-[#2E1F4A] border border-[#7139B5]/15 dark:border-[#C7A8FA]/28 transition-transform duration-300 group-hover/card:scale-105"
              >
                <Palette className="h-[19px] w-[19px]" strokeWidth={2} />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]">
                  Design Skills
                </h3>
                <p className="text-xs text-[#665873] dark:text-[#D3C8E8]">
                  Research, wireframing, visual craft &amp; systems
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {DESIGN_SKILLS.map((skill, idx) => (
                <InteractiveSkillTile
                  key={skill}
                  name={skill}
                  category="design"
                  index={idx}
                  prefersReducedMotion={prefersReducedMotion}
                  isDark={isDark}
                />
              ))}
            </div>
          </CursorSpotCard>

          {/* Right Side: Technical Skills (Consistent Color Per Discipline: Frontend, Backend, GenAI) */}
          <CursorSpotCard
            supportsFinePointer={supportsFinePointer}
            prefersReducedMotion={prefersReducedMotion}
            delay={0.08}
          >
            <div className="pb-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
              <span
                style={{color: getCategoryColor('frontend')}}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] dark:bg-[#1E2C52] border border-[#2563EB]/20 dark:border-[#7CB2FF]/30 transition-transform duration-300 group-hover/card:scale-105"
              >
                <Code2 className="h-[19px] w-[19px]" strokeWidth={2} />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]">
                  Technical Skills
                </h3>
                <p className="text-xs text-[#665873] dark:text-[#D3C8E8]">
                  Frontend, backend, database &amp; Generative AI
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {TECHNICAL_GROUPS.map((group, gIdx) => (
                <div key={group.heading}>
                  <h4
                    style={{color: getCategoryColor(group.category)}}
                    className="mb-2.5 inline-flex items-center gap-2 text-xs font-bold tracking-[0.06em] uppercase"
                  >
                    <span
                      aria-hidden="true"
                      style={{backgroundColor: getCategoryColor(group.category)}}
                      className="h-1.5 w-1.5 rounded-full"
                    />
                    <span>{group.heading}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill, sIdx) => (
                      <InteractiveSkillTile
                        key={skill}
                        name={skill}
                        category={group.category}
                        index={gIdx * 4 + sIdx}
                        prefersReducedMotion={prefersReducedMotion}
                        isDark={isDark}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CursorSpotCard>
        </div>

        {/* Bottom Side-by-Side Tools Strip (Consistent Color Coding Across Design Tools, Dev Tools & GenAI Tools) */}
        <CursorSpotCard
          supportsFinePointer={supportsFinePointer}
          prefersReducedMotion={prefersReducedMotion}
          delay={0.14}
          className="mt-6 lg:mt-7"
        >
          <div className="pb-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
            <span
              style={{color: getCategoryColor('genai')}}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCEAF4] dark:bg-[#361C3F] border border-[#BE348A]/20 dark:border-[#F29AD5]/30 transition-transform duration-300 group-hover/card:scale-105"
            >
              <Wrench className="h-[19px] w-[19px]" strokeWidth={2} />
            </span>
            <div>
              <h3 className="font-display text-xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]">
                Tools &amp; Platforms
              </h3>
              <p className="text-xs text-[#665873] dark:text-[#D3C8E8]">
                Design, development &amp; Generative AI workflow toolkit
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
            {TOOL_GROUPS.map((group, gIdx) => (
              <div key={group.heading}>
                <h4
                  style={{color: getCategoryColor(group.category)}}
                  className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.06em] uppercase"
                >
                  <span
                    aria-hidden="true"
                    style={{backgroundColor: getCategoryColor(group.category)}}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  <span>{group.heading}</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((skill, sIdx) => (
                    <InteractiveSkillTile
                      key={skill}
                      name={skill}
                      category={group.category}
                      index={gIdx * 5 + sIdx}
                      prefersReducedMotion={prefersReducedMotion}
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CursorSpotCard>
      </div>
    </section>
  );
}
