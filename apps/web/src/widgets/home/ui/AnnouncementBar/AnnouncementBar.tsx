'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { ANNOUNCEMENT_SCROLLED_AWAY } from './announcement.constants';
import styles from './AnnouncementBar.module.scss';

const COLLAPSE_AT = ANNOUNCEMENT_SCROLLED_AWAY + 4;
const EXPAND_AT = Math.max(0, ANNOUNCEMENT_SCROLLED_AWAY - 12);

export function AnnouncementBar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [compact, setCompact] = useState(false);
  const compactRef = useRef(false);

  useEffect(() => {
    if (!isHome) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const next = compactRef.current ? y > EXPAND_AT : y > COLLAPSE_AT;
      if (next === compactRef.current) return;
      compactRef.current = next;
      setCompact(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isHome]);

  if (!isHome) return null;

  return (
    <div
      className={[styles.root, compact && styles.compact].filter(Boolean).join(' ')}
      data-announcement
    >
      <div className={styles.wrapper}>
        <div className={styles.iconBox}>
          <Image src="/images/home/announcement-icon.png" alt="" fill className={styles.icon} />
        </div>
        <h5 className={styles.text}>50% OFF all skincare this weekend — Enter code SKNWKND</h5>
      </div>
    </div>
  );
}
