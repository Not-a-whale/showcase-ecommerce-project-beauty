import type { Metadata } from 'next';
import { unsubscribe } from '@/features/newsletter/api/token-actions.server';
import { NewsletterStatus } from '@/features/newsletter/ui/NewsletterStatus';

export const metadata: Metadata = {
  title: 'Unsubscribe — Beauty',
  robots: { index: false, follow: false },
};

const COPY = {
  ok: {
    heading: 'Unsubscribed',
    text: 'You will not receive our emails anymore. Changed your mind? Sign up again any time in the footer.',
  },
  invalid: {
    heading: 'Link expired',
    text: 'This unsubscribe link is no longer valid. Use the link from our latest email instead.',
  },
  error: {
    heading: 'Something went wrong',
    text: 'We could not process your request right now. Please try the link again in a minute.',
  },
};

interface UnsubscribePageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function UnsubscribePage({ searchParams }: UnsubscribePageProps) {
  const { token } = await searchParams;
  const result = await unsubscribe(token);

  return <NewsletterStatus crumb="Unsubscribe" result={result} copy={COPY} />;
}
