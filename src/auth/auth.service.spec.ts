import { HttpException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { MailService } from '../mail/mail.service';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';
import { GoogleDto } from './dto/google.dto';
import { TelegramDto } from './dto/telegram.dto';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let mailService: MailService;
  let userService: UserService;

  const userMock = {
    id: '123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user',
    verified: true,
    createdAt: new Date(),
    password: 'test',
  }

  const verificationMock = {
    id: '1',
    user_id: '123',
    user: userMock,
    createdAt: new Date(),
    expiresAt: new Date((new Date()).getTime() + 10 * 60 * 60 * 1000)
  }

  const mockUserService = {
    findUser: jest.fn().mockReturnValue(null),
    createUser: jest.fn().mockReturnValue(userMock),
    updateUser: jest.fn().mockReturnValue(userMock),
    findUserByGoogleId: jest.fn().mockReturnValue(userMock),
    findUserByTelegramId: jest.fn().mockReturnValue(userMock),
    markEmailVerified: jest.fn().mockReturnValue(null)
  }

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mocked-jwt-token'),
    verify: jest.fn().mockReturnValue({ userId: '123', email: 'test@example.com', name: 'Test User' }),
  };

  const mockMailService = {
    createVerificationEmail: jest.fn().mockReturnValue(verificationMock),
    sendVerificationEmail: jest.fn().mockReturnValue(null),
  };

  process.env.SELF_HOST = '127.0.0.1'

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        }
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
    mailService = module.get<MailService>(MailService);
    userService = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('hashPassword should call bycrypt.hash', async () => {
    await service.hashPassword('test');

    expect(service.hashPassword).toBeDefined();
    expect(bcrypt.hash).toHaveBeenCalledWith('test', expect.any(Number));
  });


  it('signupUserPassword should return message after user creation', async () => {
    const user = { email: 'test@example.com', name: 'Test User', password: 'test' };
    const result = await service.signupUserPassword(user);

    expect(result).toEqual({
      message: "Account created. Please check your email to activate your account.",
      email: 'test@example.com',
      status: 'pending_activation'
    });
    expect(mockUserService.createUser).toHaveBeenCalledWith(user);
  });

  it('signupUserPassword should throw CONFLICT User already exists', async () => {
    const user = { email: 'test@example.com', name: 'Test User', password: 'test' };
    (mockUserService.findUser as jest.Mock).mockResolvedValueOnce(userMock);

    await expect(service.signupUserPassword(user)).rejects.toThrow("User already exists");
    expect(mockUserService.findUser).toHaveBeenCalledWith(user.email);
  });

  it('loginUserPassword should create JWT token', async () => {
    const user = { email: 'test@example.com', password: 'test' };
    (mockUserService.findUser as jest.Mock).mockResolvedValueOnce(userMock);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await service.loginUserPassword(user);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: 'test@example.com', name: 'Test User', sub: '123' }
    );
    expect(mockUserService.findUser).toHaveBeenCalledWith(user.email);
    expect(bcrypt.compare).toHaveBeenCalledWith(user.password, userMock.password);
  });

  it('loginUserPassword should throw UNAUTHORIZED User not found', async () => {
    const user = { email: 'test@example.com', password: 'test' };
    await expect(service.loginUserPassword(user)).rejects.toThrow(HttpException);
  });

  it('loginUserPassword should throw UNAUTHORIZED Invalid password', async () => {
    const user = { email: 'test@example.com', password: 'wrong-password' };
    (mockUserService.findUser as jest.Mock).mockResolvedValueOnce(userMock);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(service.loginUserPassword(user)).rejects.toThrow(HttpException);
    expect(bcrypt.compare).toHaveBeenCalledWith(user.password, userMock.password);
  });

  it('getOrCreateUserGoogle should create JWT token', async () => {
    const user = { email: 'test@example.com', name: 'Test User', id: '1' } as GoogleDto;
    const result = await service.getOrCreateUserGoogle(user);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: 'test@example.com', name: 'Test User', sub: '123' }
    );
  });

  it('getOrCreateUserGoogle should create User and JWT token', async () => {
    (mockUserService.findUserByGoogleId as jest.Mock).mockReturnValueOnce(null);
    const googleDto = { email: 'test@example.com', name: 'Test User', id: '1' } as GoogleDto;
    const result = await service.getOrCreateUserGoogle(googleDto);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(userService.createUser).toHaveBeenCalledWith(
      {
        google_id: googleDto.id,
        email: googleDto.email,
        name: googleDto.name,
        verified: true
      }
    );
  });

  it('getOrCreateUserTelegram should create JWT token', async () => {
    (mockUserService.findUserByTelegramId as jest.Mock).mockReturnValueOnce(null);
    const telegramDto = { telegram_username: 'Telegram User', telegram_user_id: '123'} as TelegramDto;
    const result = await service.getOrCreateUserTelegram(telegramDto);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(userService.createUser).toHaveBeenCalledWith({
      telegram_id: telegramDto.telegram_user_id,
      name: telegramDto.telegram_username,
      verified: true
    });
  });

  it('getOrCreateUserTelegram should create User and JWT token', async () => {
    const telegram_user = { telegram_username: 'Telegram User', telegram_user_id: '123'} as TelegramDto;
    const result = await service.getOrCreateUserTelegram(telegram_user);

    expect(result).toEqual({"access_token": "mocked-jwt-token", "token_type": "bearer"});
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: 'test@example.com', name: 'Test User', sub: '123' }
    );
  });

  it('verify should parse info from JWT token', async () => {
    const token = 'mocked-jwt-token'
    const result = await service.verify(token);

    expect(result).toEqual({ userId: "123", email: 'test@example.com', name: 'Test User' });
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

  it('sendVerificationLink should send verification link', async () => {
    const user = { id: '123', email: 'test@gmail.com', name: 'Test User' };
    const result = await service.sendVerificationLink(user);

    expect(mailService.createVerificationEmail).toHaveBeenCalledWith(user);
    expect(userService.updateUser).toHaveBeenCalledWith(user.id, { emailVerification: verificationMock });
    expect(jwtService.sign).toHaveBeenCalledWith({ userId: user.id, emailVerificationId: verificationMock.id }, { expiresIn: '10h' });
    expect(mailService.sendVerificationEmail).toHaveBeenCalledWith(
      user.email, 
      `http://${process.env.SELF_HOST}/auth/verify-email?token=mocked-jwt-token`
    );
  });

  it('verifyEmailVerification should verify and redirect', async () => {
    const token = 'mocked-jwt-token';
    const result = await service.verifyEmailVerification(token);

    expect(jwtService.verify).toHaveBeenCalledWith(token);
    expect(userService.markEmailVerified).toHaveBeenCalledWith(verificationMock.user_id);
    expect(result).toEqual({ url: `http://${process.env.SELF_HOST}/`, statusCode: 302 });
  });

  it('verifyEmailVerification should throw UnauthorizedException Invalid or expired token', async () => {
    const token = 'invalid-jwt-token';
    (jwtService.verify as jest.Mock).mockImplementationOnce(() => {
      throw new Error('Invalid or expired token');
    });
    await expect(service.verifyEmailVerification(token)).rejects.toThrow("Invalid or expired token");
    expect(jwtService.verify).toHaveBeenCalledWith(token);
  });
});
