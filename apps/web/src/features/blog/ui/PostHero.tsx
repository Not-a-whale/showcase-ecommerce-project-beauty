'use client';

import Image from 'next/image';
import { m, type Variants } from 'framer-motion';
import { revealVariants } from '@/shared/lib/motion';
import styles from './PostHero.module.scss';

interface PostHeroProps {
  title: string;
  meta: string;
  image: string;
  alt: string;
}

const { container, item } = revealVariants({ axis: 'y', distance: 24 });

const kenBurns: Variants = {
  hidden: { scale: 1.08 },
  visible: { scale: 1, transition: { duration: 7, ease: 'linear' } },
};

export function PostHero({ title, meta, image, alt }: PostHeroProps) {
  return (
    <m.header className={styles.hero} variants={container} initial="hidden" animate="visible">
      <m.p className={styles.meta} variants={item}>
        {meta}
      </m.p>
      <m.h1 className={styles.title} variants={item}>
        {title}
      </m.h1>
      <m.div className={styles.frame} variants={item}>
        <m.div className={styles.zoom} variants={kenBurns}>
          <Image
            src={image}
            alt={alt}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 900px"
            className={styles.image}
          />
        </m.div>
      </m.div>
    </m.header>
  );
}
