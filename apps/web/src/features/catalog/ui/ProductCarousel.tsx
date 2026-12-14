'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { m, useReducedMotion, type PanInfo } from 'framer-motion';
import type { Product } from '@/entities/product/model/types';
import { CartProductCard } from '@/features/cart/ui/CartProductCard';
import styles from './ProductCarousel.module.scss';

interface ProductCarouselProps {
  products: Product[];
  title: string;
  href: string;
  autoplay?: boolean;
}

const SWIPE_VELOCITY = 300;
const AUTOPLAY_FIRST_MS = 9000;
const AUTOPLAY_MS = 6000;
const CAROUSEL_SIZES =
  '(max-width: 479px) 100vw, (max-width: 767px) 50vw, (max-width: 1024px) 33vw, (max-width: 1599px) 25vw, 20vw';

const VISIBLE_BREAKPOINTS: Array<[query: string, count: number]> = [
  ['(max-width: 479px)', 1],
  ['(max-width: 767px)', 2],
  ['(max-width: 1024px)', 3],
  ['(max-width: 1599px)', 4],
];
const VISIBLE_DEFAULT = 5;

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  const d = direction === 'left' ? 'M5 9L1 5L5 1' : 'M1 9L5 5L1 1';
  return (
    <svg width="6" height="10" viewBox="0 0 6 10" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" />
    </svg>
  );
}

function useVisibleCount() {
  const [visible, setVisible] = useState(4);

  useEffect(() => {
    const queries = VISIBLE_BREAKPOINTS.map(([query, count]) => [window.matchMedia(query), count] as const);
    const update = () => {
      const match = queries.find(([mq]) => mq.matches);
      setVisible(match ? match[1] : VISIBLE_DEFAULT);
    };
    update();
    for (const [mq] of queries) mq.addEventListener('change', update);
    return () => {
      for (const [mq] of queries) mq.removeEventListener('change', update);
    };
  }, []);

  return visible;
}

export function ProductCarousel({ products, title, href, autoplay = true }: ProductCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [userTookOver, setUserTookOver] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const visibleCount = useVisibleCount();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const cardWidth = containerWidth / visibleCount;
  const pageSize = visibleCount;
  const maxIndex = Math.max(0, products.length - visibleCount);
  // Exact (possibly fractional) scroll end, e.g. 6.8 for 8 products at 1.2 visible.
  // maxIndex rounds this up to a whole step for navigation/counter purposes, but
  // using it for the actual track position overshoots past the last card and
  // exposes empty space — clamp the rendered position to the real content end.
  const maxScroll = Math.max(0, products.length - visibleCount);
  const visualIndex = Math.min(index, maxScroll);

  const goTo = useCallback(
    (target: number, byUser = true) => {
      if (byUser) setUserTookOver(true);
      setIndex(Math.max(0, Math.min(maxIndex, target)));
    },
    [maxIndex],
  );

  const autoplayActive =
    autoplay &&
    maxIndex > 0 &&
    !hovered &&
    !dragging &&
    !tabHidden &&
    !userTookOver &&
    !prefersReducedMotion;

  useEffect(() => {
    setIndex((current) => Math.min(current, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (!autoplayActive) return;
    const delay = index === 0 ? AUTOPLAY_FIRST_MS : AUTOPLAY_MS;
    const id = setTimeout(() => {
      setIndex((current) => (current >= maxIndex ? 0 : Math.min(maxIndex, current + pageSize)));
    }, delay);
    return () => clearTimeout(id);
  }, [autoplayActive, index, maxIndex, pageSize]);

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      setDragging(false);
      if (!cardWidth) return;
      const draggedCards = info.offset.x / cardWidth;
      let next = Math.round(visualIndex - draggedCards);
      if (next === index && Math.abs(info.velocity.x) > SWIPE_VELOCITY) {
        next = index - Math.sign(info.velocity.x);
      }
      goTo(next);
    },
    [index, visualIndex, cardWidth, goTo],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(index - pageSize);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(index + pageSize);
    }
  };

  if (products.length === 0) return null;

  return (
    <section
      className={styles.carousel}
      aria-roledescription="carousel"
      aria-label={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <h2 className={styles.header}>{title}</h2>

      <div className={styles.frame}>
        <div
          className={styles.viewport}
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <m.div
            className={styles.track}
            drag={cardWidth ? 'x' : false}
            dragConstraints={{ left: -maxScroll * cardWidth, right: 0 }}
            dragElastic={0.1}
            onDragStart={() => setDragging(true)}
            onDragEnd={handleDragEnd}
            animate={{ x: -visualIndex * cardWidth }}
            transition={{ type: 'spring', stiffness: 110, damping: 24, mass: 1 }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className={styles.item}
                style={{ inlineSize: cardWidth || `${100 / visibleCount}%` }}
              >
                <CartProductCard product={product} sizes={CAROUSEL_SIZES} />
              </div>
            ))}
          </m.div>
        </div>
      </div>

      <div className={styles.row}>
        <span className={styles.rowSpacer} aria-hidden />
        <Link href={href} className={styles.link}>
          View collection
        </Link>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Previous products"
            onClick={() => goTo(index - pageSize)}
            disabled={index <= 0}
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Next products"
            onClick={() => goTo(index + pageSize)}
            disabled={index >= maxIndex}
          >
            <ArrowIcon direction="right" />
          </button>
        </div>
      </div>
    </section>
  );
}
