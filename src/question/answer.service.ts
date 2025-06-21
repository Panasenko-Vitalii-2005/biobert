import { Injectable } from '@nestjs/common';
import { SocketGateway } from '../socket/socket.gateway';
import { AnswerQuestionDto } from './dto/create-question.dto';
import { QuestionStatus } from './entities/question.entity';
import { QuestionService } from './question.service';

@Injectable()
export class AnswerService {
  constructor(
    private questionService: QuestionService,
    private readonly appGateway: SocketGateway,
  ) {}

  /**
   * Handles an answer to a question.
   * Updates the question with the provided answer data and, if complete, marks it as DONE
   * and emits the result to the user via WebSocket.
   *
   * @param answerDto - Data containing the question ID and updated fields (answer, category, direction)
   * @returns Promise<void>
   */
  async answer(answerDto: AnswerQuestionDto) {
    const question = await this.questionService.findOne(answerDto.id);
    const { secret, ...answer } = answerDto;

    const updated_question = {
        ...question!,
        ...answer,
    }

    const isDone = updated_question.answer && updated_question.category && updated_question.direction;
    if(isDone) updated_question.status = QuestionStatus.DONE;

    await this.questionService.update(updated_question.id, updated_question);

    if(isDone) {
        this.appGateway.emitToUser(updated_question.user_id, 'answer', JSON.stringify(updated_question));
        console.log(`Done with question: ${updated_question.id}`);
    }
  }
}
