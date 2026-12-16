import type { Metadata } from 'next';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Checkout — Beauty',
  robots: { index: false, follow: false },
};

const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', href: '/' }, { label: 'Checkout' }];

export default function CheckoutPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <section className={styles.checkout}>
        <p className={styles.label}>Checkout</p>
        <h1 className={styles.heading}>Coming soon</h1>
        <p className={styles.text}>
          Secure checkout is on its way. Your cart is saved in this browser, so nothing is lost in the meantime.
        </p>
        <TextLink href="/collection">Continue shopping</TextLink>
      </section>
    </>
  );
}
