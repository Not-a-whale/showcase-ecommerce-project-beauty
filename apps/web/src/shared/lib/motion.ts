import type { Transition, Variants } from 'framer-motion';

export const EASE_OUT: Transition = { duration: 0.18, ease: [0.22, 1, 0.36, 1] };

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealOptions {
  axis?: 'x' | 'y';
  distance?: number;
  stagger?: number;
  delay?: number;
}

// Stagger-in reveal for a heading/copy/link block: the container itself eases
// in along `axis`, then its children (marked with the returned `item` variants)
// follow with a smaller offset, staggered one after another.
export function revealVariants({
  axis = 'y',
  distance = 28,
  stagger = 0.09,
  delay = 0.15,
}: RevealOptions = {}): { container: Variants; item: Variants } {
  const itemDistance = Math.round(distance / 2.8);
  const offset = (value: number) => (axis === 'x' ? { x: value } : { y: value });

  return {
    container: {
      hidden: { opacity: 0, ...offset(distance) },
      visible: {
        opacity: 1,
        ...offset(0),
        transition: { duration: 0.7, ease: REVEAL_EASE, staggerChildren: stagger, delayChildren: delay },
      },
    },
    item: {
      hidden: { opacity: 0, ...offset(itemDistance) },
      visible: { opacity: 1, ...offset(0), transition: { duration: 0.45, ease: REVEAL_EASE } },
    },
  };
}

export const dropdownMotion = (placement: 'top' | 'bottom' = 'bottom') => ({
  initial: { opacity: 0, y: placement === 'top' ? 6 : -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: placement === 'top' ? 4 : -4, scale: 0.98, transition: { duration: 0.12 } },
  transition: EASE_OUT,
  style: { transformOrigin: placement === 'top' ? 'bottom center' : 'top center' },
});
