'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { m } from 'framer-motion';
import { Input } from '@/shared/ui/Input/Input';
import { formErrorMessage } from '@/shared/lib/form-error';
import { subscribeNewsletter } from '../api/subscribe';
import styles from './NewsletterForm.module.scss';

type FormState = { status: 'idle' } | { status: 'success' } | { status: 'error'; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Variant = 'footer' | 'banner';

interface NewsletterFormProps {
  variant?: Variant;
}

function SubmitButton({ variant }: { variant: Variant }) {
  const { pending } = useFormStatus();
  const label = variant === 'banner' ? 'Subscribe' : 'Ok';
  return (
    <button
      type="submit"
      className={[styles.submit, styles[variant]].join(' ')}
      disabled={pending}
      aria-busy={pending || undefined}
    >
      {pending ? '…' : label}
    </button>
  );
}

export function NewsletterForm({ variant = 'footer' }: NewsletterFormProps = {}) {
  const [state, formAction] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      const email = String(formData.get('email') ?? '').trim();
      if (!EMAIL_RE.test(email)) {
        return { status: 'error', message: 'Enter a valid email address.' };
      }
      try {
        await subscribeNewsletter(email);
        return { status: 'success' };
      } catch (err) {
        return { status: 'error', message: formErrorMessage(err) };
      }
    },
    { status: 'idle' },
  );

  if (state.status === 'success') {
    return (
      <m.p
        className={[styles.success, styles[`success-${variant}`]].join(' ')}
        role="status"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        Check your inbox to confirm
      </m.p>
    );
  }

  const hasError = state.status === 'error';

  return (
    <form action={formAction} className={[styles.form, styles[`form-${variant}`]].join(' ')} noValidate>
      <div className={styles.row}>
        <label htmlFor={`newsletter-email-${variant}`} className={styles.srOnly}>
          Email
        </label>
        <Input
          id={`newsletter-email-${variant}`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Your email"
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? `newsletter-error-${variant}` : undefined}
        />
        <SubmitButton variant={variant} />
      </div>
      {hasError && (
        <p id={`newsletter-error-${variant}`} className={styles.error} role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
