import Image from 'next/image';
import Link from 'next/link';
import styles from './Highlights.module.scss';

interface HighlightItem {
  id: 'essentials' | 'natural' | 'rollers' | 'bodyCare';
  image: string;
  alt: string;
  heading: string;
  href: string;
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    id: 'essentials',
    image: '/images/home/highlights-1.jpg',
    alt: 'Home beauty essentials',
    heading: 'At home beauty essentials',
    href: '/collection?category=body-care&sort=popular',
  },
  {
    id: 'natural',
    image: '/images/home/highlights-2.jpg',
    alt: 'Nude and natural',
    heading: 'Nude and natural',
    href: '/collection?category=make-up',
  },
  {
    id: 'rollers',
    image: '/images/home/highlights-3.jpg',
    alt: 'Facial rollers',
    heading: 'Facial rollers — beauty awards A-lister',
    href: '/collection?category=skin-care&sort=popular',
  },
  {
    id: 'bodyCare',
    image: '/images/home/highlights-4.jpg',
    alt: 'Body care, seasonal top picks',
    heading: 'Body care — seasonal top picks',
    href: '/collection?category=body-care&sale=1',
  },
];

const SPAN_CLASS: Record<HighlightItem['id'], string> = {
  essentials: styles.essentials,
  natural: styles.natural,
  rollers: styles.rollers,
  bodyCare: styles.bodyCare,
};

export function Highlights() {
  return (
    <section className={styles.highlights}>
      {HIGHLIGHTS.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className={`${styles.block} ${SPAN_CLASS[item.id]}`}
          aria-label={`${item.heading} — shop now`}
        >
          <Image
            src={item.image}
            alt={item.alt}
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            className={styles.image}
          />

          <span className={styles.overlay}>
            <h3 className={styles.heading}>{item.heading}</h3>
            <span className={styles.cta}>Shop now</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
