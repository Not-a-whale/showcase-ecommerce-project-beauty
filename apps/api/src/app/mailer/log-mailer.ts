import { Injectable, Logger } from '@nestjs/common';
import type { Mailer, MailMessage } from './mailer.interface';

const PREVIEW_LENGTH = 200;

@Injectable()
export class LogMailer implements Mailer {
  private readonly logger = new Logger(LogMailer.name);

  async send({ to, subject, text }: MailMessage): Promise<void> {
    const preview = text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text;
    this.logger.log(`to=${to} subject="${subject}" text=${JSON.stringify(preview)}`);
  }
}
