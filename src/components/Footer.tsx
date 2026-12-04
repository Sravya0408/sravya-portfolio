import {ArrowUp, Github, Linkedin, Mail} from 'lucide-react';
import {useReducedMotion} from 'motion/react';

const FOOTER_LINKS = [
  {label: 'Home', href: '#home'},
  {label: 'About', href: '#about'},
  {label: 'Experience', href: '#experience'},
  {label: 'Projects', href: '#projects'},
  {label: 'Skills', href: '#skills'},
  {label: 'Contact', href: '#contact'},
];

export function Footer() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleScrollTo = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const el = document.querySelector(href);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth'});
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="relative z-20 -mt-14 sm:-mt-20 lg:-mt-24 text-[#F5EEFF]">
      {/* Organic Sweeping Top Wave Transition matching Figma Portfolio Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative w-full overflow-hidden leading-none bg-transparent"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-14 sm:h-20 lg:h-24 w-full"
        >
          <path
            d="M0,78 C240,18 430,118 720,68 C1010,18 1210,104 1440,34 L1440,120 L0,120 Z"
            className="fill-[#2A144D] dark:fill-[#1B0E33]"
          />
        </svg>
      </div>

      <div className="bg-gradient-to-b from-[#2A144D] via-[#220E40] to-[#17082D] dark:from-[#1B0E33] dark:via-[#140A26] dark:to-[#0D061A]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-4 pb-10 sm:pt-6 sm:pb-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          {/* Brand Signature */}
          <div className="space-y-1.5">
            <a
              href="#home"
              onClick={(e) => handleScrollTo(e, '#home')}
              className="inline-block font-display text-2xl font-bold tracking-tight text-white hover:text-[#D5A8E8] transition-colors"
            >
              Sravya.
            </a>
            <p className="text-sm text-[#D8C9EE]">
              UI/UX Designer &amp; Web Developer · Crafting thoughtful digital experiences.
            </p>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#E5DAFA]"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social & Back to Top */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="mailto:mamidisravya47@gmail.com"
              aria-label="Email Sravya Mamidi"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#E5DAFA] transition-all duration-200 hover:border-[#D5A8E8]/50 hover:bg-white/15 hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>

            <a
              href="https://github.com/Sravya0408"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sravya Mamidi on GitHub"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#E5DAFA] transition-all duration-200 hover:border-[#D5A8E8]/50 hover:bg-white/15 hover:text-white"
            >
              <Github className="h-4 w-4" />
            </a>

            <a
              href="https://www.behance.net/sravyamamidi"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sravya Mamidi on Behance"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-xs font-bold text-[#E5DAFA] transition-all duration-200 hover:border-[#D5A8E8]/50 hover:bg-white/15 hover:text-white"
            >
              Bē
            </a>

            <a
              href="https://www.linkedin.com/in/sravya-mamidi-895195267/?lipi=urn%3Ali%3Apage%3Ad_flagship3_feed%3BLxEc5wBVTh%2BPF7ml13Wlvg%3D%3D"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sravya Mamidi on LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#E5DAFA] transition-all duration-200 hover:border-[#D5A8E8]/50 hover:bg-white/15 hover:text-white"
            >
              <Linkedin className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-white/20 cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Top</span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C7B6E2]">
          <p>© {new Date().getFullYear()} Sravya Mamidi. Designed &amp; Crafted by Sravya Mamidi.</p>
          <p>UI/UX Design · Full Stack Development · Generative AI</p>
        </div>
      </div>
      </div>
    </footer>
  );
}
