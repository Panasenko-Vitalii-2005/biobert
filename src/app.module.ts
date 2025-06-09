import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { ModelModule } from './model/model.module';
import { Question } from './question/entities/question.entity';
import { QuestionModule } from './question/question.module';
import { RedisModule } from './redis/redis.module'; // ⬅️ імпорт власного RedisModule

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    // PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        entities: [Question],
        host: configService.get('POSTGRES_HOST'),
        port: configService.get<number>('POSTGRES_PORT'),
        username: configService.get('POSTGRES_USER'),
        password: configService.get('POSTGRES_PASSWORD'),
        database: configService.get('POSTGRES_DB'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') == 'debug', // ❗ не використовуй у проді
      }),
    }),

    RedisModule,
    QuestionModule,
    ModelModule,
    AuthModule,
  ],
})
export class AppModule {}
