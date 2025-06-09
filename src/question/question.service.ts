import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from '../redis/redis.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Question, QuestionStatus } from './entities/question.entity';
import { QuestionQueueService } from './question-queue.service';

@Injectable()
export class QuestionService {
  constructor(
    private redisService: RedisService,
    @Inject(forwardRef(() => QuestionQueueService))
    private questionQueue: QuestionQueueService,
    @InjectRepository(Question)
    private questionRepo: Repository<Question>,
  ) {}

  async create(createQuestionDto: CreateQuestionDto) {
    const id = uuidv4();

    const question = {
      id,
      question: createQuestionDto.question,
      user_id: createQuestionDto.user_id,
      status: QuestionStatus.PENDING,
      created_at: new Date(),
    };

    // 'Pass to queueService'
    // Temporary:
    const created_question = this.questionRepo.create(question);
    await this.questionRepo.save(created_question);
    //return await this.findOne(id);

    this.questionQueue.enqueue(question);

    return question;
  }

  async findAll(user_id: string) {
    return await this.questionRepo.find({where:{user_id}});
  }

  async findOne(id: string) {
    return await this.redisService.getOrSet(id, 3600, () =>
      this.questionRepo.findOne({ where: { id } }),
    );
  }

  async update(id: string, updateQuestionDto: UpdateQuestionDto) {
    const question = {
      id,
      question: updateQuestionDto.question!,
      user_id: updateQuestionDto.user_id!,
      ...updateQuestionDto
    }
      return await this.redisService.update<Question>(id, question, 3600, async () => {
        await this.questionRepo.update({ id }, updateQuestionDto);
        return this.questionRepo.findOne({ where: { id } });
    });
  }

  async delete(id: string) {
    return await this.redisService.remove(id, () => 
      this.questionRepo.delete({id})
    );
  }
}
