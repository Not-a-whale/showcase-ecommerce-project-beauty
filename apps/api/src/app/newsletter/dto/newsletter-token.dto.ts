import { Matches } from 'class-validator';

export class NewsletterTokenDto {
  @Matches(/^[0-9a-f]{64}$/)
  token: string;
}
