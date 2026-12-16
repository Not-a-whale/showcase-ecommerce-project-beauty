import type { TextareaHTMLAttributes } from 'react';
import styles from './Textarea.module.scss';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, rows = 6, ...rest }: TextareaProps) {
  const cls = [styles.textarea, className].filter(Boolean).join(' ');
  return <textarea rows={rows} className={cls} {...rest} />;
}
