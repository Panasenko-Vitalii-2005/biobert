import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from 'src/redis/redis.module';
import { SocketModule } from 'src/socket/socket.module';
import { Question } from './entities/question.entity';
import { QuestionQueueService } from './question-queue.service';
import { QuestionController } from './question.controller';
import { QuestionGateway } from './question.gateway';
import { QuestionService } from './question.service';

@Module({
  imports:[
    TypeOrmModule.forFeature([Question]),
    RedisModule,
    HttpModule,
    SocketModule,
  ],
  controllers: [QuestionController],
  providers: [
    QuestionQueueService,
    QuestionService,
    QuestionGateway
  ],
})
export class QuestionModule {}
