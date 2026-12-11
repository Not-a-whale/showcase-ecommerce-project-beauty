'use client';

import { m, type HTMLMotionProps } from 'framer-motion';
import styles from './Button.module.scss';

type Variant = 'solid' | 'outline';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  variant?: Variant;
  fullWidth?: boolean;
}

export function Button({ variant = 'solid', fullWidth, className, children, ...rest }: ButtonProps) {
  const cls = [styles.button, styles[variant], fullWidth && styles.fullWidth, className]
    .filter(Boolean)
    .join(' ');

  return (
    <m.button
      type="button"
      className={cls}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.12 }}
      {...rest}
    >
      {children}
    </m.button>
  );
}
