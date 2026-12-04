const MARQUEE_SKILLS = [
  'User Research',
  'User-Centered Design',
  'Wireframing',
  'Prototyping',
  'Responsive',
  'Design System',
  'Python',
  'Frontend Engineering',
  'Full Stack Development',
  'Prompt Engineering',
  'Generative AI',
];

export function SkillsMarquee() {
  const repeatedTrack = [...MARQUEE_SKILLS, ...MARQUEE_SKILLS];

  return (
    <div
      aria-label="Core design, development, and AI capabilities"
      className="relative mt-10 sm:mt-12 border-y border-[var(--border-subtle)] bg-[#E9DDF8]/45 dark:bg-[#231639]/78 backdrop-blur-xs"
    >
      {/* Subtle left and right edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-20 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent"
      />

      <div className="marquee-container overflow-hidden py-3.5 sm:py-4">
        <div className="animate-marquee-rtl flex w-max items-center">
          {repeatedTrack.map((skill, idx) => (
            <div key={`${skill}-${idx}`} className="flex items-center shrink-0">
              <span className="px-4 sm:px-6 text-xs sm:text-[13px] font-medium tracking-[0.06em] text-[#291B39]/85 dark:text-[#F8F3FF]/95 whitespace-nowrap">
                {skill}
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#7139B5]/65 dark:bg-[#D5A8E8]/80"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
