import type { Metadata } from 'next';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { POSTS } from '@/features/blog/model/posts';
import { BlogListItem } from '@/features/blog/ui/BlogListItem';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Blog — Beauty',
  description: 'Latest news, trends and tips from the Beauty Club.',
};

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Blog' },
];

export default function BlogPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <h1 className={styles.heading}>Latest news</h1>
      <section className={styles.list} aria-label="Blog posts">
        {POSTS.map((post, index) => (
          <BlogListItem key={post.slug} post={post} priority={index < 2} />
        ))}
      </section>
    </>
  );
}
