import type { Metadata } from 'next';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'About us — Beauty',
  description: 'Who we are, what we stand for and why we started the Beauty Club.',
};

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About us' },
];

export default function AboutPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <article className={styles.prose}>
        <h4 className={styles.label}>Our story</h4>
        <h1 className={styles.heading}>About the Beauty Club</h1>
        <p className={styles.text}>
          Beauty Club started as a small studio with one idea: good skincare should not need a
          dictionary. We pick a tight edit of products we actually use, test every formula on real
          skin and write about it in plain language.
        </p>
        <p className={styles.text}>
          Everything in the shop is cruelty-free and shipped in recyclable packaging. Our team is a
          mix of dermatology nerds, make-up artists and people who simply love a good moisturiser —
          if we would not keep it on our own shelf, it is not in the collection.
        </p>
        <p className={styles.text}>
          Questions, feedback or just want to talk routines? We read every message.
        </p>
        <TextLink href="/collection" className={styles.cta}>
          Shop the collection
        </TextLink>
      </article>
    </>
  );
}
