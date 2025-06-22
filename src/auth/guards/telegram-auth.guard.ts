import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class TelegramAuthGuard implements CanActivate {
  constructor() {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const { secret } = request.body;

    const isValidSecret = secret === process.env.TG_BOT_SECRET;
    if (!isValidSecret) {
      throw new UnauthorizedException('Invalid bot secret');
    }

    return true;
  }
}
