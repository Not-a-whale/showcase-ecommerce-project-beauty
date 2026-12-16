import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/shared/lib/format-date';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import type { BlogPost } from '../model/posts';
import styles from './BlogListItem.module.scss';

export function BlogListItem({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  const href = `/blog/${post.slug}`;

  return (
    <article className={styles.item}>
      <Link href={href} className={styles.media} aria-label={post.title}>
        <Image
          src={post.image}
          alt={post.alt}
          fill
          priority={priority}
          sizes="(max-width: 992px) 200px, 25vw"
          className={styles.image}
        />
      </Link>
      <div className={styles.text}>
        <h2 className={styles.title}>
          <Link href={href} className={styles.titleLink}>
            {post.title}
          </Link>
        </h2>
        <time className={styles.date} dateTime={post.date}>
          {formatDate(post.date)}
        </time>
        <p className={styles.excerpt}>{post.excerpt}</p>
        <TextLink href={href} className={styles.more}>
          Read more
        </TextLink>
      </div>
    </article>
  );
}
