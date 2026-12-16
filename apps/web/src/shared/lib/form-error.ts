import { ApiError } from '@/shared/api/errors';

export function formErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return 'Too many attempts. Please try again in a minute.';
    if (err.status === 400) return 'Please check the form and try again.';
  }
  return 'Something went wrong. Please try again.';
}
