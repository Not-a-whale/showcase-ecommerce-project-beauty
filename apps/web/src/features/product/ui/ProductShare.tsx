import Image from 'next/image';
import styles from './ProductShare.module.scss';

const NETWORKS = [
  { label: 'Tweet', icon: '/twitter.svg', href: 'https://twitter.com/intent/tweet' },
  { label: 'Like', icon: '/facebook.svg', href: 'https://www.facebook.com/sharer/sharer.php' },
  { label: 'Pin it', icon: '/icons/pinterest.svg', href: 'https://pinterest.com/pin/create/button/' },
];

export function ProductShare({ url, title }: { url: string; title: string }) {
  const params = `?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;

  return (
    <section className={styles.share}>
      <h2 className={styles.heading}>Share this</h2>
      <div className={styles.networks}>
        {NETWORKS.map((n) => (
          <a
            key={n.label}
            href={`${n.href}${params}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.network}
          >
            <Image src={n.icon} alt="" width={16} height={13} />
            <span className={styles.label}>{n.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
