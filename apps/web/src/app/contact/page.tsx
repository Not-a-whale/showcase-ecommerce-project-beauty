import type { Metadata } from 'next';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { ContactForm } from '@/features/contact/ui/ContactForm';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Contact us — Beauty',
  description: 'Questions about an order, a product or your routine? Write to us, we reply within 24 hours.',
};

const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', href: '/' }, { label: 'Contact' }];

export default function ContactPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <section className={styles.contact}>
        <header className={styles.intro}>
          <p className={styles.label}>Get in touch</p>
          <h1 className={styles.heading}>Contact us</h1>
          <p className={styles.text}>
            Order status, product advice or feedback about the store. Leave a message and we will get
            back to you within 24 hours, Monday to Friday.
          </p>
        </header>
        <ContactForm />
      </section>
    </>
  );
}
