import { Test, TestingModule } from '@nestjs/testing';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionStatus } from './entities/question.entity';
import { QuestionController } from './question.controller';
import { QuestionService } from './question.service';

describe('QuestionController', () => {
  let controller: QuestionController;
  let service: QuestionService;

  const mockQuestionService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuestionController],
      providers: [
        { provide: QuestionService, useValue: mockQuestionService },
      ],
    }).compile();

    controller = module.get<QuestionController>(QuestionController);
    service = module.get<QuestionService>(QuestionService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create with user id', async () => {
      const dto: CreateQuestionDto = { user_id: 'user123', question: 'Test?' };
      const req = { user: { userId: 'user123' } };

      await controller.create(dto, req);

      expect(service.create).toHaveBeenCalledWith({
        question: 'Test?',
        user_id: 'user123',
      });
    });
  });

  describe('findAll', () => {
    it('should return user questions', async () => {
      const req = { user: { id: 'user123' } };
      await controller.findAll(req);
      expect(service.findAll).toHaveBeenCalledWith('user123');
    });
  });

  describe('findOne', () => {
    it('should return specific question', async () => {
      await controller.findOne('q1');
      expect(service.findOne).toHaveBeenCalledWith('q1');
    });
  });

  describe('update', () => {
    it('should update the question', async () => {
      const dto: UpdateQuestionDto = { 
        question: 'Updated?', 
        user_id: 'user123', 
        status: QuestionStatus.PROCESSING, 
        created_at: new Date() 
			};
      await controller.update('q1', dto);
      expect(service.update).toHaveBeenCalledWith('q1', dto);
    });
  });

  describe('delete', () => {
    it('should delete the question', async () => {
      await controller.delete('q1');
      expect(service.delete).toHaveBeenCalledWith('q1');
    });
  });
});
