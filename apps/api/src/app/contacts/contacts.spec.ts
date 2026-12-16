import { describe, expect, it, vi } from 'vitest';
import { Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Mailer } from '../mailer/mailer.interface';
import { ContactsController } from './contacts.controller';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';

const VALID = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  subject: 'Order question',
  message: 'Hello, I would like to ask about the status of my latest order.',
};

async function validationErrorsFor(input: Record<string, unknown>): Promise<string[]> {
  const errors = await validate(plainToInstance(CreateContactDto, input));
  return errors.map((e) => e.property);
}

// `admin: null` simulates an unset MAIL_ADMIN (undefined would just trigger the default).
function makeService({ admin = 'admin@beauty.local', mailer }: { admin?: string | null; mailer?: Mailer } = {}) {
  const repo = {
    create: vi.fn((v: object) => ({ ...v })),
    save: vi.fn(async (v: object) => ({ id: 'msg-1', status: 'new', createdAt: new Date(), ...v })),
  };
  const mail: Mailer = mailer ?? { send: vi.fn(async () => undefined) };
  const config = { get: vi.fn(() => admin ?? undefined) };
  const service = new ContactsService(repo as never, mail, config as never);
  return { service, repo, mailer: mail };
}

describe('CreateContactDto', () => {
  it('accepts a well-formed message', async () => {
    expect(await validationErrorsFor(VALID)).toEqual([]);
  });

  it('rejects a short message, a bad email and a short name', async () => {
    const errors = await validationErrorsFor({ ...VALID, message: 'too short', email: 'nope', name: 'J' });
    expect(errors.sort()).toEqual(['email', 'message', 'name']);
  });

  it('lets any honeypot value through so the controller can answer a silent 202 instead of a 400', async () => {
    expect(await validationErrorsFor({ ...VALID, website: 'http://spam.example' })).toEqual([]);
    expect(await validationErrorsFor({ ...VALID, website: 12345 })).toEqual([]);
    expect(await validationErrorsFor({ ...VALID, website: 'x'.repeat(300) })).toEqual([]);
  });
});

const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

describe('ContactsService.create', () => {
  it('persists the message and forwards it to MAIL_ADMIN', async () => {
    const { service, repo, mailer } = makeService();

    const saved = await service.create(VALID, '203.0.113.7');

    expect(saved.id).toBe('msg-1');
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ ...VALID, ip: '203.0.113.7' }));
    await flush();
    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'admin@beauty.local',
        subject: '[Contact] Order question',
        text: expect.stringContaining('jane@example.com'),
      }),
    );
  });

  it('does not fail the request when the mailer throws', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const { service } = makeService({ mailer: { send: vi.fn(async () => { throw new Error('smtp down'); }) } });

    await expect(service.create(VALID)).resolves.toMatchObject({ id: 'msg-1' });
    await flush();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('smtp down'));
    warn.mockRestore();
  });

  it('skips the email when MAIL_ADMIN is not configured', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const { service, mailer } = makeService({ admin: null });

    await service.create(VALID);

    expect(mailer.send).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('MAIL_ADMIN'));
    warn.mockRestore();
  });
});

describe('ContactsController.create', () => {
  it('returns the stored id and passes the client ip through', async () => {
    const create = vi.fn(async () => ({ id: 'msg-1' }));
    const controller = new ContactsController({ create } as never);

    await expect(controller.create(VALID, '203.0.113.7')).resolves.toEqual({ id: 'msg-1' });
    expect(create).toHaveBeenCalledWith(VALID, '203.0.113.7');
  });

  it('answers a honeypot hit like a success without touching the service', async () => {
    const create = vi.fn();
    const controller = new ContactsController({ create } as never);

    const result = await controller.create({ ...VALID, website: 'http://spam.example' }, '203.0.113.7');

    expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(create).not.toHaveBeenCalled();
  });
});
