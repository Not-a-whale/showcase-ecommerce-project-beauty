import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MAILER, type Mailer } from '../mailer/mailer.interface';
import { CreateContactDto } from './dto/create-contact.dto';
import { ContactMessage } from './entities/contact-message.entity';

@Injectable()
export class ContactsService {
  private readonly logger = new Logger(ContactsService.name);

  constructor(
    @InjectRepository(ContactMessage)
    private readonly repo: Repository<ContactMessage>,
    @Inject(MAILER) private readonly mailer: Mailer,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateContactDto, ip?: string): Promise<ContactMessage> {
    const saved = await this.repo.save(
      this.repo.create({
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
        ip: ip ?? null,
      }),
    );

    void this.notifyAdmin(saved);
    return saved;
  }

  private async notifyAdmin(message: ContactMessage): Promise<void> {
    const to = this.config.get<string>('MAIL_ADMIN');
    if (!to) {
      this.logger.warn(`MAIL_ADMIN is not set; contact message ${message.id} was not forwarded`);
      return;
    }

    const text = [
      `From: ${message.name} <${message.email}>`,
      message.ip ? `IP: ${message.ip}` : null,
      '',
      message.message,
    ]
      .filter((line) => line !== null)
      .join('\n');

    try {
      await this.mailer.send({ to, subject: `[Contact] ${message.subject}`, text });
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Failed to forward contact message ${message.id}: ${reason}`);
    }
  }
}
