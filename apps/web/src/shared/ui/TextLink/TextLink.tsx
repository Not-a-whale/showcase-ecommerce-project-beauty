import Link from 'next/link';
import type { ComponentProps } from 'react';
import styles from './TextLink.module.scss';

type TextLinkProps = ComponentProps<typeof Link>;

export function TextLink({ className, children, ...rest }: TextLinkProps) {
  const cls = [styles.link, className].filter(Boolean).join(' ');

  return (
    <Link className={cls} {...rest}>
      {children}
    </Link>
  );
}
