// auth.controller.spec.ts

import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockSignUp = { 
  email: 'test@example.com', 
  name: 'Test User',
  password: 'test'
};

const mockLogin = { 
  email: 'test@example.com', 
  password: 'test'
};

const mockJwtTokenParsed = {
  access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
  token_type: 'bearer',
};

const mockVerificationToken = {
  userId: '123', 
  emailVerificationId: '1'
}

const mockAuthService = {
  generateToken: jest.fn(),
  signupUserPassword: jest.fn().mockReturnValue({
    message: "Account created. Please check your email to activate your account.",
    email: 'test@gmail.com',
    status: 'pending_activation'
  }),
  loginUserPassword: jest.fn().mockResolvedValue(mockJwtTokenParsed),
  getOrCreateUserGoogle: jest.fn().mockResolvedValue(mockJwtTokenParsed),
  getOrCreateUserTelegram: jest.fn().mockResolvedValue(mockJwtTokenParsed),
  verifyEmailVerification: jest.fn().mockResolvedValue({
    url: `http://127.0.0.1/`,
    statusCode: 302
  }),
}

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('googleAuth should exchange code from Google for token and return generated JWT', async () => {
    const mockCode = 'mock-google-code';
    const mockAccessToken = 'mock-access-token';
    const mockUser = {
      email: 'test@example.com',
      name: 'Test User',
    };

    mockedAxios.post.mockResolvedValueOnce({
      data: { access_token: mockAccessToken },
    });

    mockedAxios.get.mockResolvedValueOnce({
      data: mockUser,
    });

    const result = await controller.googleAuth(mockCode);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://oauth2.googleapis.com/token',
      expect.objectContaining({
        code: mockCode,
        grant_type: 'authorization_code',
      }),
    );

    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${mockAccessToken}`,
        },
      },
    );

    expect(authService.getOrCreateUserGoogle).toHaveBeenCalledWith({
      email: mockUser.email,
      name: mockUser.name,
    });

    expect(result).toEqual(mockJwtTokenParsed);
  });

  it('googleAuth should throw if token exchange fails', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('Token request failed'));

    await expect(controller.googleAuth('invalid-code')).rejects.toThrow('Token request failed');
  });

  it('googleAuth should throw if user info fetch fails', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: { access_token: 'some-token' },
    });
    mockedAxios.get.mockRejectedValueOnce(new Error('User info failed'));

    await expect(controller.googleAuth('valid-code')).rejects.toThrow('User info failed');
  });

  it('telegramAuth should issue token from Telegram and return generated JWT', async () => {
    const mockTelegramAuthDto = {
      telegram_username: "Telegram User",
      telegram_user_id: "123",
      hash: "none",
      secret: "secret"
    };
   
    (authService.getOrCreateUserTelegram as jest.Mock).mockResolvedValueOnce(mockJwtTokenParsed);

    const result = await controller.telegramAuth(mockTelegramAuthDto);

    expect(authService.getOrCreateUserTelegram).toHaveBeenCalledWith({
      telegram_username: "Telegram User",
      telegram_user_id: "123",
      hash: "none",
      secret: "secret"
    });

    expect(result).toEqual(mockJwtTokenParsed);
  });

  it('signup should return message', async () => {
    const result = await controller.signup(mockSignUp);

    expect(result).toEqual({
      message: "Account created. Please check your email to activate your account.",
      email: 'test@gmail.com',
      status: 'pending_activation'
    });
    expect(authService.signupUserPassword).toHaveBeenCalledWith(mockSignUp);
  });

  it('signup should throw CONFLICT User already exists', async () => {
    (mockAuthService.signupUserPassword as jest.Mock).mockImplementation(() => {
      throw new HttpException('User already exists', HttpStatus.CONFLICT);
    });
    
    await expect(controller.signup(mockSignUp)).rejects.toThrow('User already exists');
  });

  it('login should return generated JWT', async () => {
    (mockAuthService.loginUserPassword as jest.Mock).mockResolvedValueOnce(mockJwtTokenParsed);
    const result = await controller.login(mockLogin);

    expect(result).toEqual(mockJwtTokenParsed);
    expect(authService.loginUserPassword).toHaveBeenCalledWith(mockLogin);
  });

  it('login should throw UNAUTHORIZED User not found', async () => {
    (mockAuthService.loginUserPassword as jest.Mock).mockImplementation(() => {
      throw new HttpException('User not found', HttpStatus.UNAUTHORIZED);
    });
    
    await expect(controller.login(mockLogin)).rejects.toThrow('User not found');
  });

  it('login should throw UNAUTHORIZED Invalid password', async () => {
    (mockAuthService.loginUserPassword as jest.Mock).mockImplementation(() => {
      throw new HttpException('Invalid password', HttpStatus.UNAUTHORIZED);
    });
    
    await expect(controller.login(mockLogin)).rejects.toThrow('Invalid password');
  });

  it('verifyEmail should redirect on successful verification', async () => {
    const mockToken = 'valid-token';
    const result = await controller.verifyEmail(mockToken);

    expect(result).toEqual({
      url: `http://127.0.0.1/`,
      statusCode: 302
    });
    expect(authService.verifyEmailVerification).toHaveBeenCalledWith(mockToken);
  });

  it('verifyEmail should throw UnauthorizedException Invalid or expired token', async () => {
    const mockToken = 'invalid-token';
    (mockAuthService.verifyEmailVerification as jest.Mock).mockImplementation(() => {
      throw new HttpException('Invalid or expired token', HttpStatus.UNAUTHORIZED);
    });
    
    await expect(controller.verifyEmail(mockToken)).rejects.toThrow('Invalid or expired token');
    expect(authService.verifyEmailVerification).toHaveBeenCalledWith(mockToken);
  });

  it('googleAuthDev should run only in debug enviroment', async () => {
    process.env.NODE_ENV = 'debug';
    const code = 'code-from-google';
    const result = await controller.googleAuthDev(code);

    expect(result).toEqual({code});
    expect(process.env.NODE_ENV).toBe('debug');
  });

  it('googleAuthDev should not run in prod enviroment', async () => {
    process.env.NODE_ENV = 'production';
    const code = 'code-from-google';
    
    await expect(controller.googleAuthDev(code)).rejects.toThrow('Not found');
    expect(process.env.NODE_ENV).toBe('production');
  });
});
