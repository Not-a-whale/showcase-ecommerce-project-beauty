import type { Metadata } from 'next';
import { confirmSubscription } from '@/features/newsletter/api/token-actions.server';
import { NewsletterStatus } from '@/features/newsletter/ui/NewsletterStatus';

export const metadata: Metadata = {
  title: 'Confirm subscription — Beauty',
  robots: { index: false, follow: false },
};

const COPY = {
  ok: {
    heading: 'Subscribed',
    text: 'Thanks for confirming. VIP offers and new product news are on their way to your inbox.',
  },
  invalid: {
    heading: 'Link expired',
    text: 'This confirmation link is no longer valid. Enter your email in the footer to get a fresh one.',
  },
  error: {
    heading: 'Something went wrong',
    text: 'We could not confirm your subscription right now. Please try the link again in a minute.',
  },
};

interface ConfirmPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ConfirmPage({ searchParams }: ConfirmPageProps) {
  const { token } = await searchParams;
  const result = await confirmSubscription(token);

  return <NewsletterStatus crumb="Confirm subscription" result={result} copy={COPY} />;
}
