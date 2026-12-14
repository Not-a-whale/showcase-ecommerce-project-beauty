'use client';

import type { CSSProperties, PointerEvent } from 'react';
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { GiftAmount, GiftCardDesign } from './gift-card.constants';
import styles from './GiftCard.module.scss';

interface GiftCardVisualProps {
  design: GiftCardDesign;
  amount: GiftAmount;
}

const TILT = 7;

export function GiftCardVisual({ design, amount }: GiftCardVisualProps) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 22 });
  const sy = useSpring(py, { stiffness: 180, damping: 22 });
  const rotateX = useTransform(sy, [0, 1], [TILT, -TILT]);
  const rotateY = useTransform(sx, [0, 1], [-TILT, TILT]);
  const sheenX = useTransform(sx, [0, 1], ['-20%', '120%']);
  const sheenY = useTransform(sy, [0, 1], ['-20%', '120%']);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const cardStyle = { '--card-bg': design.background, '--card-fg': design.foreground } as CSSProperties;

  return (
    <div className={styles.scene} onPointerMove={onMove} onPointerLeave={onLeave}>
      <m.div className={styles.banner} style={{ ...cardStyle, rotateX, rotateY }}>
        <AnimatePresence initial={false}>
          <m.div
            key={design.id}
            className={styles.face}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </AnimatePresence>
        <m.span className={styles.sheen} style={{ left: sheenX, top: sheenY }} />

        <span className={styles.badge}>
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={amount}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              € {amount}
            </m.span>
          </AnimatePresence>
        </span>

        <div className={styles.bannerText}>
          <h2 className={styles.brand}>Beauty club</h2>
          <h3 className={styles.kind}>Gift card</h3>
        </div>
      </m.div>
    </div>
  );
}
