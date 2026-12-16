import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from 'pg';

const API = process.env.E2E_API_URL ?? 'http://localhost:3000/api';
const RUN = `e2e-${Date.now()}`;
const UUID_RE = /^[0-9a-f-]{36}$/;
const THROTTLED_HINT = 'got 429: the per-IP throttle window from a previous run is still open, wait 60 s and rerun';

const db = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USERNAME || 'ecommerce',
  password: process.env.DB_PASSWORD || 'ecommerce_pass',
  database: process.env.DB_NAME || 'ecommerce',
});

async function post(path: string, body: unknown): Promise<{ status: number; json: Record<string, unknown> }> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : {} };
}

async function count(sql: string, params: unknown[]): Promise<number> {
  const { rows } = await db.query<{ n: string }>(sql, params);
  return Number(rows[0].n);
}

const contactBody = (n: number) => ({
  name: 'E2E Tester',
  email: `${RUN}-${n}@example.com`,
  subject: `E2E contact ${n}`,
  message: 'This message is sent by the end-to-end suite and is long enough to pass validation.',
});

beforeAll(async () => {
  await db.connect();
  const ping = await fetch(`${API}/products?limit=1`).catch(() => null);
  if (!ping?.ok) throw new Error(`API is not reachable at ${API}; start it with npm run dev:all`);
});

afterAll(async () => {
  await db.query(`DELETE FROM contact_messages WHERE email LIKE $1`, [`${RUN}%`]);
  await db.query(`DELETE FROM newsletter_subscribers WHERE email LIKE $1`, [`${RUN}%`]);
  await db.end();
});

describe('POST /contact', () => {
  it('stores a valid message and answers 202 with its id', async () => {
    const body = contactBody(1);
    const { status, json } = await post('/contact', body);

    expect(status, THROTTLED_HINT).toBe(202);
    expect(json.id).toMatch(UUID_RE);
    expect(
      await count(`SELECT count(*) AS n FROM contact_messages WHERE id = $1 AND email = $2`, [json.id, body.email]),
    ).toBe(1);
  });

  it('answers 202 to a honeypot hit without storing anything', async () => {
    const body = { ...contactBody(2), website: 'http://spam.example' };
    const { status, json } = await post('/contact', body);

    expect(status, THROTTLED_HINT).toBe(202);
    expect(json.id).toMatch(UUID_RE);
    expect(await count(`SELECT count(*) AS n FROM contact_messages WHERE id = $1 OR email = $2`, [json.id, body.email])).toBe(0);
  });

  it('throttles the 6th request within a minute', async () => {
    for (const n of [3, 4, 5]) {
      expect((await post('/contact', contactBody(n))).status, THROTTLED_HINT).toBe(202);
    }

    const sixth = contactBody(6);
    const { status } = await post('/contact', sixth);

    expect(status).toBe(429);
    expect(await count(`SELECT count(*) AS n FROM contact_messages WHERE email = $1`, [sixth.email])).toBe(0);
  });
});

describe('POST /newsletter/subscribe', () => {
  it('keeps a single pending row when the same email subscribes twice', async () => {
    const email = `${RUN}-news@example.com`;

    const first = await post('/newsletter/subscribe', { email });
    const second = await post('/newsletter/subscribe', { email });

    expect(first.status, THROTTLED_HINT).toBe(202);
    expect(second.status).toBe(202);
    expect(first.json).toEqual({ ok: true });

    const { rows } = await db.query<{ status: string; token: string }>(
      `SELECT status, token FROM newsletter_subscribers WHERE email = $1`,
      [email],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe('pending');
    expect(rows[0].token).toMatch(/^[0-9a-f]{64}$/);
  });
});
