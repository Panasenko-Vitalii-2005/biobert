import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { QuestionStatus } from '../entities/question.entity';
import { ModelWorkerGuard } from './model-worker.guard';

describe('ModelWorkerGuard', () => {
  let guard: ModelWorkerGuard;

  const bodyMock = {
    id: '123',
    status: QuestionStatus.PROCESSING,
    secret: 'model-worker-secret',
    answer: null,
    category: null,
    direction: null,
  }

  beforeEach(async () => {
    guard = new ModelWorkerGuard();
		process.env.MODEL_WORKER_SECRET = 'model-worker-secret';
  });

	const createMockContext = (secret: string): ExecutionContext => ({
    switchToHttp: () => ({
      getRequest: () => ({
        body: { ...bodyMock, secret },
      }),
    }),
  } as unknown as ExecutionContext);

	it('should allow access when secret is valid', () => {
    const context = createMockContext('model-worker-secret');
    expect(guard.canActivate(context)).toBe(true);
  });

	it('should throw UnauthorizedException when secret is invalid', () => {
		const context = createMockContext('invalid-secret');
		expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
	});

	it('should throw UnauthorizedException when secret is missing', () => {
    const context = createMockContext(undefined as any);
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });
});
