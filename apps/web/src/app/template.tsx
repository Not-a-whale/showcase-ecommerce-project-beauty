'use client';

import { m } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';

let hasNavigated = false;

export default function Template({ children }: { children: ReactNode }) {
  const animateEnter = hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <m.div
      initial={animateEnter ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
