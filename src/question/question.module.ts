import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from 'src/redis/redis.module';
import { SocketModule } from 'src/socket/socket.module';
import { AnswerController } from './answer.controller';
import { AnswerService } from './answer.service';
import { Question } from './entities/question.entity';
import { ModelWorkerGuard } from './guards/model-worker.guard';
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
  controllers: [QuestionController, AnswerController],
  providers: [
    AnswerService,
    QuestionService,
    QuestionGateway,
    ModelWorkerGuard,
  ],
})
export class QuestionModule {}
