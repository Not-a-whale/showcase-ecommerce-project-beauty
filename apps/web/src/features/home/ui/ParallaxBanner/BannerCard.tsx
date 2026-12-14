'use client';

import { m } from 'framer-motion';
import { revealVariants } from '@/shared/lib/motion';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import styles from './ParallaxBanner.module.scss';

interface BannerCardProps {
  label?: string;
  heading: string;
  text?: string;
  href?: string;
  cta?: string;
}

const { container: card, item: line } = revealVariants({ axis: 'y', distance: 28 });

export function BannerCard({ label, heading, text, href, cta }: BannerCardProps) {
  return (
    <m.div
      className={styles.textBlock}
      variants={card}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
    >
      {label && (
        <m.h4 className={styles.label} variants={line}>
          {label}
        </m.h4>
      )}
      <m.h2 className={styles.heading} variants={line}>
        {heading}
      </m.h2>
      {text && (
        <m.p className={styles.text} variants={line}>
          {text}
        </m.p>
      )}
      {href && cta && (
        <m.div variants={line}>
          <TextLink href={href} className={styles.link}>
            {cta}
          </TextLink>
        </m.div>
      )}
    </m.div>
  );
}
