import { IsString } from 'class-validator';

export class TelegramDto {
  @IsString()
  telegram_username: string;

  @IsString()
  telegram_user_id: string;
}