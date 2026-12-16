import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/shared/lib/format-date';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import type { BlogPost } from '../model/posts';
import styles from './BlogCard.module.scss';

export function BlogCard({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  const href = `/blog/${post.slug}`;

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.media} aria-label={post.title}>
        <Image
          src={post.image}
          alt={post.alt}
          fill
          priority={priority}
          sizes="(max-width: 767px) 100vw, 33vw"
          className={styles.image}
        />
      </Link>
      <h3 className={styles.title}>
        <Link href={href} className={styles.titleLink}>
          {post.title}
        </Link>
      </h3>
      <time className={styles.date} dateTime={post.date}>
        {formatDate(post.date)}
      </time>
      <TextLink href={href} className={styles.more}>
        Continue reading
      </TextLink>
    </article>
  );
}
