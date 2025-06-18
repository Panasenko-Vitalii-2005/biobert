import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class TelegramAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const { telegram_user_id, telegram_username, hash, secret } = request.body;

    const isValidSecret = secret === process.env.TG_BOT_SECRET;
    if (!isValidSecret) {
      throw new UnauthorizedException('Invalid bot secret');
    }

    if (!this.authService.verifyTelegramHash(telegram_user_id, telegram_username, hash)) {
      throw new UnauthorizedException('Invalid Telegram hash');
    }

    return true;
  }
}
