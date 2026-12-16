import 'server-only';
import { API_URL } from '@/shared/api/config';

export type TokenActionResult = 'ok' | 'invalid' | 'error';

const TOKEN_RE = /^[0-9a-f]{64}$/;

async function callTokenAction(action: 'confirm' | 'unsubscribe', token: string | undefined): Promise<TokenActionResult> {
  if (!token || !TOKEN_RE.test(token)) return 'invalid';

  try {
    const res = await fetch(`${API_URL}/newsletter/${action}?token=${token}`, { cache: 'no-store' });
    if (res.ok) return 'ok';
    return res.status === 400 ? 'invalid' : 'error';
  } catch {
    return 'error';
  }
}

export const confirmSubscription = (token?: string) => callTokenAction('confirm', token);
export const unsubscribe = (token?: string) => callTokenAction('unsubscribe', token);
