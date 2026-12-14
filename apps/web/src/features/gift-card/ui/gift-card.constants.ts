export type GiftAmount = '25' | '50' | '100';

export interface GiftCardDesign {
  id: 'blush' | 'noir' | 'ivory';
  name: string;
  background: string;
  foreground: string;
}

export const GIFT_AMOUNTS: GiftAmount[] = ['25', '50', '100'];

export const GIFT_CARD_DESIGNS: GiftCardDesign[] = [
  { id: 'blush', name: 'Blush', background: '#f7bcc7', foreground: '#272727' },
  { id: 'noir', name: 'Noir', background: '#272727', foreground: '#f7bcc7' },
  { id: 'ivory', name: 'Ivory', background: '#f3ece4', foreground: '#272727' },
];
