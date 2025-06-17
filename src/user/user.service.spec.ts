import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  const mockFullUser = {
    id: "123",
    email: "test@example.com",
    name: "Test User",
    password: null,
    role: "user",
    verified: true,
    createdAt: "2025-06-12T23:18:05.091Z",
    emailVerification: null 
  };

  const mockUserRepository = {
    create: jest.fn().mockReturnValue(mockFullUser),
    save: jest.fn().mockReturnValue(mockFullUser),
    findOne: jest.fn().mockReturnValue(mockFullUser),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('createUser should create user', async () => {
    const user = { email: 'test@example.com', name: 'Test User', verified: true };
    const result = await service.createUser(user);

    expect(result).toEqual(mockFullUser);
    
    expect(mockUserRepository.create).toHaveBeenCalledWith(expect.objectContaining({...user}));
    expect(mockUserRepository.save).toHaveBeenCalledWith(mockFullUser);
  });

  it('findUser should find user', async () => {
    const email = 'test@example.com';
    const result = await service.findUser(email);

    expect(result).toEqual(mockFullUser);
    
    expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where:{ email } });
  });
});
