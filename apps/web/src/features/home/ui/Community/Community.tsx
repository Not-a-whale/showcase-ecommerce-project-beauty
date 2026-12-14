import Image from 'next/image';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import styles from './Community.module.scss';

const INSTAGRAM_URL = 'https://www.instagram.com/beautystore';

export function Community() {
  return (
    <section className={styles.community}>
      <div className={styles.media}>
        <Image
          src="/images/home/community.jpg"
          alt="Beauty Club community on Instagram"
          width={768}
          height={768}
          sizes="(max-width: 767px) 100vw, (max-width: 1024px) 60vw, 50vw"
          className={styles.image}
        />
      </div>
      <div className={styles.block}>
        <h4 className={styles.label}>Beauty club</h4>
        <h2 className={styles.heading}>Follow our #beautycommunity</h2>
        <p className={styles.text}>
          Follow us on Instagram for daily news, motivation and inspiration in the big world of
          beauty and wellness.
        </p>
        <TextLink href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          Follow @beautystore
        </TextLink>
      </div>
    </section>
  );
}
