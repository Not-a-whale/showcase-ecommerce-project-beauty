import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from 'pg';

const API = process.env.E2E_API_URL ?? 'http://localhost:3000/api';
const UUID_ZERO = '00000000-0000-4000-8000-000000000000';

const db = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USERNAME || 'ecommerce',
  password: process.env.DB_PASSWORD || 'ecommerce_pass',
  database: process.env.DB_NAME || 'ecommerce',
});

interface Page {
  items: { id: string }[];
  nextCursor: string | null;
}

async function get(path: string): Promise<{ status: number; json: Page & Record<string, unknown> }> {
  const res = await fetch(`${API}${path}`);
  return { status: res.status, json: await res.json() };
}

let liveIds: string[] = [];
const deletedId = randomUUID();

beforeAll(async () => {
  await db.connect();

  const live = await get('/products?limit=3');
  if (live.status !== 200) throw new Error(`API is not reachable at ${API}; start it with npm run dev:all`);
  liveIds = live.json.items.map((p) => p.id);

  const { rows } = await db.query<{ id: string }>('SELECT id FROM categories LIMIT 1');
  await db.query(
    `INSERT INTO products (id, name, price, "categoryId", "isDeleted", version)
     VALUES ($1, 'E2E deleted product', 1.00, $2, true, 1)`,
    [deletedId, rows[0].id],
  );
});

afterAll(async () => {
  await db.query('DELETE FROM products WHERE id = $1', [deletedId]);
  await db.end();
});

describe('GET /products?ids=', () => {
  it('returns exactly the requested live products without a cursor', async () => {
    const { status, json } = await get(`/products?ids=${liveIds.join(',')}`);

    expect(status).toBe(200);
    expect(json.nextCursor).toBeNull();
    expect(json.items.map((p) => p.id).sort()).toEqual([...liveIds].sort());
  });

  it('silently skips unknown ids', async () => {
    const { json } = await get(`/products?ids=${liveIds[0]},${UUID_ZERO}`);
    expect(json.items.map((p) => p.id)).toEqual([liveIds[0]]);
  });

  it('does not return soft-deleted products', async () => {
    const { status, json } = await get(`/products?ids=${liveIds[0]},${deletedId}`);

    expect(status).toBe(200);
    expect(json.items.map((p) => p.id)).toEqual([liveIds[0]]);
  });

  it('rejects a non-uuid id with 400', async () => {
    const { status } = await get(`/products?ids=${liveIds[0]},not-a-uuid`);
    expect(status).toBe(400);
  });

  it('rejects more than 50 ids with 400', async () => {
    const ids = Array.from({ length: 51 }, () => randomUUID()).join(',');
    const { status } = await get(`/products?ids=${ids}`);
    expect(status).toBe(400);
  });

  it('rejects an empty ids param with 400 instead of serving the catalogue', async () => {
    expect((await get('/products?ids=')).status).toBe(400);
    expect((await get('/products?ids=,')).status).toBe(400);
  });
});
