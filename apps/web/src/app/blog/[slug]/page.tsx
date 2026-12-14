import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { TextLink } from '@/shared/ui/TextLink/TextLink';
import { formatDate } from '@/shared/lib/format-date';
import { getMoreStories, getPost, POSTS, readingMinutes } from '@/features/blog/model/posts';
import { BlogCard } from '@/features/blog/ui/BlogCard';
import { PostHero } from '@/features/blog/ui/PostHero';
import styles from './page.module.scss';

type PostPageParams = Promise<{ slug: string }>;

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: PostPageParams }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  return {
    title: `${post.title} — Beauty`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  };
}

export default async function PostPage({ params }: { params: PostPageParams }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog' },
    { label: post.title },
  ];
  const meta = `${formatDate(post.date)} · ${readingMinutes(post.body)} min read`;
  const more = getMoreStories(post.slug, 2);

  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <article className={styles.post}>
        <PostHero title={post.title} meta={meta} image={post.image} alt={post.alt} />
        <div className={styles.body}>
          {post.body.map((paragraph, index) => (
            <p key={index} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          <TextLink href="/blog" className={styles.back}>
            ← Back to blog
          </TextLink>
        </div>
      </article>

      <section className={styles.more} aria-label="More stories">
        <h2 className={styles.moreHeading}>More stories</h2>
        <div className={styles.moreGrid}>
          {more.map((item) => (
            <BlogCard key={item.slug} post={item} />
          ))}
        </div>
      </section>
    </>
  );
}
