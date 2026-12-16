'use client';

import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { m, useReducedMotion, type PanInfo } from 'framer-motion';
import styles from './HeroSlider.module.scss';

interface Slide {
  id: number;
  image: string;
  alt: string;
  label: string;
  heading: string;
  copy: string;
  href: string;
}

const SLIDES: Slide[] = [
  {
    id: 0,
    image: '/images/home/hero-1.jpg',
    alt: 'Confident woman',
    label: 'Exclusive',
    heading: 'The new & natural',
    copy: 'The award-winning, all-natural skincare range for a new, healthier you.',
    href: '/collection?category=skin-care&sort=newest',
  },
  {
    id: 1,
    image: '/images/home/hero-2.jpg',
    alt: 'Dreamy woman',
    label: 'Feature',
    heading: 'Fragrance super sellers',
    copy: 'The most loved scents of the season — for her, for him, for everyone.',
    href: '/collection?category=fragrance&sort=popular',
  },
  {
    id: 2,
    image: '/images/home/hero-3.jpg',
    alt: 'Cool woman',
    label: 'Trend watch',
    heading: 'Summer brights',
    copy: "Bold colour is trending — we've put together our make-up top picks for the season.",
    href: '/collection?category=make-up&sale=1',
  },
];

const AUTOPLAY_MS = 6000;
const FIRST_ADVANCE_MS = 9000;
const SWIPE_VELOCITY = 300;
const EASE = [0.22, 1, 0.36, 1] as const;

const SLIDE_TRANSITION = { type: 'spring' as const, stiffness: 120, damping: 26, mass: 1 };

const textContainer = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 as const } },
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.35 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 18, transition: { duration: 0.25, ease: EASE } },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const imageMotion = {
  active: { scale: 1, transition: { duration: 7, ease: 'linear' as const } },
  idle: { scale: 1.06, transition: { duration: 0.8, ease: EASE } },
};

export function HeroSlider() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const [armed, setArmed] = useState(false);

  const paused = dragging || keyboardFocus || tabHidden || Boolean(prefersReducedMotion);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    let id = 0;
    const arm = () => {
      id = window.setTimeout(() => {
        setArmed(true);
        if (!pausedRef.current) setIndex((current) => (current + 1) % SLIDES.length);
      }, FIRST_ADVANCE_MS);
    };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
    return () => {
      window.removeEventListener('load', arm);
      clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused || !armed) return;
    const id = setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, armed, index]);

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!width) return;
      const draggedSlides = info.offset.x / width;
      let next = Math.round(index - draggedSlides);
      if (next === index && Math.abs(info.velocity.x) > SWIPE_VELOCITY) {
        next = index - Math.sign(info.velocity.x);
      }
      setIndex(Math.max(0, Math.min(SLIDES.length - 1, next)));
    },
    [index, width],
  );

  const handleFocus = (e: FocusEvent<HTMLElement>) => {
    if (e.target.matches(':focus-visible')) setKeyboardFocus(true);
  };

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardFocus(false);
  };

  return (
    <section
      className={styles.hero}
      ref={containerRef}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <m.div
        className={styles.track}
        drag={width ? 'x' : false}
        dragConstraints={{ left: -(SLIDES.length - 1) * width, right: 0 }}
        dragElastic={0.15}
        onDragStart={() => setDragging(true)}
        onDragEnd={(e, info) => {
          setDragging(false);
          handleDragEnd(e, info);
        }}
        animate={{ x: -index * width }}
        transition={SLIDE_TRANSITION}
      >
        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            className={styles.slide}
            style={{ inlineSize: width || '100%' }}
          >
            <m.div
              className={styles.imageFrame}
              variants={imageMotion}
              initial="idle"
              animate={slide.id === index ? 'active' : 'idle'}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={slide.id === 0}
                sizes="100vw"
                className={styles.image}
              />
            </m.div>

            <m.div
              className={styles.textBlock}
              variants={textContainer}
              initial="hidden"
              animate={slide.id === index ? 'visible' : 'hidden'}
            >
              <m.p className={styles.label} variants={fadeUp}>
                {slide.label}
              </m.p>
              <m.h2 className={styles.heading} variants={fadeUp}>
                {slide.heading}
              </m.h2>
              <m.p className={styles.copy} variants={fadeUp}>
                {slide.copy}
              </m.p>
              <m.div className={styles.linkWrap} variants={fadeUp}>
                <Link href={slide.href} className={styles.link}>
                  Shop now
                </Link>
              </m.div>
            </m.div>
          </div>
        ))}
      </m.div>

      <div className={styles.dots}>
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === index}
            aria-label={`Go to slide ${i + 1}`}
            className={styles.dot}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}
