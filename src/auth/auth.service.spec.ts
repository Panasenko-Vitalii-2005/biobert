import { HttpException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail/mail.service';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mocked-jwt-token'),
            verify: jest.fn().mockReturnValue({ email: 'test@example.com', name: 'Test User' }),
          },
        },
        {
          provide: UserService,
          useValue: {
            findUser: jest.fn().mockReturnValue(null),
            createUser: jest.fn().mockReturnValue(userMock),
            updateUser: jest.fn().mockReturnValue(userMock),
            findUserByGoogleId: jest.fn().mockReturnValue(userMock),
            findUserByTelegramId: jest.fn().mockReturnValue(userMock)
          }
        },
        {
          provide: MailService,
          useValue: {
            createVerificationEmail: jest.fn().mockReturnValue(verificationMock),
            sendVerificationEmail: jest.fn().mockReturnValue(null)
          }
        }
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getOrCreateUserPassword should return message after user creation', async () => {
    const user = { email: 'test@example.com', name: 'Test User', password: 'test' };
    const result = await service.getOrCreateUserPassword(user);

    expect(result).toEqual({
      message: "Account created. Please check your email to activate your account.",
      email: 'test@example.com',
      status: 'pending_activation'
    });
  });

  it('getOrCreateUserGoogle should create JWT token', async () => {
    const user = { email: 'test@example.com', name: 'Test User', id: '1' };
    const result = await service.getOrCreateUserGoogle(user);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: 'test@example.com', name: 'Test User', sub: '123' }
    );
  });

  it('getOrCreateUserTelegram should create JWT token', async () => {
    const telegram_user = { telegram_username: 'Telegram User', telegram_user_id: '123'};
    const result = await service.getOrCreateUserTelegram(telegram_user);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: 'test@example.com', name: 'Test User', sub: '123' }
    );
  });

  it('verify should parse info from JWT token', async () => {
    const token = 'mocked-jwt-token'
    const result = await service.verify(token);

    expect(result).toEqual({ email: 'test@example.com', name: 'Test User' });
    expect(jwtService.verify).toHaveBeenCalledWith(
      'mocked-jwt-token'
    );
  });

  it('verify should throw UNAUTHORIZED HttpException', async () => {
    const token = 'mocked-jwt-token';

    (jwtService.verify as jest.Mock).mockImplementationOnce(() => {
      throw new Error('Invalid token');
    });

    await expect(service.verify(token)).rejects.toThrow(HttpException)
  });

});
