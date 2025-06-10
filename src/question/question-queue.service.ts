import { HttpService } from "@nestjs/axios";
import { Inject, Injectable, forwardRef } from "@nestjs/common";
import { firstValueFrom } from "rxjs";
import { SocketGateway } from "src/socket/socket.gateway";
import { Question, QuestionStatus } from "./entities/question.entity";
import { QuestionService } from "./question.service";

@Injectable()
export class QuestionQueueService {
  constructor(
    private readonly httpService: HttpService,
    private readonly appGateway: SocketGateway,
    @Inject(forwardRef(() => QuestionService))
    private readonly questionService: QuestionService,
  ) {}

  private queue: Question[] = [];
  private isProcessing = false;

  // Enqueque question to queue
  enqueue(question: Question): void {
    this.queue.push(question);
    this.processQueue();
  }

  // Take first element from queue and delete it
  dequeue(): Question | undefined {
    return this.queue.shift();
  }

  // Check first element
  peek(): Question | undefined {
    return this.queue[0];
  }

  // Is Queue Empty ?
  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  // Length of queue
  length(): number {
    return this.queue.length;
  }

  // Process queue one by one
  private async processQueue() {
    if (this.isProcessing || this.isEmpty()) return;

    this.isProcessing = true;

    while (!this.isEmpty()) {
      const question = this.dequeue();
      if (question) {
        try {
          await this.handleQuestion(question);
        } catch (error) {
          console.error('Error handling question:', error);
        }
      }
    }

    this.isProcessing = false;
  }

  // Process question
  private async handleQuestion(question: Question): Promise<void> {
    const CLASIFICATOR_HOST = process.env.CLASIFICATOR_HOST;
    const MODEL_HOST = process.env.MODEL_HOST;

    let clasificator_result;
    let gpt_result;

    console.log(`Processing question from ${question.user_id}: ${question.question}`);

    question.status = QuestionStatus.PROCESSING;
    await this.questionService.update(question.id, question);

    try {
      const clasificator_url = `http://${CLASIFICATOR_HOST}/process`;
      console.log(clasificator_url);
      clasificator_result = await firstValueFrom(this.httpService.post(clasificator_url, {
        "text": question.question
      }));

      const gpt_url = `http://${MODEL_HOST}/process`;
      console.log(gpt_url);
      gpt_result = await firstValueFrom(this.httpService.post(gpt_url, {
        "text": question.question
      }));

    } catch (e) {
      question.status = QuestionStatus.ERROR;
      await this.questionService.update(question.id, question);

      this.appGateway.emitToUser(question.user_id, 'answer', {
        success: false, 
        message: `There is a problem with your request: ${e.message}`
      })
    } finally {
      question.direction = clasificator_result.data?.direction;
      question.category = clasificator_result.data?.category;
      question.answer = gpt_result.data?.answer;

      question.status = QuestionStatus.DONE;
      console.log(question);

      await this.questionService.update(question.id, question);
      this.appGateway.emitToUser(question.user_id, 'answer', JSON.stringify(question));

      console.log(`Done with question: ${question.id}`);
    }
    // const clasificator_result = {
    //   data: {
    //     direction: "Gastroentrology",
    //     category: "Gastroentrology"
    //   }
    // }

    // const gpt_result = {
    //   data: {
    //     answer: "You need mourning",
    //   }
    // }
  }
}
