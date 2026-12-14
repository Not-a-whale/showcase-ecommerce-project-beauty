'use client';

import Image from 'next/image';
import { m, type Variants } from 'framer-motion';
import { revealVariants } from '@/shared/lib/motion';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import styles from './Favorites.module.scss';

interface FavoritesContentProps {
  label: string;
  heading: string;
  text: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
}

const { container: textContainer, item: textItem } = revealVariants({ axis: 'x', distance: -24 });

const curtain: Variants = {
  hidden: { scaleX: 1 },
  visible: { scaleX: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

export function FavoritesContent({ label, heading, text, href, cta, image, alt }: FavoritesContentProps) {
  return (
    <m.section
      className={styles.block}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.35 }}
    >
      <m.div className={styles.column} variants={textContainer}>
        <m.h4 className={styles.label} variants={textItem}>
          {label}
        </m.h4>
        <m.h2 className={styles.heading} variants={textItem}>
          {heading}
        </m.h2>
        <m.p className={styles.text} variants={textItem}>
          {text}
        </m.p>
        <m.div variants={textItem}>
          <TextLink href={href} className={styles.cta}>
            {cta}
          </TextLink>
        </m.div>
      </m.div>

      <div className={styles.image}>
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(max-width: 767px) 100vw, 67vw"
          className={styles.picture}
        />
        <m.span className={styles.curtain} variants={curtain} aria-hidden />
      </div>
    </m.section>
  );
}
