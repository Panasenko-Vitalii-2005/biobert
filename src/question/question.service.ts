import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from '../redis/redis.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Question, QuestionStatus } from './entities/question.entity';

@Injectable()
export class QuestionService {
  constructor(
    private redisService: RedisService,
    @InjectRepository(Question)
    private questionRepo: Repository<Question>,
  ) {}

  /**
   * Creates a new question and starts background processing.
   * @param createQuestionDto - DTO containing question data
   * @returns The created question object
   */
  async create(createQuestionDto: CreateQuestionDto) {
    const id = uuidv4();

    const question = {
      id,
      question: createQuestionDto.question,
      user_id: createQuestionDto.user_id,
      status: QuestionStatus.PENDING,
      created_at: new Date(),
    };

    const created_question = this.questionRepo.create(question);
    await this.questionRepo.save(created_question);

    await this.handleQuestion(question);

    return question;
  }

   /**
   * Processes the question by updating status and pushing to Redis queues.
   * @param question - The question to handle
   */
  private async handleQuestion(question: Question): Promise<void> {
    console.log(`Processing question from ${question.user_id}: ${question.question}`);

    question.status = QuestionStatus.PROCESSING;
    await this.update(question.id, question);

    //Add question to queues 
    await this.redisService.push('gpt_queue', question);
    await this.redisService.push('bert_queue', question);

    console.log(`Done with question: ${question.id}`);
  }

   /**
   * Returns all questions for a given user.
   * @param user_id - ID of the user
   * @returns Array of questions
   */
  async findAll(user_id: string) {
    return await this.questionRepo.find({where:{user_id}});
  }

  /**
   * Returns a single question by ID, using Redis cache.
   * @param id - ID of the question
   * @returns The question entity
   */
  async findOne(id: string) {
    return await this.redisService.getOrSet(id, 3600, () =>
      this.questionRepo.findOne({ where: { id } }),
    );
  }

  /**
   * Updates a question both in cache and database.
   * @param id - ID of the question
   * @param updateQuestionDto - DTO with updated fields
   * @returns Updated question
   */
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

  /**
   * Deletes a question from both database and cache.
   * @param id - ID of the question
   * @returns void
   */
  async delete(id: string) {
    return await this.redisService.remove(id, () => 
      this.questionRepo.delete(id)
    );
  }
}
