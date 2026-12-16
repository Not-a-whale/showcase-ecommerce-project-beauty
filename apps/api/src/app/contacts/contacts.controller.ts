import { randomUUID } from 'node:crypto';
import { Body, Controller, HttpCode, Ip, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../common/decorators';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';

@Controller('contact')
@UseGuards(ThrottlerGuard)
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Public()
  @Post()
  @HttpCode(202)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async create(@Body() dto: CreateContactDto, @Ip() ip: string): Promise<{ id: string }> {
    if (dto.website) {
      return { id: randomUUID() };
    }

    const { id } = await this.contactsService.create(dto, ip);
    return { id };
  }
}
