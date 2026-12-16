import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import type { TokenActionResult } from '../api/token-actions.server';
import styles from './NewsletterStatus.module.scss';

interface Copy {
  heading: string;
  text: string;
}

interface NewsletterStatusProps {
  crumb: string;
  result: TokenActionResult;
  copy: Record<TokenActionResult, Copy>;
}

export function NewsletterStatus({ crumb, result, copy }: NewsletterStatusProps) {
  const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', href: '/' }, { label: crumb }];
  const { heading, text } = copy[result];

  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <section className={styles.status} aria-live="polite">
        <p className={styles.label}>Newsletter</p>
        <h1 className={styles.heading}>{heading}</h1>
        <p className={styles.text}>{text}</p>
        <TextLink href="/collection">Continue shopping</TextLink>
      </section>
    </>
  );
}
