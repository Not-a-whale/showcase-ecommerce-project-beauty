'use client';

import { useState } from 'react';
import { Dropdown, type DropdownOption } from '@/shared/ui/Dropdown/Dropdown';
import { Button } from '@/shared/ui/Button/Button';
import { GiftCardVisual } from './GiftCardVisual';
import { GIFT_AMOUNTS, GIFT_CARD_DESIGNS, type GiftAmount, type GiftCardDesign } from './gift-card.constants';
import styles from './GiftCard.module.scss';

const AMOUNT_OPTIONS: DropdownOption<GiftAmount>[] = GIFT_AMOUNTS.map((value) => ({
  value,
  label: `€ ${value}`,
}));

export function GiftCard() {
  const [amount, setAmount] = useState<GiftAmount>('25');
  const [design, setDesign] = useState<GiftCardDesign>(GIFT_CARD_DESIGNS[0]);

  return (
    <section className={styles.giftCard} aria-labelledby="gift-card-heading">
      <div className={styles.left}>
        <GiftCardVisual design={design} amount={amount} />

        <div className={styles.previews} role="radiogroup" aria-label="Card design">
          {GIFT_CARD_DESIGNS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={d.id === design.id}
              aria-label={d.name}
              className={styles.preview}
              onClick={() => setDesign(d)}
            >
              <span
                className={styles.mini}
                style={{ background: d.background, color: d.foreground }}
              >
                <span className={styles.miniBrand}>Beauty club</span>
                <span className={styles.miniKind}>Gift card</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        <h4 className={styles.label}>Gift cards</h4>
        <h2 id="gift-card-heading" className={styles.heading}>
          Beauty club gift card
        </h2>
        <p className={styles.price}>€ {amount}</p>

        <span className={styles.fieldLabel}>Amount</span>
        <Dropdown
          value={amount}
          onChange={setAmount}
          options={AMOUNT_OPTIONS}
          ariaLabel="Gift card amount"
          className={styles.dropdown}
        />

        <span className={styles.fieldLabel}>Design</span>
        <p className={styles.designName}>{design.name}</p>

        <Button disabled fullWidth>
          Available at checkout
        </Button>
        <p className={styles.note}>Delivered by email, redeemable on any order. Never expires.</p>
      </div>
    </section>
  );
}
