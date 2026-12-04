import {useEffect, useRef, useState, type FormEvent, type MouseEvent} from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

const CONTACT_EMAIL = 'mamidisravya47@gmail.com';
const GITHUB_URL = 'https://github.com/Sravya0408';
const BEHANCE_URL = 'https://www.behance.net/sravyamamidi';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/sravya-mamidi-895195267/?lipi=urn%3Ali%3Apage%3Ad_flagship3_feed%3BLxEc5wBVTh%2BPF7ml13Wlvg%3D%3D';

/**
 * Internal phone/call plugin configuration.
 * Kept strictly internal and never rendered as visible text anywhere on the page.
 */
const PHONE_CALL_PLUGIN_CONFIG = {
  countryCode: '+91',
  subscriber: '8309929899',
  launchDialer: () => {
    window.location.href = `tel:+91${'8309929899'}`;
  },
};

export function Contact() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);
  const [cardHovered, setCardHovered] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const headingRef = useRef<HTMLDivElement | null>(null);
  const headingInView = useInView(headingRef, {once: true, amount: 0.45});

  const cardMouseX = useMotionValue(220);
  const cardMouseY = useMotionValue(160);
  const smoothX = useSpring(cardMouseX, {stiffness: 160, damping: 24});
  const smoothY = useSpring(cardMouseY, {stiffness: 160, damping: 24});
  const cardSpot = useMotionTemplate`radial-gradient(340px circle at ${smoothX}px ${smoothY}px, var(--contact-spot-color), transparent 72%)`;

  const easeCurve: [number, number, number, number] = [0.16, 1, 0.3, 1];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 768px)');
    const updatePointer = () => setSupportsFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => mq.removeEventListener('change', updatePointer);
  }, []);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!supportsFinePointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    cardMouseX.set(e.clientX - rect.left);
    cardMouseY.set(e.clientY - rect.top);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleQuickCall = () => {
    PHONE_CALL_PLUGIN_CONFIG.launchDialer();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitted(true);

    const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Hi Sravya,\n\n${trimmedMessage}\n\nBest regards,\n${trimmedName}\n(${trimmedEmail})`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative pt-10 sm:pt-14 lg:pt-16 pb-24 sm:pb-28 lg:pb-32"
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
            transition={{duration: 0.6, ease: easeCurve}}
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#291B39] dark:text-[#F8F3FF]"
          >
            Contact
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
            className="mx-auto mt-3 h-[3px] w-16 origin-left rounded-full bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#E9C8E8] dark:from-[#9864E9] dark:to-[#E2A8DC]"
          />

          <motion.p
            initial={prefersReducedMotion ? false : {opacity: 0, y: 10}}
            animate={headingInView ? {opacity: 1, y: 0} : undefined}
            transition={{duration: 0.5, delay: 0.25, ease: easeCurve}}
            className="mx-auto mt-4 max-w-xl font-display text-lg sm:text-[22px] font-semibold tracking-tight text-[#291B39] dark:text-[#F8F3FF]"
          >
            Let&apos;s build something{' '}
            <span className="bg-gradient-to-r from-[#7139B5] via-[#A94FB8] to-[#D473C3] dark:from-[#C7A8FA] dark:via-[#E2A8DC] dark:to-[#9864E9] bg-clip-text text-transparent font-bold">
              thoughtful
            </span>{' '}
            together.
          </motion.p>
        </div>

        {/* Balanced 12-Column Editorial Layout (Equal Bottom Alignment on Laptop & Desktop) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-9 lg:items-stretch">
          {/* Left Column: Direct Info, Email, Social Links & Location/Availability */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.52, ease: easeCurve}}
            className="lg:col-span-5 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#7139B5] dark:text-[#D5A8E8]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Get In Touch</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] font-bold leading-snug text-[#291B39] dark:text-[#F8F3FF]">
                Have a project, role, or creative idea in mind?
              </h3>
              <p className="text-[15px] sm:text-base leading-[1.72] text-[#665873] dark:text-[#D3C8E8]">
                I&apos;m open to UI/UX Design, Frontend &amp; Full Stack Web Development, and Generative AI opportunities. Reach out directly or drop a quick note using the form.
              </p>
            </div>

            <div className="space-y-3.5">
              {/* Direct Email Card with One-Click Copy */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md p-4 sm:p-5 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#7139B5]/35 dark:hover:border-[#C7A8FA]/45">
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="group/mail flex min-w-0 items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA] rounded-lg"
                  >
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9DDF8]/85 dark:bg-[#2E1F4A] border border-transparent dark:border-[#C7A8FA]/25 text-[#7139B5] dark:text-[#C7A8FA] transition-all duration-300 group-hover/mail:bg-gradient-to-br group-hover/mail:from-[#7139B5] group-hover/mail:to-[#C674B8] group-hover/mail:text-white dark:group-hover/mail:from-[#9864E9] dark:group-hover/mail:to-[#E2A8DC] dark:group-hover/mail:text-[#140D26]">
                      <Mail className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#665873] dark:text-[#D3C8E8]">
                        Email Me
                      </p>
                      <p className="truncate text-sm sm:text-[15px] font-semibold text-[#291B39] dark:text-[#F8F3FF] group-hover/mail:text-[#7139B5] dark:group-hover/mail:text-[#C7A8FA] transition-colors">
                        {CONTACT_EMAIL}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[#F7F3FC] dark:bg-[#1A112E] px-3 py-2 text-xs font-semibold text-[#7139B5] dark:text-[#C7A8FA] transition-colors hover:border-[#7139B5] dark:hover:border-[#C7A8FA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Balanced 2x2 Grid: GitHub, Behance, LinkedIn & Current Location / Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md px-4 py-3.5 shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-[#7139B5]/40 dark:hover:border-[#C7A8FA]/45 hover:shadow-[0_12px_26px_-12px_rgba(113,57,181,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E9DDF8]/80 dark:bg-[#2E1F4A] border border-transparent dark:border-[#C7A8FA]/22 text-[#7139B5] dark:text-[#C7A8FA] transition-colors group-hover:bg-[#7139B5] group-hover:text-white dark:group-hover:bg-[#9864E9] dark:group-hover:text-[#140D26]">
                      <Github className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#291B39] dark:text-[#F8F3FF]">
                        GitHub
                      </p>
                      <p className="truncate text-xs text-[#665873] dark:text-[#D3C8E8]">
                        @Sravya0408
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7139B5] dark:text-[#C7A8FA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={BEHANCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md px-4 py-3.5 shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-[#7139B5]/40 dark:hover:border-[#C7A8FA]/45 hover:shadow-[0_12px_26px_-12px_rgba(113,57,181,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E9C8E8]/65 dark:bg-[#2E1F4A] border border-transparent dark:border-[#E2A8DC]/22 text-xs font-bold text-[#7139B5] dark:text-[#E2A8DC] transition-colors group-hover:bg-[#7139B5] group-hover:text-white dark:group-hover:bg-[#9864E9] dark:group-hover:text-[#140D26]">
                      Bē
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#291B39] dark:text-[#F8F3FF]">
                        Behance
                      </p>
                      <p className="truncate text-xs text-[#665873] dark:text-[#D3C8E8]">
                        Case Studies
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7139B5] dark:text-[#C7A8FA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md px-4 py-3.5 shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-[#7139B5]/40 dark:hover:border-[#C7A8FA]/45 hover:shadow-[0_12px_26px_-12px_rgba(113,57,181,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E9DDF8]/80 dark:bg-[#2E1F4A] border border-transparent dark:border-[#C7A8FA]/22 text-[#7139B5] dark:text-[#C7A8FA] transition-colors group-hover:bg-[#7139B5] group-hover:text-white dark:group-hover:bg-[#9864E9] dark:group-hover:text-[#140D26]">
                      <Linkedin className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#291B39] dark:text-[#F8F3FF]">
                        LinkedIn
                      </p>
                      <p className="truncate text-xs text-[#665873] dark:text-[#D3C8E8]">
                        Sravya Mamidi
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7139B5] dark:text-[#C7A8FA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-white/80 dark:bg-[#221638]/92 backdrop-blur-md px-4 py-3.5 shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-[#7139B5]/35 dark:hover:border-[#C7A8FA]/45">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E9C8E8]/65 dark:bg-[#2E1F4A] border border-transparent dark:border-[#E2A8DC]/22 text-[#7139B5] dark:text-[#E2A8DC]">
                    <MapPin className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#291B39] dark:text-[#F8F3FF]">
                      Bangalore, Karnataka
                    </p>
                    <p className="text-[11.5px] leading-snug text-[#665873] dark:text-[#D3C8E8]">
                      Available worldwide · Remote-friendly
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Contact Form Card (Full-Height Aligned on Laptop) */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.55, delay: 0.08, ease: easeCurve}}
            onMouseEnter={() => setCardHovered(true)}
            onMouseLeave={() => setCardHovered(false)}
            onMouseMove={handleCardMouseMove}
            className="lg:col-span-7 relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/85 dark:bg-[#221638]/92 backdrop-blur-md p-6 sm:p-8 shadow-[var(--shadow-soft)]"
          >
            {/* Top gradient hairline accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#7139B5]/40 via-[#C674B8]/65 to-[#7139B5]/40 dark:from-[#9864E9]/55 dark:via-[#E2A8DC]/80 dark:to-[#9864E9]/55"
            />

            {supportsFinePointer && !prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{background: cardSpot}}
                animate={{opacity: cardHovered ? 1 : 0}}
                transition={{duration: 0.25}}
                className="pointer-events-none absolute inset-0 [--contact-spot-color:rgba(168,85,247,0.11)] dark:[--contact-spot-color:rgba(199,168,250,0.18)]"
              />
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="relative z-10 flex flex-1 flex-col justify-between gap-5"
            >
              <div className="flex flex-1 flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#291B39] dark:text-[#F8F3FF] mb-2"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      required
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F7F3FC]/65 dark:bg-[#19102C]/92 px-4 py-3 text-sm text-[#291B39] dark:text-[#F8F3FF] placeholder:text-[#665873]/60 dark:placeholder:text-[#C2B6D6]/55 transition-all duration-200 focus:border-[#7139B5] dark:focus:border-[#C7A8FA] focus:bg-white dark:focus:bg-[#1D1333] focus:outline-none focus:ring-2 focus:ring-[#7139B5]/20 dark:focus:ring-[#C7A8FA]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#291B39] dark:text-[#F8F3FF] mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F7F3FC]/65 dark:bg-[#19102C]/92 px-4 py-3 text-sm text-[#291B39] dark:text-[#F8F3FF] placeholder:text-[#665873]/60 dark:placeholder:text-[#C2B6D6]/55 transition-all duration-200 focus:border-[#7139B5] dark:focus:border-[#C7A8FA] focus:bg-white dark:focus:bg-[#1D1333] focus:outline-none focus:ring-2 focus:ring-[#7139B5]/20 dark:focus:ring-[#C7A8FA]/25"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold uppercase tracking-[0.06em] text-[#291B39] dark:text-[#F8F3FF] mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your project, opportunity, or question..."
                    required
                    className="w-full flex-1 min-h-[145px] lg:min-h-[175px] resize-y rounded-xl border border-[var(--border-subtle)] bg-[#F7F3FC]/65 dark:bg-[#19102C]/92 px-4 py-3 text-sm leading-relaxed text-[#291B39] dark:text-[#F8F3FF] placeholder:text-[#665873]/60 dark:placeholder:text-[#C2B6D6]/55 transition-all duration-200 focus:border-[#7139B5] dark:focus:border-[#C7A8FA] focus:bg-white dark:focus:bg-[#1D1333] focus:outline-none focus:ring-2 focus:ring-[#7139B5]/20 dark:focus:ring-[#C7A8FA]/25"
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      role="alert"
                      initial={{opacity: 0, y: -4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      className="text-xs sm:text-sm font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                    >
                      {error}
                    </motion.p>
                  )}

                  {submitted && !error && (
                    <motion.div
                      role="status"
                      initial={{opacity: 0, y: -4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      className="rounded-xl border border-[#7139B5]/25 dark:border-[#C7A8FA]/32 bg-[#EFE6FA]/75 dark:bg-[#2E1F4A]/85 px-4 py-3 text-xs sm:text-sm text-[#291B39] dark:text-[#F8F3FF]"
                    >
                      Opening your email client to send your message to{' '}
                      <span className="font-semibold text-[#7139B5] dark:text-[#C7A8FA]">
                        {CONTACT_EMAIL}
                      </span>
                      . You can also copy the address or launch a quick call anytime.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {/* Internal Phone Call Plugin Trigger (never displays digits as text) */}
                <button
                  type="button"
                  onClick={handleQuickCall}
                  aria-label="Connect via direct call"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#F7F3FC]/85 dark:bg-[#2A1C45] px-4 py-3 text-xs sm:text-sm font-semibold text-[#7139B5] dark:text-[#D5A8E8] transition-all duration-200 hover:border-[#7139B5] dark:hover:border-[#C7A8FA] hover:bg-[#E9DDF8]/70 dark:hover:bg-[#352356] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
                >
                  <PhoneCall className="h-4 w-4" strokeWidth={2} />
                  <span>Quick Call</span>
                </button>

                <button
                  type="submit"
                  className="group/send relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#7139B5] dark:bg-[#9864E9] px-6 py-3 text-sm font-semibold text-white dark:text-[#140D26] shadow-[0_10px_24px_-8px_rgba(113,57,181,0.52)] dark:shadow-[0_12px_26px_-8px_rgba(152,100,233,0.52)] transition-all duration-300 hover:shadow-[0_0_24px_rgba(213,168,232,0.55)] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7139B5] dark:focus-visible:ring-[#C7A8FA]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7139B5] via-[#B45BB8] to-[#D47CC3] dark:from-[#9864E9] dark:via-[#C278D9] dark:to-[#E2A8DC] opacity-0 transition-opacity duration-300 group-hover/send:opacity-100"
                  />
                  <span className="relative z-10">Send Message</span>
                  <Send className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
