import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HttpModule } from '@nestjs/axios';
import { AuthModule } from './auth/auth.module';
import { EmailVerification } from './mail/entities/email-verification.entity';
import { MailModule } from './mail/mail.module';
import { Question } from './question/entities/question.entity';
import { QuestionModule } from './question/question.module';
import { RedisModule } from './redis/redis.module'; // ⬅️ імпорт власного RedisModule
import { SocketModule } from './socket/socket.module';
import { User } from './user/entities/user.entity';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    // PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => { 
        return ({
        type: 'postgres',
        entities: [Question, User, EmailVerification],
        host: configService.get('POSTGRES_HOST'),
        port: configService.get<number>('POSTGRES_PORT'),
        username: configService.get('POSTGRES_USER'),
        password: configService.get('POSTGRES_PASSWORD'),
        database: configService.get('POSTGRES_DB'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') == 'debug', // ❗ не використовуй у проді
      })},
    }),

    RedisModule,
    QuestionModule,
    AuthModule,
    HttpModule,
    SocketModule,
    UserModule,
    MailModule,
  ],
  providers: [],
})
export class AppModule {}
