import { apiFetch } from '@/shared/api/fetch-client';
import type { ContactValues } from '../model/validate-contact';

export type ContactPayload = ContactValues & { website?: string };

export function sendContact(payload: ContactPayload): Promise<{ id: string }> {
  return apiFetch<{ id: string }>('/contact', { method: 'POST', body: payload });
}
