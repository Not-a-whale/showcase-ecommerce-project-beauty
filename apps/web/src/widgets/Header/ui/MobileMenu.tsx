'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { CrossIcon } from '@/shared/ui/icons/CrossIcon';
import { useScrollLock } from '@/shared/lib/use-scroll-lock';
import styles from './MobileMenu.module.scss';

export type MenuNode = { label: string; href?: string; children?: MenuNode[] };

interface MobileMenuProps {
  open: boolean;
  menu: MenuNode[];
  path: number[];
  onPathChange: (path: number[]) => void;
  onClose: () => void;
  onSearch: () => void;
  accountHref: string;
  accountLabel: string;
  footer: ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const panelMotion = {
  initial: { x: '-100%' },
  animate: { x: 0, transition: { type: 'spring' as const, stiffness: 260, damping: 32, mass: 0.9 } },
  exit: { x: '-100%', transition: { duration: 0.28, ease: EASE } },
};

const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

const listMotion = {
  enter: (direction: number) => ({ x: direction * 40, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.28, ease: EASE, staggerChildren: 0.035 } },
  exit: (direction: number) => ({ x: direction * -40, opacity: 0, transition: { duration: 0.18 } }),
};

const itemMotion = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="7" height="12" viewBox="0 0 7 12" fill="none" aria-hidden className={className}>
      <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function MobileMenu({
  open,
  menu,
  path,
  onPathChange,
  onClose,
  onSearch,
  accountHref,
  accountLabel,
  footer,
}: MobileMenuProps) {
  const [mounted, setMounted] = useState(false);
  const [direction, setDirection] = useState(1);

  useEffect(() => setMounted(true), []);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  const currentNode = path.reduce<MenuNode | null>(
    (node, idx) => (node ? node.children![idx] : menu[idx]) ?? null,
    null,
  );
  const currentList = currentNode ? currentNode.children! : menu;

  const goDeeper = (idx: number) => {
    setDirection(1);
    onPathChange([...path, idx]);
  };
  const goBack = () => {
    setDirection(-1);
    onPathChange(path.slice(0, -1));
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          key="mobile-menu"
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onClick={onClose}
          {...backdropMotion}
        >
          <m.div className={styles.panel} onClick={(e) => e.stopPropagation()} {...panelMotion}>
            <div className={styles.panelTop}>
              <button
                type="button"
                className={styles.panelTopLink}
                onClick={() => {
                  onClose();
                  onSearch();
                }}
              >
                Search
              </button>
              <Link href={accountHref} className={styles.panelTopLink} onClick={onClose}>
                {accountLabel}
              </Link>
            </div>

            <div className={styles.listViewport}>
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <m.ul
                  key={path.join('/') || 'root'}
                  className={styles.panelList}
                  custom={direction}
                  variants={listMotion}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {currentNode && (
                    <>
                      <m.li variants={itemMotion}>
                        <button type="button" className={styles.panelLink} onClick={goBack}>
                          <Chevron className={styles.chevBack} />
                          Back
                        </button>
                      </m.li>
                      <m.li variants={itemMotion}>
                        <Link
                          href={currentNode.href ?? '/'}
                          className={`${styles.panelLink} ${styles.panelLinkCurrent}`}
                          onClick={onClose}
                        >
                          {currentNode.label}
                        </Link>
                      </m.li>
                    </>
                  )}
                  {currentList.map((node, idx) => (
                    <m.li key={node.label} variants={itemMotion}>
                      {node.children ? (
                        <button type="button" className={styles.panelLink} onClick={() => goDeeper(idx)}>
                          {node.label}
                          <Chevron />
                        </button>
                      ) : (
                        <Link href={node.href ?? '/'} className={styles.panelLink} onClick={onClose}>
                          {node.label}
                        </Link>
                      )}
                    </m.li>
                  ))}
                </m.ul>
              </AnimatePresence>
            </div>

            <div className={styles.panelBottom}>{footer}</div>
          </m.div>

          <m.button
            type="button"
            className={styles.cross}
            aria-label="Close menu"
            onClick={onClose}
            initial={{ opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0, transition: { delay: 0.15, duration: 0.3, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <CrossIcon />
          </m.button>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
