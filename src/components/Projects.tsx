import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {ArrowUpRight, Layers, Sparkles, X} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

type ProjectFilter = 'all' | 'uiux' | 'fullstack' | 'ai-ml' | 'graphic';

interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectFilter, 'all'>;
  categoryLabel: string;
  summary: string;
  problem?: string;
  solution?: string;
  tags: string[];
  tools: string[];
  image: string;
  imageAlt: string;
  problemSurfaceClass?: string;
  problemTitleClass?: string;
  tagsClass?: string;
  featured: boolean;
  reverse?: boolean;
  /**
   * Optional destination URL for this specific project
   * (GitHub repository, Figma case study, live website, or project file).
   */
  externalUrl?: string;
}

const PROJECTS: ProjectItem[] = [
  {
    id: 'growzi-ai',
    title: 'Growzi AI',
    subtitle: 'Case Study',
    category: 'uiux',
    categoryLabel: 'UI/UX Case Study',
    summary:
      'An AI-powered learning and career growth platform that helps students and freshers stay consistent with their learning goals, build practical skills, prepare for interviews, and discover career opportunities — all in one place.',
    problem:
      'Students and freshers often struggle to stay consistent with learning, find the right learning resources, follow structured roadmaps, and prepare for job opportunities. Lack of personalized guidance, accountability, and practical direction makes it difficult to turn learning goals into real career progress.',
    solution:
      'Growzi AI provides a personalized learning and career development experience with AI-powered roadmaps, daily learning goals, habit tracking, focus sessions, coding practice, AI tutoring, and interview preparation. It also connects learners with projects, certificates, job opportunities, and mentor guidance — helping them stay accountable, build confidence, and turn their learning into career growth.',
    tags: ['Mobile App', 'EdTech', 'AI-Powered', 'Accessibility'],
    tools: ['Figma', 'Miro', 'Notion', 'User Research', 'Prototyping'],
    image: '/assets/aistudio/growzi_ai_f5453102.jpeg',
    imageAlt: 'Growzi AI UX Case Study showcase poster',
    problemSurfaceClass: 'bg-[#EFE6FA]/85 dark:bg-[#2D1E44]/80',
    featured: true,
    reverse: false,
    externalUrl:
      'https://www.behance.net/gallery/258234593/Growzi-AI-Learning-Career-Growth-Platform',
  },
  {
    id: 'vsm-system',
    title: 'Vehicle Service Management System (VSM)',
    subtitle: 'Web Development Project · Full Stack',
    category: 'fullstack',
    categoryLabel: 'Full Stack Web',
    summary:
      'A web-based vehicle service management platform designed to simplify maintenance and service center operations. It helps users book vehicle services, manage service requests, track service progress, receive service reminders, and maintain their vehicle service history.',
    problem:
      'Vehicle owners often face difficulties finding suitable service centers and booking appointments. Tracking service progress and managing maintenance schedules can be inconvenient. Manual record-keeping makes it difficult to maintain service history. These challenges lead to delays, confusion, and a poor service experience.',
    solution:
      'VSM provides a user-friendly platform for booking vehicle services and managing service requests. Users can track service progress and maintain their vehicle service history. Automated maintenance reminders help users stay updated on upcoming services. A simple, responsive interface makes the process convenient. An admin dashboard helps manage customer requests and update service statuses.',
    tags: ['Web App', 'Full Stack', 'Vehicle Management', 'Automotive'],
    tools: ['HTML5', 'CSS3', 'JavaScript', 'Tailwind CSS', 'PHP', 'MySQL'],
    image: '/assets/aistudio/vsm_tumbnail_dd0d7bb7.jpeg',
    imageAlt: 'Vehicle Service Management System (VSM) full stack project thumbnail',
    problemSurfaceClass: 'bg-[#F7EFE6]/90 dark:bg-[#312338]/88',
    problemTitleClass: 'text-[#7A4419] dark:text-[#E5B88B]',
    tagsClass: 'text-[#7A4419] dark:text-[#E5B88B]',
    featured: true,
    reverse: true,
    externalUrl:
      'https://github.com/Sravya0408/vehicle-service-management-system',
  },
  {
    id: 'tcs-genai-chatbot',
    title: 'TCS Annual Report Gen AI Chatbot',
    subtitle: 'Gen AI Project',
    category: 'ai-ml',
    categoryLabel: 'Generative AI',
    summary:
      'A Generative AI-powered chatbot that helps users quickly retrieve and understand information from the TCS Annual Report PDF by asking questions in natural language.',
    problem:
      'Annual reports contain large amounts of financial, operational, and business information spread across hundreds of pages. Finding specific details, such as revenue performance, business growth, and company highlights, through manual searching can be time-consuming and difficult. Users may need to go through multiple pages to locate relevant information and understand the context.',
    solution:
      'Built an end-to-end Retrieval-Augmented Generation (RAG) chatbot using Python, FAISS vector indexing, and LLMs to ingest the TCS Annual Report PDF, retrieve relevant sections across hundreds of pages, and deliver accurate, context-aware answers in natural language within seconds.',
    tags: ['Gen-AI', 'Python', 'RAG', 'Document Q&A', 'OpenAI LLM'],
    tools: ['Python', 'FAISS', 'LangChain', 'OpenAI LLM', 'Prompt Engineering'],
    image: '/assets/aistudio/tcs_thumbnail_60afe049.jpeg',
    imageAlt: 'TCS Annual Report Gen AI Project showcase thumbnail',
    problemSurfaceClass: 'bg-[#EAF2FF]/85 dark:bg-[#1E2C52]/88',
    problemTitleClass: 'text-[#1D4ED8] dark:text-[#93C5FD]',
    tagsClass: 'text-[#1D4ED8] dark:text-[#93C5FD]',
    featured: true,
    reverse: false,
    externalUrl:
      'https://github.com/Sravya0408/TCS-Annual-Report-Gen-AI-Chatbot-RAG-Based-',
  },
  {
    id: 'zylo-travel',
    title: 'ZYLO – Travel Landing Page',
    subtitle: 'UI/UX Case Study',
    category: 'uiux',
    categoryLabel: 'UI/UX Design',
    summary:
      'A travel booking landing page case study designed to help users discover destinations, explore travel packages, and plan memorable journeys through a seamless and engaging experience.',
    tags: ['Travel UI', 'Landing Page', 'Responsive Design', 'Figma'],
    tools: ['Figma', 'Wireframing', 'Visual Design', 'Prototyping'],
    image: '/assets/aistudio/zylo_tumbnail_d0ec3edf.jpeg',
    imageAlt: 'ZYLO Travel & Tour Landing Page UI/UX Case Study thumbnail',
    featured: false,
    externalUrl:
      'https://www.behance.net/gallery/258254435/Zylo-Travel-Tour-Landing-Page',
  },
  {
    id: 'papaya-leaf-ml',
    title: 'Papaya Leaf Disease Detection & Prediction',
    subtitle: 'Machine Learning Project',
    category: 'ai-ml',
    categoryLabel: 'Machine Learning',
    summary:
      'A deep learning-based system that identifies and classifies papaya leaf diseases from images, helping detect diseases early and support healthier crop management.',
    tags: ['Deep Learning', 'ResNet-18', 'CBAM', 'Computer Vision'],
    tools: ['Python', 'PyTorch', 'ResNet-18 + CBAM', 'Image Classification'],
    image: '/assets/aistudio/papaya_leaf_thumbnail_12f6e354.jpeg',
    imageAlt: 'Papaya Leaf Disease Detection and Classification using ResNet-18 with CBAM thumbnail',
    featured: false,
    externalUrl:
      'https://github.com/Sravya0408/Papaya-Leaf-Disease-Detection-and-Classification-using-ResNet-50',
  },
  {
    id: 'chicken-biryani-poster',
    title: 'Chicken Biryani – Food Poster Design',
    subtitle: 'Canva Graphic Design Project',
    category: 'graphic',
    categoryLabel: 'Graphic Design',
    summary:
      'A vibrant food promotional poster designed in Canva to showcase delicious chicken biryani through appealing food imagery, attractive typography, and engaging visual elements.',
    tags: ['Graphic Design', 'Poster Design', 'Brand Visuals', 'Canva'],
    tools: ['Canva', 'Typography', 'Color Hierarchy', 'Layout Design'],
    image: '/assets/aistudio/chiken_7abf7aff.jpeg',
    imageAlt: 'Chicken Biryani food advertisement poster graphic design showcase',
    featured: false,
    externalUrl:
      'https://www.behance.net/gallery/258436191/Chicken-BiryaniFood-Advertising-Social-Media-Design',
  },
];

const FILTER_TABS: {id: ProjectFilter; label: string}[] = [
  {id: 'all', label: 'All Projects'},
  {id: 'uiux', label: 'UI/UX Design'},
  {id: 'fullstack', label: 'Full Stack'},
  {id: 'ai-ml', label: 'Gen AI & ML'},
  {id: 'graphic', label: 'Graphic Design'},
];

function ProjectThumbnail({
  project,
  supportsFinePointer,
  prefersReducedMotion,
  onClick,
  aspectClass = 'aspect-[16/9]',
}: {
  project: ProjectItem;
  supportsFinePointer: boolean;
  prefersReducedMotion: boolean;
  onClick?: () => void;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(180);
  const mouseY = useMotionValue(110);
  const smoothX = useSpring(mouseX, {stiffness: 150, damping: 26});
  const smoothY = useSpring(mouseY, {stiffness: 150, damping: 26});
  const highlight = useMotionTemplate`radial-gradient(190px circle at ${smoothX}px ${smoothY}px, rgba(255, 244, 255, 0.26), rgba(233, 200, 232, 0.08) 48%, transparent 74%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!supportsFinePointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      aria-label={onClick ? `Preview ${project.title}` : undefined}
      className={`group/thumb relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#EFE6FA]/50 dark:bg-[#1B112B] ${aspectClass} w-full ${
        onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]' : ''
      }`}
    >
      {!failed ? (
        <img
          src={project.image}
          alt={project.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/thumb:scale-[1.06]"
        />
      ) : (
        <div className="flex h-full min-h-[190px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E9DDF8] to-[#E9C8E8] dark:from-[#2D1E44] dark:to-[#1B112B] p-6 text-center">
          <Layers className="h-7 w-7 text-[#7139B5] dark:text-[#C7A8FA]" />
          <p className="font-display text-base font-bold text-[#291B39] dark:text-[#F5EEFF]">
            {project.title}
          </p>
        </div>
      )}

      {supportsFinePointer && !prefersReducedMotion && !failed && (
        <motion.div
          aria-hidden="true"
          style={{background: highlight}}
          animate={{opacity: hovered ? 1 : 0}}
          transition={{duration: 0.28}}
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
        />
      )}
    </div>
  );
}

export function Projects() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const headingRef = useRef<HTMLDivElement | null>(null);
  const headingInView = useInView(headingRef, {once: true, amount: 0.45});

  const easeCurve: [number, number, number, number] = [0.16, 1, 0.3, 1];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 768px)');
    const updatePointer = () => setSupportsFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => mq.removeEventListener('change', updatePointer);
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  const filteredProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeFilter);

  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const compactProjects = filteredProjects.filter((p) => !p.featured);

  const renderViewProjectButton = (project: ProjectItem, compact = false) => {
    const baseClass = `group/btn inline-flex items-center gap-1.5 rounded-xl border border-[#7139B5]/30 dark:border-[#C7A8FA]/42 bg-white/95 dark:bg-[#2B1D44]/95 ${
      compact ? 'px-3.5 py-2 text-xs' : 'px-4 py-2 text-xs sm:text-[13px]'
    } font-semibold text-[#291B39] dark:text-[#F8F3FF] transition-all duration-200 hover:border-[#7139B5] dark:hover:border-[#9864E9] hover:bg-[#7139B5] dark:hover:bg-[#9864E9] hover:text-white dark:hover:text-[#140D26] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]`;

    if (project.externalUrl) {
      return (
        <a
          href={project.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClass}
        >
          <span>View Project</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setSelectedProject(project)}
        className={baseClass}
      >
        <span>View Project</span>
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
      </button>
    );
  };

  return (
    <section
      id="projects"
      className="relative pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 lg:pb-20"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading: Blur-to-sharp reveal followed by left-to-right underline draw */}
        <div ref={headingRef} className="text-center mb-10 sm:mb-12">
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
            Projects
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

          <motion.p
            initial={prefersReducedMotion ? false : {opacity: 0, y: 10}}
            animate={headingInView ? {opacity: 1, y: 0} : undefined}
            transition={{duration: 0.5, delay: 0.25, ease: easeCurve}}
            className="mx-auto mt-4 max-w-2xl text-[15px] sm:text-base leading-relaxed text-[#665873] dark:text-[#D3C8E8]"
          >
            Selected UI/UX case studies, full-stack web applications, Generative AI solutions, and creative design works.
          </motion.p>

          {/* Clean Segmented Filter Tabs + Explore More Portfolio Link */}
          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white/75 dark:bg-[#221638]/92 p-1.5 backdrop-blur-md shadow-xs">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center justify-center gap-1.5"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] ${
                      isActive
                        ? 'bg-[#7139B5] dark:bg-[#9864E9] text-white dark:text-[#140D26] shadow-xs'
                        : 'text-[#665873] dark:text-[#D3C8E8] hover:text-[#291B39] dark:hover:text-[#F8F3FF] hover:bg-[#E9DDF8]/50 dark:hover:bg-[#31204A]/80'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-5 w-px bg-[var(--border-subtle)] mx-0.5"
            />

            <a
              href="https://seemyworks.com/portfolio/Sravya-70"
              target="_blank"
              rel="noopener noreferrer"
              className="group/explore inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#7139B5] dark:text-[#D5A8E8] transition-all duration-200 hover:bg-[#E9DDF8]/60 dark:hover:bg-[#31204A]/85 hover:text-[#5E2D9B] dark:hover:text-[#F8F3FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
            >
              <span>Explore More</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/explore:translate-x-0.5 group-hover/explore:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Single Clear Collection Heading Inside Main Projects Section */}
        <div className="mb-7 sm:mb-8 flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-3">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]">
            Explore Projects
          </h3>
          <span className="text-xs sm:text-sm font-medium text-[#665873] dark:text-[#D3C8E8] tabular-nums">
            {filteredProjects.length}{' '}
            {filteredProjects.length === 1 ? 'Project' : 'Projects'}
          </span>
        </div>

        {/* Featured Alternating Problem / Solution Cards */}
        {featuredProjects.length > 0 && (
          <div className="space-y-8 sm:space-y-10">
            {featuredProjects.map((project, index) => {
              const isReversed = activeFilter === 'all' && Boolean(project.reverse);
              return (
                <motion.article
                  key={project.id}
                  initial={prefersReducedMotion ? false : {opacity: 0, y: 22}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.2}}
                  transition={{
                    duration: 0.52,
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                    ease: easeCurve,
                  }}
                  className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/85 dark:bg-[#221638]/92 backdrop-blur-md shadow-[var(--shadow-soft)]"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Thumbnail + Title + Summary Side */}
                    <div
                      className={`lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-5 ${
                        isReversed ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="space-y-5">
                        <ProjectThumbnail
                          project={project}
                          supportsFinePointer={supportsFinePointer}
                          prefersReducedMotion={prefersReducedMotion}
                          onClick={() => setSelectedProject(project)}
                          aspectClass="aspect-[16/9]"
                        />

                        <div>
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                            <h4 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]">
                              {project.title}
                            </h4>
                            <span
                              aria-hidden="true"
                              className="text-[#7139B5]/50 dark:text-[#C7A8FA]/65"
                            >
                              ·
                            </span>
                            <span className="text-xs sm:text-[13px] font-semibold text-[#7139B5] dark:text-[#C7A8FA]">
                              {project.subtitle}
                            </span>
                          </div>

                          <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.7] text-[#665873] dark:text-[#D3C8E8]">
                            {project.summary}
                          </p>
                        </div>
                      </div>

                      <div className="pt-1">{renderViewProjectButton(project)}</div>
                    </div>

                    {/* Equal-Partition Problem, Solution & Tags Side */}
                    <div
                      className={`lg:col-span-6 grid grid-cols-1 grid-rows-[1fr_1fr_auto] h-full border-t lg:border-t-0 border-[var(--border-subtle)] ${
                        isReversed
                          ? 'lg:order-1 lg:border-r'
                          : 'lg:order-2 lg:border-l'
                      }`}
                    >
                      {project.problem && (
                        <div
                          className={`p-5 sm:p-7 flex flex-col justify-start ${
                            project.problemSurfaceClass ??
                            'bg-[#EFE6FA]/80 dark:bg-[#2F1F4C]/88'
                          }`}
                        >
                          <h5
                            className={`text-sm font-bold tracking-[0.04em] uppercase ${
                              project.problemTitleClass ??
                              'text-[#7139B5] dark:text-[#C7A8FA]'
                            }`}
                          >
                            The Problem
                          </h5>
                          <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.72] text-[#291B39]/85 dark:text-[#EFE7FC]">
                            {project.problem}
                          </p>
                        </div>
                      )}

                      {project.solution && (
                        <div className="p-5 sm:p-7 border-t border-[var(--border-subtle)] flex flex-col justify-start">
                          <h5 className="text-sm font-bold tracking-[0.04em] uppercase text-[#291B39] dark:text-[#F8F3FF]">
                            The Solution
                          </h5>
                          <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.72] text-[#665873] dark:text-[#D3C8E8]">
                            {project.solution}
                          </p>
                        </div>
                      )}

                      {/* Clean Unboxed Metadata Tags Partition */}
                      <div
                        className={`px-5 sm:px-7 py-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-medium ${
                          project.tagsClass ??
                          'text-[#7139B5] dark:text-[#E2A8DC]'
                        }`}
                      >
                        {project.tags.map((tag, tagIdx) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-2"
                          >
                            <span>{tag}</span>
                            {tagIdx < project.tags.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="text-[#665873]/50 dark:text-[#D3C8E8]/55"
                              >
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Bottom 3-Column Showcase Grid */}
        {compactProjects.length > 0 && (
          <div
            className={`${
              featuredProjects.length > 0 ? 'mt-8 sm:mt-10' : ''
            } grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2 lg:grid-cols-3`}
          >
            {compactProjects.map((project, index) => (
              <motion.article
                key={project.id}
                initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{
                  duration: 0.48,
                  delay: prefersReducedMotion ? 0 : index * 0.07,
                  ease: easeCurve,
                }}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white/85 dark:bg-[#221638]/92 backdrop-blur-md p-5 shadow-[var(--shadow-soft)]"
              >
                <div className="space-y-4">
                  <ProjectThumbnail
                    project={project}
                    supportsFinePointer={supportsFinePointer}
                    prefersReducedMotion={prefersReducedMotion}
                    onClick={() => setSelectedProject(project)}
                    aspectClass="aspect-[16/9]"
                  />

                  <div>
                    <p className="text-xs font-semibold text-[#7139B5] dark:text-[#C7A8FA]">
                      {project.subtitle}
                    </p>
                    <h4 className="mt-1 font-display text-lg sm:text-[19px] font-bold leading-snug text-[#291B39] dark:text-[#F8F3FF]">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm leading-[1.68] text-[#665873] dark:text-[#D3C8E8]">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <span className="truncate text-xs font-medium text-[#665873] dark:text-[#E2A8DC]">
                    {project.tags.slice(0, 2).join(' · ')}
                  </span>

                  {renderViewProjectButton(project, true)}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Poster & Project Details Preview Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#110B20]/65 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div
              initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.96, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={prefersReducedMotion ? undefined : {opacity: 0, scale: 0.96, y: 12}}
              transition={{duration: 0.24, ease: easeCurve}}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-white dark:bg-[#221638] p-5 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project preview"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white/90 dark:bg-[#19102C] text-[#291B39] dark:text-[#F8F3FF] hover:border-[#7139B5] dark:hover:border-[#C7A8FA] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7139B5] dark:text-[#C7A8FA]">
                  {selectedProject.categoryLabel} · {selectedProject.subtitle}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#291B39] dark:text-[#F8F3FF]"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <div className="mt-5">
                <ProjectThumbnail
                  project={selectedProject}
                  supportsFinePointer={supportsFinePointer}
                  prefersReducedMotion={prefersReducedMotion}
                  aspectClass="aspect-[16/9]"
                />
              </div>

              <div className="mt-6 space-y-5">
                <p className="text-[15px] sm:text-base leading-[1.75] text-[#665873] dark:text-[#D3C8E8]">
                  {selectedProject.summary}
                </p>

                {selectedProject.problem && selectedProject.solution && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      className={`rounded-xl p-4 ${
                        selectedProject.problemSurfaceClass ??
                        'bg-[#EFE6FA]/75 dark:bg-[#2F1F4C]/88'
                      }`}
                    >
                      <h4
                        className={`text-xs font-bold uppercase tracking-[0.06em] ${
                          selectedProject.problemTitleClass ??
                          'text-[#7139B5] dark:text-[#C7A8FA]'
                        }`}
                      >
                        The Problem
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#291B39]/85 dark:text-[#EFE7FC]">
                        {selectedProject.problem}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[#F7F3FC]/60 dark:bg-[#19102C]/85 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-[#291B39] dark:text-[#F8F3FF]">
                        The Solution
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#665873] dark:text-[#D3C8E8]">
                        {selectedProject.solution}
                      </p>
                    </div>
                  </div>
                )}

                <div className="border-t border-[var(--border-subtle)] pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#7139B5] dark:text-[#C7A8FA]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Tools &amp; Focus</span>
                    </span>
                    <p className="text-sm font-medium text-[#291B39] dark:text-[#F8F3FF]">
                      {selectedProject.tools.join(' · ')}
                    </p>
                  </div>

                  {selectedProject.externalUrl ? (
                    <a
                      href={selectedProject.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7139B5] dark:bg-[#9864E9] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#140D26] transition-colors hover:bg-[#5E2D9B] dark:hover:bg-[#AA7BF3] whitespace-nowrap shrink-0"
                    >
                      <span>Open Project Link</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <span className="text-xs font-medium text-[#665873] dark:text-[#D3C8E8]">
                      External project link can be configured individually per project.
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
