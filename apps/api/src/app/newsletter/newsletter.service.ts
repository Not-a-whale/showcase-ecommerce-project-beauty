import { randomBytes } from 'node:crypto';
import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { MAILER, type Mailer } from '../mailer/mailer.interface';
import { NewsletterStatus, NewsletterSubscriber } from './entities/newsletter-subscriber.entity';

const DEFAULT_WEB_URL = 'http://localhost:3100';
const RESEND_COOLDOWN_MS = 10 * 60_000;
const PG_UNIQUE_VIOLATION = '23505';

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(
    @InjectRepository(NewsletterSubscriber)
    private readonly repo: Repository<NewsletterSubscriber>,
    @Inject(MAILER) private readonly mailer: Mailer,
    private readonly config: ConfigService,
  ) {}

  async subscribe(rawEmail: string): Promise<void> {
    const email = rawEmail.trim().toLowerCase();
    const existing = await this.repo.findOne({ where: { email } });

    if (existing?.status === NewsletterStatus.CONFIRMED) return;
    if (
      existing?.status === NewsletterStatus.PENDING &&
      Date.now() - existing.updatedAt.getTime() < RESEND_COOLDOWN_MS
    ) {
      return;
    }

    const token = randomBytes(32).toString('hex');
    let subscriber: NewsletterSubscriber;
    try {
      subscriber = await this.repo.save(
        existing
          ? this.repo.merge(existing, { token, status: NewsletterStatus.PENDING, confirmedAt: null })
          : this.repo.create({ email, token, status: NewsletterStatus.PENDING, confirmedAt: null }),
      );
    } catch (err) {
      if (err instanceof QueryFailedError && err.driverError?.code === PG_UNIQUE_VIOLATION) return;
      throw err;
    }

    await this.sendConfirmation(subscriber);
  }

  async confirm(token: string): Promise<void> {
    const subscriber = await this.findByToken(token);
    if (subscriber.status === NewsletterStatus.CONFIRMED) return;
    if (subscriber.status === NewsletterStatus.UNSUBSCRIBED) {
      throw new BadRequestException('Invalid token');
    }

    subscriber.status = NewsletterStatus.CONFIRMED;
    subscriber.confirmedAt = new Date();
    await this.repo.save(subscriber);
  }

  async unsubscribe(token: string): Promise<void> {
    const subscriber = await this.findByToken(token);
    if (subscriber.status === NewsletterStatus.UNSUBSCRIBED) return;

    subscriber.status = NewsletterStatus.UNSUBSCRIBED;
    await this.repo.save(subscriber);
  }

  private async findByToken(token: string): Promise<NewsletterSubscriber> {
    const subscriber = await this.repo.findOne({ where: { token } });
    if (!subscriber) throw new BadRequestException('Invalid token');
    return subscriber;
  }

  private async sendConfirmation({ email, token, id }: NewsletterSubscriber): Promise<void> {
    const webUrl = (this.config.get<string>('WEB_URL') ?? DEFAULT_WEB_URL).replace(/\/$/, '');
    const confirmUrl = `${webUrl}/newsletter/confirm?token=${token}`;
    const unsubscribeUrl = `${webUrl}/newsletter/unsubscribe?token=${token}`;

    const text = [
      'Thanks for signing up to the Beauty Club newsletter.',
      'Please confirm your subscription by opening this link:',
      confirmUrl,
      '',
      'If this was not you, just ignore this email.',
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join('\n');

    try {
      await this.mailer.send({ to: email, subject: 'Confirm your subscription', text });
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Failed to send newsletter confirmation for ${id}: ${reason}`);
    }
  }
}
