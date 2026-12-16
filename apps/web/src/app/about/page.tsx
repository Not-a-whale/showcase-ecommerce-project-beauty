import type { Metadata } from 'next';
import Image from 'next/image';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { Benefits } from '@/features/home/ui/Benefits/Benefits';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'About us — Beauty',
  description: 'Who we are, what we stand for and why we started the Beauty Club.',
  openGraph: {
    images: ['/images/about/hero.jpg'],
  },
};

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About us' },
];

export default function AboutPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />

      <section className={styles.hero}>
        <div className={styles.frame}>
          <Image
            src="/images/about/hero.jpg"
            alt="Close-up of a soft pink cream texture"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1100px"
            className={styles.image}
          />
        </div>
      </section>

      <article className={styles.prose}>
        <p className={styles.label}>Our story</p>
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
          Questions, feedback or just want to talk routines? We read every message, and we answer
          all of them.
        </p>
      </article>

      <Benefits />
    </>
  );
}
