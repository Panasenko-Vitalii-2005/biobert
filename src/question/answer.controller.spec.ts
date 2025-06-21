import { Test, TestingModule } from '@nestjs/testing';
import { AnswerController } from './answer.controller';
import { AnswerService } from './answer.service';
import { AnswerQuestionDto } from './dto/create-question.dto';
import { QuestionStatus } from './entities/question.entity';

describe('AnswerController', () => {
  let controller: AnswerController;
  let answerService: AnswerService;

  const mockAnswerService = {
    answer: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnswerController],
      providers: [
        { provide: AnswerService, useValue: mockAnswerService },
      ],
    }).compile();

    controller = module.get<AnswerController>(AnswerController);
    answerService = module.get<AnswerService>(AnswerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('receive', () => {
    it('should call answerService.answer and return confirmation string', async () => {
      const dto: AnswerQuestionDto = {
        id: 'q1',
        answer: '42',
        category: 'science',
        direction: 'forward',
        status: QuestionStatus.PROCESSING,
        secret: 'model-worker-secret'
      };

      mockAnswerService.answer.mockResolvedValue(undefined);

      const result = await controller.receive(dto, {});

      expect(mockAnswerService.answer).toHaveBeenCalledWith(dto);
      expect(result).toBe('Answer accepted');
    });
  });
});
