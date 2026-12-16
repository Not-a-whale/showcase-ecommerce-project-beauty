import { describe, expect, it, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { QueryFailedError } from 'typeorm';
import type { Mailer } from '../mailer/mailer.interface';
import { NewsletterTokenDto } from './dto/newsletter-token.dto';
import { SubscribeNewsletterDto } from './dto/subscribe-newsletter.dto';
import { NewsletterStatus, type NewsletterSubscriber } from './entities/newsletter-subscriber.entity';
import { NewsletterController } from './newsletter.controller';
import { NewsletterService } from './newsletter.service';

const TOKEN = 'a'.repeat(64);

function subscriber(overrides: Partial<NewsletterSubscriber> = {}): NewsletterSubscriber {
  return {
    id: 'sub-1',
    email: 'jane@example.com',
    status: NewsletterStatus.PENDING,
    token: TOKEN,
    confirmedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(Date.now() - 60 * 60_000),
    ...overrides,
  };
}

function makeService(existing: NewsletterSubscriber | null = null, save?: (v: object) => Promise<object>) {
  const repo = {
    findOne: vi.fn(async () => existing),
    create: vi.fn((v: object) => ({ id: 'sub-new', ...v })),
    merge: vi.fn((target: object, patch: object) => Object.assign(target, patch)),
    save: vi.fn(save ?? (async (v: object) => v)),
  };
  const mailer: Mailer = { send: vi.fn(async () => undefined) };
  const config = { get: vi.fn((key: string) => (key === 'WEB_URL' ? 'https://beauty.test/' : undefined)) };
  const service = new NewsletterService(repo as never, mailer, config as never);
  return { service, repo, mailer };
}

describe('newsletter DTOs', () => {
  it('rejects a malformed email', async () => {
    const errors = await validate(plainToInstance(SubscribeNewsletterDto, { email: 'nope' }));
    expect(errors.map((e) => e.property)).toEqual(['email']);
  });

  it('only accepts a 64-char hex token', async () => {
    const bad = await validate(plainToInstance(NewsletterTokenDto, { token: 'abc' }));
    const good = await validate(plainToInstance(NewsletterTokenDto, { token: TOKEN }));
    expect(bad.map((e) => e.property)).toEqual(['token']);
    expect(good).toEqual([]);
  });
});

describe('NewsletterService.subscribe', () => {
  it('creates a pending subscriber with a fresh token and mails the confirm link', async () => {
    const { service, repo, mailer } = makeService(null);

    await service.subscribe('  Jane@Example.com ');

    const created = repo.create.mock.calls[0][0] as NewsletterSubscriber;
    expect(created.email).toBe('jane@example.com');
    expect(created.status).toBe(NewsletterStatus.PENDING);
    expect(created.token).toMatch(/^[0-9a-f]{64}$/);
    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'jane@example.com',
        subject: 'Confirm your subscription',
        text: expect.stringContaining(`https://beauty.test/newsletter/confirm?token=${created.token}`),
      }),
    );
  });

  it('does nothing for an already confirmed address', async () => {
    const { service, repo, mailer } = makeService(subscriber({ status: NewsletterStatus.CONFIRMED }));

    await service.subscribe('jane@example.com');

    expect(repo.save).not.toHaveBeenCalled();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it('re-issues a token and resets an unsubscribed address back to pending', async () => {
    const old = subscriber({ status: NewsletterStatus.UNSUBSCRIBED, confirmedAt: new Date() });
    const { service, repo, mailer } = makeService(old);

    await service.subscribe('jane@example.com');

    expect(repo.merge).toHaveBeenCalled();
    const saved = repo.save.mock.calls[0][0] as NewsletterSubscriber;
    expect(saved.status).toBe(NewsletterStatus.PENDING);
    expect(saved.confirmedAt).toBeNull();
    expect(saved.token).not.toBe(TOKEN);
    expect(mailer.send).toHaveBeenCalledTimes(1);
  });

  it('does not resend while a pending confirmation is younger than the cooldown', async () => {
    const { service, repo, mailer } = makeService(subscriber({ updatedAt: new Date(Date.now() - 60_000) }));

    await service.subscribe('jane@example.com');

    expect(repo.save).not.toHaveBeenCalled();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it('swallows a unique violation when two first-time requests race', async () => {
    const duplicate = new QueryFailedError('INSERT', [], Object.assign(new Error('dup'), { code: '23505' }));
    const { service, mailer } = makeService(null, async () => { throw duplicate; });

    await expect(service.subscribe('jane@example.com')).resolves.toBeUndefined();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it('rethrows any other database error', async () => {
    const { service } = makeService(null, async () => { throw new Error('connection lost'); });

    await expect(service.subscribe('jane@example.com')).rejects.toThrow('connection lost');
  });
});

describe('NewsletterService.confirm / unsubscribe', () => {
  it('confirms a pending subscriber and stamps confirmedAt', async () => {
    const { service, repo } = makeService(subscriber());

    await service.confirm(TOKEN);

    const saved = repo.save.mock.calls[0][0] as NewsletterSubscriber;
    expect(saved.status).toBe(NewsletterStatus.CONFIRMED);
    expect(saved.confirmedAt).toBeInstanceOf(Date);
  });

  it('throws 400 for an unknown token', async () => {
    const { service } = makeService(null);
    await expect(service.confirm(TOKEN)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.unsubscribe(TOKEN)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuses to confirm with a link that predates an unsubscribe', async () => {
    const { service, repo } = makeService(subscriber({ status: NewsletterStatus.UNSUBSCRIBED }));

    await expect(service.confirm(TOKEN)).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('unsubscribes and is idempotent', async () => {
    const { service, repo } = makeService(subscriber({ status: NewsletterStatus.CONFIRMED }));

    await service.unsubscribe(TOKEN);
    await service.unsubscribe(TOKEN);

    expect(repo.save).toHaveBeenCalledTimes(1);
    expect((repo.save.mock.calls[0][0] as NewsletterSubscriber).status).toBe(NewsletterStatus.UNSUBSCRIBED);
  });
});

describe('NewsletterController', () => {
  it('always answers { ok: true } on subscribe', async () => {
    const subscribe = vi.fn(async () => undefined);
    const controller = new NewsletterController({ subscribe } as never);

    await expect(controller.subscribe({ email: 'jane@example.com' })).resolves.toEqual({ ok: true });
    expect(subscribe).toHaveBeenCalledWith('jane@example.com');
  });
});
