import type { Metadata } from 'next';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { GiftCard } from '@/features/gift-card/ui/GiftCard';

export const metadata: Metadata = {
  title: 'Gift Cards — Beauty',
  description: 'Give the gift of beauty — choose an amount, redeemable at checkout.',
};

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Gift cards' },
];

export default function GiftCardsPage() {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <GiftCard />
    </>
  );
}
