import Link from 'next/link';
import styles from './not-found.module.scss';

export default function ProductNotFound() {
  return (
    <div className={styles.state}>
      <p>Product not found.</p>
      <Link href="/collection" className={styles.link}>
        Back to collection
      </Link>
    </div>
  );
}
