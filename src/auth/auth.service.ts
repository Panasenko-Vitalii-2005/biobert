import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from 'src/user/user.service';
import { v4 as uuidv4 } from 'uuid';
import { LoginDto } from './dto/login.dto';
import { SignUpDto } from './dto/sign-up.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService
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

      //await this.userService.sendVerificationEmail(user);

      return {
        message: 'Account created. Please check your email to activate your account.',
        email: user.email,
        status: 'pending_activation',
      };
    }
  }

  async getOrCreateUserSSO(signUpDto: SignUpDto) {
    const db_user = await this.userService.findUser(signUpDto.email);
    if (db_user != null) {
      return await this.generateToken(db_user);
    } else {
      const user = await this.userService.createUser({...signUpDto, verified: true});
      return await this.generateToken(user);
    }
  }

  async generateToken(user: any) {
    //USER OBJECT IS TEMPORARY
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
}
