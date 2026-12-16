'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { m } from 'framer-motion';
import { Button } from '@/shared/ui/Button/Button';
import { FormField } from '@/shared/ui/FormField/FormField';
import { Input } from '@/shared/ui/Input/Input';
import { Textarea } from '@/shared/ui/Textarea/Textarea';
import { formErrorMessage } from '@/shared/lib/form-error';
import { sendContact } from '../api/send-contact';
import {
  CONTACT_LIMITS,
  validateContact,
  type ContactFieldErrors,
  type ContactValues,
} from '../model/validate-contact';
import styles from './ContactForm.module.scss';

interface FormState {
  status: 'idle' | 'error' | 'success';
  values: ContactValues;
  fieldErrors: ContactFieldErrors;
  formError?: string;
}

const EMPTY: ContactValues = { name: '', email: '', subject: '', message: '' };

function readValues(formData: FormData): ContactValues {
  const read = (key: keyof ContactValues) => String(formData.get(key) ?? '').trim();
  return { name: read('name'), email: read('email'), subject: read('subject'), message: read('message') };
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-busy={pending || undefined} className={styles.submit}>
      {pending ? 'Sending…' : 'Send message'}
    </Button>
  );
}

export function ContactForm() {
  const [state, formAction] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      const values = readValues(formData);
      const fieldErrors = validateContact(values);
      if (Object.keys(fieldErrors).length > 0) {
        return { status: 'error', values, fieldErrors };
      }

      const website = String(formData.get('website') ?? '');
      try {
        await sendContact(website ? { ...values, website } : values);
        return { status: 'success', values: EMPTY, fieldErrors: {} };
      } catch (err) {
        return { status: 'error', values, fieldErrors: {}, formError: formErrorMessage(err) };
      }
    },
    { status: 'idle', values: EMPTY, fieldErrors: {} },
  );

  if (state.status === 'success') {
    return (
      <m.div
        className={styles.success}
        role="status"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className={styles.successHeading}>Thanks — we reply within 24h</h2>
        <p className={styles.successText}>
          Your message is in. Keep an eye on your inbox, a real person will get back to you shortly.
        </p>
      </m.div>
    );
  }

  const { values, fieldErrors } = state;

  return (
    <form action={formAction} className={styles.form} noValidate>
      <div className={styles.grid}>
        <FormField label="Name" error={fieldErrors.name}>
          {(control) => (
            <Input
              {...control}
              name="name"
              autoComplete="name"
              defaultValue={values.name}
              maxLength={CONTACT_LIMITS.name.max}
              required
            />
          )}
        </FormField>
        <FormField label="Email" error={fieldErrors.email}>
          {(control) => (
            <Input
              {...control}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={values.email}
              maxLength={CONTACT_LIMITS.email.max}
              required
            />
          )}
        </FormField>
      </div>

      <FormField label="Subject" error={fieldErrors.subject}>
        {(control) => (
          <Input
            {...control}
            name="subject"
            defaultValue={values.subject}
            maxLength={CONTACT_LIMITS.subject.max}
            required
          />
        )}
      </FormField>

      <FormField
        label="Message"
        error={fieldErrors.message}
        hint={`${CONTACT_LIMITS.message.min}–${CONTACT_LIMITS.message.max} characters`}
      >
        {(control) => (
          <Textarea
            {...control}
            name="message"
            defaultValue={values.message}
            maxLength={CONTACT_LIMITS.message.max}
            required
          />
        )}
      </FormField>

      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.formError && (
        <p className={styles.formError} role="alert">
          {state.formError}
        </p>
      )}

      <SubmitButton />
    </form>
  );
}
