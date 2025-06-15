import { Test, TestingModule } from '@nestjs/testing';
import { Socket } from 'socket.io';
import { QuestionGateway } from './question.gateway';
import { QuestionService } from './question.service';

describe('QuestionGateway', () => {
  let gateway: QuestionGateway;
  let questionService: QuestionService;

  const mockQuestionService = {
    create: jest.fn(),
  };

  const mockSocket: Partial<Socket> = {
    id: 'socket123',
    data: { user: { sub: 'user123' } },
    emit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionGateway,
        { provide: QuestionService, useValue: mockQuestionService },
      ],
    }).compile();

    gateway = module.get<QuestionGateway>(QuestionGateway);
    questionService = module.get<QuestionService>(QuestionService);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  describe('handleConnection', () => {
    it('should log client connection', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      gateway.handleConnection(mockSocket as Socket);
      expect(consoleSpy).toHaveBeenCalledWith(`Client connected: ${mockSocket.id}`);
    });
  });

  describe('handleQuestion', () => {
    it('should call questionService.create and return question', async () => {
      const questionData = { id: 'q1', question: 'What is AI?', user_id: 'user123' };
      mockQuestionService.create.mockResolvedValue(questionData);

      const result = await gateway.handleQuestion('What is AI?', mockSocket as Socket);

      expect(mockQuestionService.create).toHaveBeenCalledWith({
        question: 'What is AI?',
        user_id: 'user123',
      });
      expect(result).toEqual({ event: 'question', data: questionData });
    });

    it('should handle error and emit "error"', async () => {
      const error = new Error('Something failed');
      mockQuestionService.create.mockRejectedValue(error);

      const result = await gateway.handleQuestion('Bad input', mockSocket as Socket);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', 'Internal server error');
      expect(result).toEqual({ event: 'error', data: 'Something went wrong' });
    });
  });
});
