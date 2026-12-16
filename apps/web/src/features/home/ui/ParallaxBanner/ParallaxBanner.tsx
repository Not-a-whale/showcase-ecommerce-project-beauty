import type { ReactNode } from 'react';
import { BannerCard } from './BannerCard';
import styles from './ParallaxBanner.module.scss';

interface ParallaxBannerProps {
  variant: 'tall' | 'low';
  image: string;
  label?: string;
  heading?: string;
  text?: string;
  href?: string;
  cta?: string;
  children?: ReactNode;
}

export function ParallaxBanner({ variant, image, label, heading, text, href, cta, children }: ParallaxBannerProps) {
  return (
    <section
      className={`${styles.banner} ${styles[variant]}`}
      style={{ backgroundImage: `url(${image})` }}
    >
      {heading && (
        <BannerCard label={label} heading={heading} text={text} href={href} cta={cta}>
          {children}
        </BannerCard>
      )}
    </section>
  );
}
