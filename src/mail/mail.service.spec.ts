import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EmailVerification } from './entities/email-verification.entity';
import { MailService } from './mail.service';

describe('MailService', () => {
  let service: MailService;

  const userMock = {
    id: '123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user',
    verified: true,
    createdAt: new Date()
  }

  const verificationMock = {
    id: '1',
    user_id: '123',
    user: userMock,
    createdAt: new Date(),
    expiresAt: new Date((new Date()).getTime() + 10 * 60 * 60 * 1000)
   }

  const mockEmailRepository = {
    create: jest.fn().mockReturnValue(verificationMock),
    save: jest.fn().mockReturnValue(verificationMock),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        {
          provide: getRepositoryToken(EmailVerification),
          useValue: mockEmailRepository,
        },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
