'use client';

import { AnimatePresence, m } from 'framer-motion';
import styles from './QtyStepper.module.scss';

interface QtyStepperProps {
  value: number;
  max: number;
  min?: number;
  onChange: (next: number) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

const valueMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2, ease: 'easeOut' as const },
};

export function QtyStepper({ value, max, min = 1, onChange, label, disabled, className }: QtyStepperProps) {
  return (
    <div className={[styles.stepper, className].filter(Boolean).join(' ')} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className={styles.value} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span key={value} className={styles.number} {...valueMotion}>
            {value}
          </m.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
