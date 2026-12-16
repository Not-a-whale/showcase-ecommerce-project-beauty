import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../common/decorators';
import { NewsletterTokenDto } from './dto/newsletter-token.dto';
import { SubscribeNewsletterDto } from './dto/subscribe-newsletter.dto';
import { NewsletterService } from './newsletter.service';

@Controller('newsletter')
@UseGuards(ThrottlerGuard)
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Post('subscribe')
  @HttpCode(202)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  async subscribe(@Body() dto: SubscribeNewsletterDto): Promise<{ ok: true }> {
    await this.newsletterService.subscribe(dto.email);
    return { ok: true };
  }

  @Public()
  @Get('confirm')
  async confirm(@Query() { token }: NewsletterTokenDto): Promise<{ ok: true }> {
    await this.newsletterService.confirm(token);
    return { ok: true };
  }

  @Public()
  @Get('unsubscribe')
  async unsubscribe(@Query() { token }: NewsletterTokenDto): Promise<{ ok: true }> {
    await this.newsletterService.unsubscribe(token);
    return { ok: true };
  }
}
