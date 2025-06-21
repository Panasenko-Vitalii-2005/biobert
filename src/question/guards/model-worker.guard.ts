import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class ModelWorkerGuard implements CanActivate {
  constructor() {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const { secret } = request.body;

    const isValidSecret = secret === process.env.MODEL_WORKER_SECRET;
    if (!isValidSecret) {
      throw new UnauthorizedException('Invalid model worker secret');
    }

    return true;
  }
}
