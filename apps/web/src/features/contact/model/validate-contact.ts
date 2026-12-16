export interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactFieldErrors = Partial<Record<keyof ContactValues, string>>;

export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  subject: { min: 3, max: 120 },
  message: { min: 20, max: 2000 },
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function lengthError(label: string, value: string, min: number, max: number): string | undefined {
  if (value.length < min) return `${label} must be at least ${min} characters.`;
  if (value.length > max) return `${label} must be at most ${max} characters.`;
  return undefined;
}

export function validateContact(values: ContactValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = lengthError('Name', values.name, CONTACT_LIMITS.name.min, CONTACT_LIMITS.name.max);
  if (name) errors.name = name;

  if (!EMAIL_RE.test(values.email) || values.email.length > CONTACT_LIMITS.email.max) {
    errors.email = 'Enter a valid email address.';
  }

  const subject = lengthError('Subject', values.subject, CONTACT_LIMITS.subject.min, CONTACT_LIMITS.subject.max);
  if (subject) errors.subject = subject;

  const message = lengthError('Message', values.message, CONTACT_LIMITS.message.min, CONTACT_LIMITS.message.max);
  if (message) errors.message = message;

  return errors;
}
