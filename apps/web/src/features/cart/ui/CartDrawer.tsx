'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { useCartHydrated } from '@/entities/cart/model/cart.store';
import { formatPrice } from '@/shared/lib/format-price';
import { useScrollLock } from '@/shared/lib/use-scroll-lock';
import buttonStyles from '@/shared/ui/Button/Button.module.scss';
import { CrossIcon } from '@/shared/ui/icons/CrossIcon';
import { useCartDrawerStore } from '../model/cart-drawer.store';
import { useCartLines } from '../model/use-cart-lines';
import { CartLine, CartLineSkeleton } from './CartLine';
import styles from './CartDrawer.module.scss';

const EASE = [0.22, 1, 0.36, 1] as const;
const TITLE_ID = 'cart-drawer-title';
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const checkoutClass = `${buttonStyles.button} ${buttonStyles.solid} ${buttonStyles.fullWidth}`;

function trapTab(event: React.KeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return;
  const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !event.currentTarget.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

const panelMotion = {
  initial: { x: '100%' },
  animate: { x: 0, transition: { type: 'spring' as const, stiffness: 260, damping: 32, mass: 0.9 } },
  exit: { x: '100%', transition: { duration: 0.28, ease: EASE } },
};

const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

const lineMotion = {
  layout: true,
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, x: 40, transition: { duration: 0.22, ease: EASE } },
  transition: { duration: 0.3, ease: EASE },
};

function EmptyState({ onClose }: { onClose: () => void }) {
  return (
    <div className={styles.empty}>
      <Image src="/shopping_cart_icon.svg" alt="" width={44} height={40} className={styles.emptyIcon} />
      <p className={styles.emptyTitle}>Your cart is empty</p>
      <Link href="/collection?sort=newest" className={styles.textLink} onClick={onClose}>
        Shop new arrivals
      </Link>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.empty} role="alert">
      <p className={styles.emptyTitle}>Couldn&apos;t load your cart</p>
      <button type="button" className={styles.textLink} onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}

function CartPanel({ onClose, closeRef }: { onClose: () => void; closeRef: React.RefObject<HTMLButtonElement | null> }) {
  const hydrated = useCartHydrated();
  const { lines, subtotal, isEmpty, query } = useCartLines();
  const showSkeletons = !hydrated || (query.isPending && !isEmpty);
  const hasReady = lines.some((line) => line.kind === 'ready');
  const settled = !lines.some((line) => line.kind === 'loading');

  return (
    <m.aside
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={trapTab}
      {...panelMotion}
    >
      <header className={styles.head}>
        <h2 id={TITLE_ID} className={styles.title}>
          Your cart
        </h2>
        <button type="button" ref={closeRef} className={styles.close} onClick={onClose} aria-label="Close cart">
          <CrossIcon />
        </button>
      </header>

      <div className={styles.viewport}>
        {showSkeletons ? (
          <ul className={styles.list} aria-busy="true">
            {Array.from({ length: Math.max(lines.length, 2) }, (_, i) => (
              <li key={i} className={styles.item}>
                <CartLineSkeleton />
              </li>
            ))}
          </ul>
        ) : isEmpty ? (
          <EmptyState onClose={onClose} />
        ) : query.isError && !query.data ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : (
          <ul className={styles.list}>
            <AnimatePresence mode="popLayout" initial={false}>
              {lines.map((line) => (
                <m.li key={line.id} className={styles.item} {...lineMotion}>
                  <CartLine line={line} />
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {!isEmpty && (
        <footer className={styles.foot}>
          <div className={styles.subtotal}>
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className={styles.note}>Shipping, promo codes and gift cards — at checkout</p>
          {hasReady || !settled ? (
            <Link
              href="/checkout"
              className={checkoutClass}
              onClick={onClose}
              aria-disabled={!hasReady || undefined}
              tabIndex={hasReady ? undefined : -1}
            >
              Checkout
            </Link>
          ) : (
            <p className={styles.blocked}>Remove unavailable items to continue</p>
          )}
          <button type="button" className={`${styles.textLink} ${styles.continue}`} onClick={onClose}>
            Continue shopping
          </button>
        </footer>
      )}
    </m.aside>
  );
}

export function CartDrawer() {
  const open = useCartDrawerStore((state) => state.open);
  const closeDrawer = useCartDrawerStore((state) => state.closeDrawer);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useScrollLock(open);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeDrawer]);

  useEffect(() => {
    if (open) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      const id = requestAnimationFrame(() => closeRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
    returnFocusRef.current?.focus();
    returnFocusRef.current = null;
    return undefined;
  }, [open]);

  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      closeDrawer();
    }
  }, [pathname, closeDrawer]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div className={styles.overlay} onClick={closeDrawer} {...backdropMotion}>
          <CartPanel onClose={closeDrawer} closeRef={closeRef} />
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
