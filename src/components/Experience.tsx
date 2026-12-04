import {useRef} from 'react';
import {Award, Code2, GraduationCap, Sparkles} from 'lucide-react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

interface TimelineEntry {
  id: string;
  date: string;
  category: string;
  title: string;
  organization: string;
  description?: string;
  bullets?: string[];
  icon: typeof Sparkles;
}

const EXPERIENCE_TIMELINE: TimelineEntry[] = [
  {
    id: 'project-exp',
    date: '2026 – Present',
    category: 'Project Experience',
    title: 'Project Experience – Design, Development & AI',
    organization: 'UI/UX Design · Full Stack Web · Generative AI',
    description:
      'Applying user-centered UX workflows, modern responsive frontend engineering, and Generative AI concepts across curated case studies and real-world applications.',
    icon: Sparkles,
  },
  {
    id: 'palle-training',
    date: 'June 2026 – December 2026',
    category: 'Training & Certification',
    title: 'Python Full Stack Developer & Generative AI Trainee',
    organization: 'Palle Technologies Institute, Bengaluru',
    bullets: [
      'Training in Python Full Stack Development and Generative AI.',
      'Learning Python, HTML, CSS, JavaScript, SQL, and AI technologies.',
      'Certified Python Full Stack Developer & Generative AI',
    ],
    icon: Code2,
  },
  {
    id: 'uiux-experience',
    date: 'Internship & Certification',
    category: 'UI/UX Design',
    title: 'UI/UX Design Internship & Google UX Certificate',
    organization: 'UI/UX Design · Research, Prototyping & Certification',
    bullets: [
      'UI/UX Design Internship Experience – Conducted user research, created wireframes and interactive Figma prototypes, and designed responsive user-centered interfaces.',
      'Google UX Design Professional Certificate – Certified in persona creation, empathy mapping, information architecture, and usability testing.',
    ],
    icon: Award,
  },
  {
    id: 'btech-cse',
    date: '2022 – 2026',
    category: 'Education',
    title: 'B.Tech – Computer Science & Engineering',
    organization: 'YSR Engineering College of YVU University',
    icon: GraduationCap,
  },
];

const FOCUS_PILLARS = ['UI/UX Design', 'Python Full Stack', 'Generative AI'];

export function Experience() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const headingRef = useRef<HTMLDivElement | null>(null);
  const headingInView = useInView(headingRef, {once: true, amount: 0.5});

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const {scrollYProgress} = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 68%'],
  });
  const lineScaleY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, 1]),
    {stiffness: 120, damping: 24},
  );

  const easeCurve: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <section
      id="experience"
      className="relative pt-20 sm:pt-24 lg:pt-28 pb-12 sm:pb-16 lg:pb-20"
    >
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
            Experience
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

        {/* 12-Column Editorial Split: Sticky Intro Left + Animated Vertical Timeline Right */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: My Journey So Far */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.35}}
            transition={{duration: 0.55, ease: easeCurve}}
            className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start space-y-5"
          >
            <div className="space-y-3">
              <h3 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#291B39] dark:text-[#F5EEFF]">
                My Journey So Far
              </h3>
              <p className="text-[15.5px] sm:text-base leading-[1.75] text-[#665873] dark:text-[#D3C8E8]">
                Every step has shaped the designer, developer, and innovator I am becoming.
              </p>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2.5">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#7139B5] dark:text-[#D5A8E8]">
                Core Focus
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-[#291B39] dark:text-[#F8F3FF]">
                {FOCUS_PILLARS.map((pillar, idx) => (
                  <span key={pillar} className="inline-flex items-center gap-2.5">
                    <span>{pillar}</span>
                    {idx < FOCUS_PILLARS.length - 1 && (
                      <span aria-hidden="true" className="text-[#7139B5]/60 dark:text-[#C7A8FA]/75">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Progressive Vertical Timeline */}
          <div ref={timelineRef} className="lg:col-span-8 relative">
            {/* Static subtle rail track */}
            <div
              aria-hidden="true"
              className="absolute left-[15px] sm:left-[19px] top-6 bottom-6 w-[2px] rounded-full bg-[#7139B5]/14 dark:bg-[#C7A8FA]/24"
            />

            {/* Animated scroll-drawn violet/pink gradient line */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : {scaleY: lineScaleY}}
              className="absolute left-[15px] sm:left-[19px] top-6 bottom-6 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#7139B5] via-[#A94FB8] to-[#E9C8E8] dark:from-[#9864E9] dark:via-[#C7A8FA] dark:to-[#E2A8DC]"
            />

            <div className="space-y-6 sm:space-y-7">
              {EXPERIENCE_TIMELINE.map((entry, index) => {
                const Icon = entry.icon;
                return (
                  <motion.article
                    key={entry.id}
                    initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.25}}
                    transition={{
                      duration: 0.5,
                      delay: prefersReducedMotion ? 0 : index * 0.08,
                      ease: easeCurve,
                    }}
                    className="group relative pl-12 sm:pl-14"
                  >
                    {/* Animated Timeline Node */}
                    <motion.div
                      initial={prefersReducedMotion ? false : {scale: 0.65, opacity: 0}}
                      whileInView={{scale: 1, opacity: 1}}
                      viewport={{once: true, amount: 0.4}}
                      transition={{
                        duration: 0.4,
                        delay: prefersReducedMotion ? 0 : index * 0.08 + 0.06,
                        ease: easeCurve,
                      }}
                      className="absolute left-0 top-5 z-10 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-[#7139B5]/35 dark:border-[#C7A8FA]/55 bg-white dark:bg-[#2A1C45] text-[#7139B5] dark:text-[#C7A8FA] shadow-xs dark:shadow-[0_0_16px_rgba(152,100,233,0.28)] transition-all duration-300 group-hover:scale-110 group-hover:border-[#7139B5] dark:group-hover:border-[#E2A8DC] group-hover:bg-gradient-to-br group-hover:from-[#7139B5] group-hover:to-[#C674B8] group-hover:text-white dark:group-hover:from-[#9864E9] dark:group-hover:to-[#E2A8DC] dark:group-hover:text-[#140D26] group-hover:shadow-[0_0_20px_rgba(113,57,181,0.38)]"
                    >
                      <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2} />
                    </motion.div>

                    {/* Timeline Entry Card */}
                    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md p-5 sm:p-6 shadow-[var(--shadow-soft)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#7139B5]/35 dark:group-hover:border-[#C7A8FA]/45 group-hover:shadow-[0_18px_36px_-14px_rgba(113,57,181,0.24)] dark:group-hover:shadow-[0_18px_40px_-14px_rgba(152,100,233,0.28)]">
                      {/* Clean Metadata Header: Date · Category */}
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px]">
                        <span className="font-bold tracking-[0.04em] uppercase text-[#7139B5] dark:text-[#C7A8FA] tabular-nums">
                          {entry.date}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[#665873]/55 dark:text-[#D3C8E8]/60"
                        >
                          ·
                        </span>
                        <span className="font-medium text-[#665873] dark:text-[#E2A8DC]">
                          {entry.category}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-lg sm:text-[21px] font-bold leading-snug text-[#291B39] dark:text-[#F8F3FF]">
                        {entry.title}
                      </h4>

                      <p className="mt-1 text-sm font-semibold text-[#7139B5]/90 dark:text-[#C7A8FA]">
                        {entry.organization}
                      </p>

                      {entry.description && (
                        <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.7] text-[#665873] dark:text-[#D3C8E8]">
                          {entry.description}
                        </p>
                      )}

                      {entry.bullets && entry.bullets.length > 0 && (
                        <ul className="mt-3 space-y-1.5 text-sm sm:text-[15px] leading-[1.65] text-[#665873] dark:text-[#D3C8E8]">
                          {entry.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7139B5] dark:bg-[#E2A8DC]"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
