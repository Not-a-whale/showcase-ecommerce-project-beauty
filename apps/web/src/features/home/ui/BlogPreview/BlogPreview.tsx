import Link from 'next/link';
import { POSTS } from '@/features/blog/model/posts';
import { BlogCard } from '@/features/blog/ui/BlogCard';
import buttonStyles from '@/shared/ui/Button/Button.module.scss';
import styles from './BlogPreview.module.scss';

const PREVIEW_COUNT = 3;

export function BlogPreview() {
  const posts = POSTS.slice(0, PREVIEW_COUNT);

  return (
    <section className={styles.blog}>
      <h2 className={styles.header}>Beauty Club Blog</h2>
      <div className={styles.grid}>
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
      <div className={styles.more}>
        <Link href="/blog" className={`${buttonStyles.button} ${buttonStyles.solid}`}>
          View more
        </Link>
      </div>
    </section>
  );
}
