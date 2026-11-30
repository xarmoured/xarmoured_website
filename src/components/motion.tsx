'use client';
import { motion, useReducedMotion } from 'framer-motion';
/**
 * Scroll-in reveal for the admin workspace only. Public pages don't use it, so framer-motion
 * stays out of public bundles (docs/v2/05-performance.md, F5; v2 motion is CSS, see 04-motion.md).
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduced ? { y: 0 } : { y: [10, 0] }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduced ? 0 : 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
