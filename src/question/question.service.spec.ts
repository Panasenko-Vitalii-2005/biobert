import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from '../redis/redis.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Question, QuestionStatus } from './entities/question.entity';
import { QuestionService } from './question.service';

jest.mock('uuid');
const mockUuid = uuidv4 as jest.Mock;

const mockRedisService = {
  getOrSet: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  push: jest.fn(),
};

const mockQuestionRepo = {
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  delete: jest.fn(),
};

describe('QuestionService', () => {
  let service: QuestionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionService,
        { provide: RedisService, useValue: mockRedisService },
        { provide: getRepositoryToken(Question), useValue: mockQuestionRepo },
      ],
    }).compile();

    service = module.get<QuestionService>(QuestionService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a question and call handleQuestion', async () => {
      const dto: CreateQuestionDto = {
        question: 'What is AI?',
        user_id: 'user-123',
      };

      mockUuid.mockReturnValue('uuid-123');
      const question = {
        id: 'uuid-123',
        question: dto.question,
        user_id: dto.user_id,
        status: QuestionStatus.PENDING,
        created_at: expect.any(Date),
      };

      mockQuestionRepo.create.mockReturnValue(question);
      mockQuestionRepo.save.mockResolvedValue(question);
      jest.spyOn<any, any>(service, 'handleQuestion').mockImplementation(async () => {});

      const result = await service.create(dto);

      expect(mockQuestionRepo.create).toHaveBeenCalledWith(expect.objectContaining({
        question: dto.question,
        user_id: dto.user_id,
      }));
      expect(mockQuestionRepo.save).toHaveBeenCalledWith(question);
      expect(result).toEqual(question);
    });
  });

  describe('handleQuestion', () => {
    it('should update question status and push to queues', async () => {
      const question: Question = {
        id: 'q1',
        question: 'test',
        user_id: 'u1',
        status: QuestionStatus.PENDING,
        created_at: new Date(),
      };

      const updated = { ...question, status: QuestionStatus.PROCESSING };

      jest.spyOn(service, 'update').mockResolvedValue(updated as any);

      await (service as any).handleQuestion(question);

      expect(service.update).toHaveBeenCalledWith('q1', expect.objectContaining({ status: 'processing' }));
      expect(mockRedisService.push).toHaveBeenCalledTimes(2);
    });
  });

  describe('findOne', () => {
    it('should call redisService.getOrSet', async () => {
      const expected = { id: '123', question: 'Q?' };
      mockRedisService.getOrSet.mockResolvedValue(expected);

      const result = await service.findOne('123');

      expect(mockRedisService.getOrSet).toHaveBeenCalled();
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call redisService.update and update repo', async () => {
      const dto = { question: 'Updated', user_id: 'u1' };
      const expected = { id: 'id1', ...dto };

      mockRedisService.update.mockImplementation((_id, val) => Promise.resolve(val));

      const result = await service.update('id1', dto as UpdateQuestionDto);

      expect(mockRedisService.update).toHaveBeenCalledWith(
        'id1',
        expect.objectContaining(dto),
        3600,
        expect.any(Function),
      );
      expect(result).toEqual(expect.objectContaining(dto));
    });
  });

  describe('delete', () => {
    it('should call redisService.remove and delete from repo', async () => {
      mockQuestionRepo.delete.mockResolvedValue({ affected: 1 });
      await service.delete('id1');

      expect(mockRedisService.remove).toHaveBeenCalledWith('id1', expect.any(Function))
    });
  });

  describe('findAll', () => {
    it('should return all questions for user', async () => {
      const questions = [{ id: '1', user_id: 'u1' }];
      mockQuestionRepo.find.mockResolvedValue(questions);

      const result = await service.findAll('u1');

      expect(result).toEqual(questions);
      expect(mockQuestionRepo.find).toHaveBeenCalledWith({ where: { user_id: 'u1' } });
    });
  });
});
