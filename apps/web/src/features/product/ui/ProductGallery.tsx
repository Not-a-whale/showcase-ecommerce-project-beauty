'use client';

import { useCallback, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { AnimatePresence, m } from 'framer-motion';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import styles from './ProductGallery.module.scss';

export const PRODUCT_MEDIA_ID = 'product-gallery-media';

const LENS_SIZE = 180;
const LENS_ZOOM = 2.2;

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

interface LensState {
  x: number;
  y: number;
  bgX: number;
  bgY: number;
}

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const [lens, setLens] = useState<LensState | null>(null);
  const [open, setOpen] = useState(false);
  const mediaRef = useRef<HTMLDivElement>(null);
  const current = images[active];

  const handleMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const node = mediaRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const bgX = (x / rect.width) * 100;
    const bgY = (y / rect.height) * 100;
    setLens({ x, y, bgX, bgY });
  }, []);

  if (images.length === 0) {
    return (
      <>
        <div className={styles.media} id={PRODUCT_MEDIA_ID}>
          <div className={styles.placeholder} aria-hidden />
        </div>
        <div className={styles.thumbs} />
      </>
    );
  }

  return (
    <>
      <div
        ref={mediaRef}
        id={PRODUCT_MEDIA_ID}
        className={styles.media}
        role="button"
        tabIndex={0}
        aria-label="Open image zoom"
        onMouseMove={handleMove}
        onMouseLeave={() => setLens(null)}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={current}
            className={styles.mainFrame}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={current}
              alt={alt}
              fill
              priority={active === 0}
              sizes="(max-width: 768px) 100vw, (max-width: 1199px) 50vw, 33vw"
              className={styles.mainImage}
            />
          </m.div>
        </AnimatePresence>

        {lens && (
          <span
            aria-hidden
            className={styles.lens}
            style={{
              left: lens.x - LENS_SIZE / 2,
              top: lens.y - LENS_SIZE / 2,
              backgroundImage: `url(${current})`,
              backgroundSize: `${LENS_ZOOM * 100}%`,
              backgroundPosition: `${lens.bgX}% ${lens.bgY}%`,
            }}
          />
        )}
      </div>

      <div className={styles.thumbs} role="tablist" aria-label="Product images">
        {images.map((src, index) => (
          <button
            key={src}
            type="button"
            role="tab"
            aria-selected={index === active}
            className={styles.thumb}
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
          >
            <Image src={src} alt="" width={165} height={165} className={styles.thumbImage} />
          </button>
        ))}
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={active}
        on={{ view: ({ index }: { index: number }) => setActive(index) }}
        slides={images.map((src) => ({ src, alt }))}
        plugins={[Zoom]}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
        carousel={{ finite: images.length <= 1 }}
        render={images.length <= 1 ? { buttonPrev: () => null, buttonNext: () => null } : undefined}
        styles={{ container: { backgroundColor: 'rgba(0, 0, 0, 0.92)' } }}
      />
    </>
  );
}
