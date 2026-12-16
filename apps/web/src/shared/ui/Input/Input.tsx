import type { InputHTMLAttributes } from 'react';
import styles from './Input.module.scss';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, type = 'text', ...rest }: InputProps) {
  const cls = [styles.input, className].filter(Boolean).join(' ');
  return <input type={type} className={cls} {...rest} />;
}
