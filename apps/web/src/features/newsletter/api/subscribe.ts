import { apiFetch } from '@/shared/api/fetch-client';

export function subscribeNewsletter(email: string): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>('/newsletter/subscribe', { method: 'POST', body: { email } });
}
