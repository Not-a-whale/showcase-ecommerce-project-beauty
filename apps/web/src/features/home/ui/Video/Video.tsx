import { AutoplayVideo } from '@/shared/ui/AutoplayVideo/AutoplayVideo';
import styles from './Video.module.scss';

export function Video() {
  return (
    <section className={styles.video}>
      <AutoplayVideo
        src="/video/sample-20s.mp4"
        poster="/video/sample-20s-poster.jpg"
        className={styles.media}
      />
      <div className={styles.overlay} aria-hidden />
      <div className={styles.content}>
        <h2 className={styles.heading}>Join our YouTube #tribe</h2>
        <a
          href="https://www.youtube.com/@sephora"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.cta}
        >
          Watch and subscribe
        </a>
      </div>
    </section>
  );
}
