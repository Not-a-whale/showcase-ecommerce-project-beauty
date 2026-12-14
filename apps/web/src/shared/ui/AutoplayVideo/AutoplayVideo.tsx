'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface AutoplayVideoProps {
  src: string;
  poster?: string;
  className?: string;
}

const VISIBLE_THRESHOLD = 0.25;

export function AutoplayVideo({ src, poster, className }: AutoplayVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion) return;

    // React doesn't serialize `muted` into SSR markup; set it explicitly so
    // autoplay policies treat the element as muted before the first play().
    video.muted = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { threshold: VISIBLE_THRESHOLD },
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [prefersReducedMotion]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}
