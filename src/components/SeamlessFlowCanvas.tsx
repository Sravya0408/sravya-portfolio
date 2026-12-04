import {useEffect, useState, type MouseEvent, type ReactNode} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface SeamlessFlowCanvasProps {
  children: ReactNode;
}

export function SeamlessFlowCanvas({children}: SeamlessFlowCanvasProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useSpring(mouseX, {stiffness: 130, damping: 24, mass: 0.5});
  const glowY = useSpring(mouseY, {stiffness: 130, damping: 24, mass: 0.5});
  const orbitX = useSpring(mouseX, {stiffness: 95, damping: 20, mass: 0.65});
  const orbitY = useSpring(mouseY, {stiffness: 95, damping: 20, mass: 0.65});
  const cursorGlow = useMotionTemplate`radial-gradient(460px circle at ${glowX}px ${glowY}px, var(--hero-cursor-glow), transparent 72%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 768px)');
    const updatePointer = () => setSupportsFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => mq.removeEventListener('change', updatePointer);
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!supportsFinePointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    if (!cursorActive) setCursorActive(true);
  };

  const handleMouseLeave = () => {
    setCursorActive(false);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden"
    >
      {/* Continuous Shared Background Palette, Gradients & Cursor Animation Across Sections */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(113,57,181,0.10),transparent_46%),radial-gradient(ellipse_at_20%_45%,rgba(233,200,232,0.44),transparent_52%),radial-gradient(ellipse_at_85%_68%,rgba(113,57,181,0.11),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(233,200,232,0.38),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(152,100,233,0.24),transparent_48%),radial-gradient(ellipse_at_20%_45%,rgba(226,168,220,0.17),transparent_54%),radial-gradient(ellipse_at_85%_68%,rgba(152,100,233,0.22),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(226,168,220,0.16),transparent_52%)]" />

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
          className="absolute top-[38%] right-[-6%] h-[520px] w-[520px] rounded-[58%_42%_48%_52%/52%_38%_62%_48%] bg-[#E9C8E8]/50 dark:bg-[#E2A8DC]/16 blur-3xl"
        />
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {x: [0, 16, 0], y: [0, -16, 0], scale: [1, 1.04, 1]}
          }
          transition={{duration: 19, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute bottom-12 -left-24 h-[460px] w-[460px] rounded-[52%_48%_58%_42%/44%_56%_44%_56%] bg-[#E9DDF8]/75 dark:bg-[#9864E9]/22 blur-3xl"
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

      <div className="relative z-10">{children}</div>
    </div>
  );
}
