import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class LocalNetworkGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();

    const ip = request.ip || request.socket.remoteAddress || '';

    const allowed = ip === '127.0.0.1' ||
      ip === '::1' ||
      ip.startsWith('192.168.') ||
      ip.startsWith('10.') ||
      ip.startsWith('172.');

    if (!allowed) {
      throw new ForbiddenException('Access allowed only from local network');
    }

    return true;
  }
}