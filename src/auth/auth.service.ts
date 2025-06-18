import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { MailService } from '../mail/mail.service';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { GoogleDto } from './dto/google.dto';
import { LoginDto } from './dto/login.dto';
import { SignUpDto } from './dto/sign-up.dto';
import { TelegramDto } from './dto/telegram.dto';


@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly mailService: MailService,
  ) {}

  async hashPassword(plainPassword: string): Promise<string>  {
    const saltRounds = 10;
    return await bcrypt.hash(plainPassword, saltRounds);
  };

  async getOrCreateUserPassword(dto: SignUpDto | LoginDto) {
    const db_user = await this.userService.findUser(dto.email);
    if (db_user != null) {
      if(await bcrypt.compare(dto.password!, db_user.password))
      {
        return await this.generateToken(db_user);
      }
    } else {
      dto.password = await this.hashPassword(dto.password!);
      const user = await this.userService.createUser(dto as SignUpDto);

      this.sendVerificationLink(user);

      return {
        message: 'Account created. Please check your email to activate your account.',
        email: user.email,
        status: 'pending_activation',
      };
    }
  }

  async sendVerificationLink (user: Partial<User>) {
    const verification = await this.mailService.createVerificationEmail(user);
    await this.userService.updateUser(user?.id!, { emailVerification: verification});

    const token = this.jwtService.sign({ userId: user.id, emailVerificationId: verification.id }, { expiresIn: '10h' });

    await this.mailService.sendVerificationEmail(
      user?.email!, 
      `http://${process.env.SELF_HOST}/auth/verify-email?token=${token}`
    );
  }

  async verifyEmailVerification (token: string) {
    try {
      const payload = this.jwtService.verify(token);
      await this.userService.markEmailVerified(payload.userId);
    }
    catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    } 
    finally {
      return { url: `http://${process.env.SELF_HOST}/`, statusCode: 302 };
    }
  }

  async getOrCreateUserGoogle(googleDto: GoogleDto) {
    const db_user = await this.userService.findUserByGoogleId(googleDto.id);
    if (db_user != null) {
      return await this.generateToken(db_user);
    } else {
      const user = await this.userService.createUser({
        google_id: googleDto.id,
        email: googleDto.email,
        name: googleDto.name,
        verified: true
      });
      return await this.generateToken(user);
    }
  }

  async getOrCreateUserTelegram(telegramDto: TelegramDto) {
    const db_user = await this.userService.findUserByTelegramId(telegramDto.telegram_user_id);
    if (db_user != null) {
      return await this.generateToken(db_user);
    } else {
      const user = await this.userService.createUser({
        telegram_id: telegramDto.telegram_user_id,
        name: telegramDto.telegram_username,
        verified: true
      });
      return await this.generateToken(user);
    }
  }

  private async generateToken(user: any) {
    const payload = process.env.NODE_ENV === 'debug' ? 
      { email: user.email, name: user.name, sub: uuidv4()}
      : { email: user.email, name: user.name, sub: user.id }

    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'bearer',
    };
  }

  async verify(token: string) {
    try {
        return this.jwtService.verify(token);
    } catch (err) {
        throw new HttpException(err.message, HttpStatus.UNAUTHORIZED);
    }
  }

  verifyTelegramHash(telegram_user_id: string, telegram_username: string, hash: string): boolean {
    const secret = crypto
      .createHash('sha256')
      .update(process.env.TG_BOT_SECRET!)
      .digest();

    const dataCheckString = `telegram_user_id=${telegram_user_id}\ntelegram_username=${telegram_username}`;

    const computedHash = crypto
      .createHmac('sha256', secret)
      .update(dataCheckString)
      .digest('hex');

    return computedHash === hash;
  }
}
