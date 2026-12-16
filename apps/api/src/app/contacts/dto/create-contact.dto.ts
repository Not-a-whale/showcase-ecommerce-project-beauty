import { Allow, IsEmail, IsString, Length, MaxLength } from 'class-validator';

export class CreateContactDto {
  @IsString()
  @Length(2, 80)
  name: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsString()
  @Length(3, 120)
  subject: string;

  @IsString()
  @Length(20, 2000)
  message: string;

  @Allow()
  website?: unknown;
}
