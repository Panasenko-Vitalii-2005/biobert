import { Body, Controller, Get, HttpException, Post, Query, Redirect, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import axios from 'axios';
import { AuthService } from './auth.service';
import { GoogleDto } from './dto/google.dto';
import { LoginDto } from './dto/login.dto';
import { SignUpDto } from './dto/sign-up.dto';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { TelegramAuthGuard } from './guards/telegram-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: SignUpDto })
  @ApiResponse({ status: 201, description: 'User registered or logged in (password matched)' })
  async signup(@Body() dto: SignUpDto) {
    return await this.authService.signupUserPassword(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login existing user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Returns access token if successful' })
  async login(@Body() dto: LoginDto) {
    return await this.authService.loginUserPassword(dto);
  }

  @Get('verify-email')
  @ApiOperation({ summary: 'Verify email chalange' })
  @ApiResponse({ status: 302, description: 'Redirect to main page if successful' })
  @Redirect()
  async verifyEmail(@Query('token') token: string) {
    return await this.authService.verifyEmailVerification(token);
  }

  //ONLY IN DEV MODE
  @Get('google/callback')
  async googleAuthDev(@Query('code') code: string) {
    if (process.env.NODE_ENV !== 'debug') {
      throw new HttpException("Not found", 404);
    }

    return { code };
  }

  @Post('google')
  async googleAuth(@Body('code') code: string) {
    const client_id = process.env.GOOGLE_CLIENT_ID;
    const client_secret = process.env.GOOGLE_CLIENT_SECRET;
    const redirect_uri = process.env.GOOGLE_CALLBACK_URL;

    const tokenRes = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id,
      client_secret,
      redirect_uri,
      grant_type: 'authorization_code',
    });

    const { access_token } = tokenRes.data;

    const userInfo = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    const user = userInfo.data as GoogleDto;
    return await this.authService.getOrCreateUserGoogle(user);
  }

  @Post('telegram')
  @UseGuards(TelegramAuthGuard)
  async telegramAuth(@Body() dto: TelegramAuthDto) {
    return await this.authService.getOrCreateUserTelegram(dto);
  }
}
