import { Test, TestingModule } from '@nestjs/testing';
import { SocketGateway } from '../socket/socket.gateway';
import { AnswerService } from './answer.service';
import { AnswerQuestionDto } from './dto/create-question.dto';
import { QuestionStatus } from './entities/question.entity';
import { QuestionService } from './question.service';

describe('AnswerService', () => {
  let service: AnswerService;

  const mockQuestion = {
    id: 'q1',
    question: 'Sample question',
    user_id: 'user123',
    status: QuestionStatus.PROCESSING,
    answer: null,
    category: null,
    direction: null,
  };

  const mockQuestionService = {
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockGateway = {
    emitToUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnswerService,
        { provide: QuestionService, useValue: mockQuestionService },
        { provide: SocketGateway, useValue: mockGateway },
      ],
    }).compile();

    service = module.get<AnswerService>(AnswerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('answer()', () => {
    it('should update the question and not emit if not complete', async () => {
      mockQuestionService.findOne.mockResolvedValue({ ...mockQuestion });

      const dto = { id: 'q1', answer: '42' };
      await service.answer(dto as AnswerQuestionDto);

      expect(mockQuestionService.update).toHaveBeenCalledWith('q1', {
        ...mockQuestion,
        ...dto,
      });
      expect(mockGateway.emitToUser).not.toHaveBeenCalled();
    });

    it('should update the question and emit if all fields are filled', async () => {
      mockQuestionService.findOne.mockResolvedValue({ ...mockQuestion });

      const dto = {
        id: 'q1',
        answer: '42',
        category: 'science',
        direction: 'forward',
      };

      await service.answer(dto as AnswerQuestionDto);

      expect(mockQuestionService.update).toHaveBeenCalledWith('q1', {
        ...mockQuestion,
        ...dto,
        status: QuestionStatus.DONE,
      });

      expect(mockGateway.emitToUser).toHaveBeenCalledWith(
        'user123',
        'answer',
        JSON.stringify({
          ...mockQuestion,
          ...dto,
          status: QuestionStatus.DONE,
        }),
      );
    });
  });
});
