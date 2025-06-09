import { Test, TestingModule } from '@nestjs/testing';
import { RedisService } from '../redis/redis.service';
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
        {
          provide: QuestionService,
          useValue: mockQuestionService,
        },
        {
          provide: RedisService,
          useValue: {
            getOrSet: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            set: jest.fn(),
            get: jest.fn(),
            del: jest.fn(),
          },
        }
      ],
    }).compile();

    controller = module.get<QuestionController>(QuestionController);
    service = module.get<QuestionService>(QuestionService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should create a question', async () => {
    const dto: CreateQuestionDto = { question: 'What?', user_id: 'user1' };
    const result = { id: 'uuid', ...dto, status: QuestionStatus.PENDING, created_at: new Date() };

    mockQuestionService.create.mockResolvedValue(result);

    const req = { user: { userId: 'user1' } };
    const response = await controller.create(dto, req);

    expect(service.create).toHaveBeenCalledWith({
      ...dto,
      user_id: 'user1',
    });
    expect(response).toEqual(result);
  });

  it('should return all user questions', async () => {
    const result = [{ id: '1' }, { id: '2' }];
    mockQuestionService.findAll.mockResolvedValue(result);

    const req = { user: { id: 'user1' } };
    const response = await controller.findAll(req);

    expect(service.findAll).toHaveBeenCalledWith('user1');
    expect(response).toEqual(result);
  });

  it('should return one question', async () => {
    const result = { id: 'q1', question: 'Test?' };
    mockQuestionService.findOne.mockResolvedValue(result);

    const response = await controller.findOne('q1');

    expect(service.findOne).toHaveBeenCalledWith('q1');
    expect(response).toEqual(result);
  });

  it('should update a question', async () => {
    const dto: UpdateQuestionDto = { question: 'Updated?', user_id: 'user1',status: QuestionStatus.PENDING, created_at: new Date() };
    const result = { id: 'q1', ...dto };

    mockQuestionService.update.mockResolvedValue(result);

    const response = await controller.update('q1', dto);

    expect(service.update).toHaveBeenCalledWith('q1', dto);
    expect(response).toEqual(result);
  });

  it('should delete a question', async () => {
    const result = { affected: 1 };
    mockQuestionService.delete.mockResolvedValue(result);

    const response = await controller.delete('q1');

    expect(service.delete).toHaveBeenCalledWith('q1');
    expect(response).toEqual(result);
  });
});
