import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TelegramAuthDto {
  @ApiProperty()
  @IsString()
  telegram_username: string;

  @ApiProperty()
  @IsString()
  telegram_user_id: string;

  @ApiProperty()
  @IsString()
  hash: string;

  @ApiProperty()
  @IsString()
  secret: string;
}