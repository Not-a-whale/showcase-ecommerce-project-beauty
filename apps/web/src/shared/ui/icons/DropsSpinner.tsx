import styles from './DropsSpinner.module.scss';

export function DropsSpinner({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className ? `${styles.spinner} ${className}` : styles.spinner}
    >
      <path d="M12 2c1.9 2.6 2.9 4.4 2.9 5.6a2.9 2.9 0 1 1-5.8 0C9.1 6.4 10.1 4.6 12 2Z" />
      <path d="M20.7 17c-3.2.3-5.2 0-6.2-.6a2.9 2.9 0 1 1 2.9-5c1 .6 2.1 2.5 3.3 5.6Z" opacity="0.7" />
      <path d="M3.3 17c1.2-3.1 2.3-5 3.3-5.6a2.9 2.9 0 1 1 2.9 5c-1 .6-3 .9-6.2.6Z" opacity="0.4" />
    </svg>
  );
}
