import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async generateToken(user: any) {
    //USER OBJECT IS TEMPORARY
    const payload = process.env.NODE_ENV === 'debug' ? 
      { email: user.email, name: user.name, sub: uuidv4()}
      : { email: user.email, name: user.name }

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
