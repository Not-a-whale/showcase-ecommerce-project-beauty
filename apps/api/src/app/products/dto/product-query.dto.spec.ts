import { describe, expect, it } from 'vitest';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PRODUCT_IDS_MAX, ProductQueryDto } from './product-query.dto';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

async function parse(query: Record<string, unknown>) {
  const dto = plainToInstance(ProductQueryDto, query);
  const errors = await validate(dto);
  return { dto, errors: errors.map((e) => e.property) };
}

describe('ProductQueryDto.ids', () => {
  it('splits a comma-separated list into trimmed uuids', async () => {
    const { dto, errors } = await parse({ ids: `${uuid(1)}, ${uuid(2)},${uuid(3)}` });
    expect(errors).toEqual([]);
    expect(dto.ids).toEqual([uuid(1), uuid(2), uuid(3)]);
  });

  it('accepts a repeated query param (?ids=a&ids=b)', async () => {
    const { dto, errors } = await parse({ ids: [uuid(1), uuid(2)] });
    expect(errors).toEqual([]);
    expect(dto.ids).toEqual([uuid(1), uuid(2)]);
  });

  it('rejects anything that is not a v4 uuid', async () => {
    const { errors } = await parse({ ids: `${uuid(1)},not-a-uuid` });
    expect(errors).toEqual(['ids']);
  });

  it(`rejects more than ${PRODUCT_IDS_MAX} ids`, async () => {
    const ids = Array.from({ length: PRODUCT_IDS_MAX + 1 }, (_, i) => uuid(i + 1)).join(',');
    const { errors } = await parse({ ids });
    expect(errors).toEqual(['ids']);
  });

  it('rejects an empty ids param instead of falling back to the catalogue', async () => {
    expect((await parse({ ids: '' })).errors).toEqual(['ids']);
    expect((await parse({ ids: ' , ' })).errors).toEqual(['ids']);
  });

  it('leaves ids undefined when the param is absent', async () => {
    const { dto, errors } = await parse({ limit: '5' });
    expect(errors).toEqual([]);
    expect(dto.ids).toBeUndefined();
    expect(dto.limit).toBe(5);
  });
});
