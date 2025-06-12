import {
    Body,
    Controller,
    Post,
    Request,
    UseGuards
} from '@nestjs/common';
import {
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags
} from '@nestjs/swagger';
import { LocalNetworkGuard } from 'src/auth/guards/localnet.auth.guard';
import { AnswerService } from './answer.service';
import { AnswerQuestionDto } from './dto/create-question.dto';
import { Question } from './entities/question.entity';

@ApiTags('Questions')
@Controller('questions')

export class AnswerController {
  constructor(private readonly answerSerivce: AnswerService) {}

  @Post("answer")
  @UseGuards(LocalNetworkGuard)
  @ApiOperation({ summary: 'Receive an answer' })
  @ApiResponse({ status: 201, description: 'Answer accepted', type: Question })
  @ApiBody({ type: AnswerQuestionDto })
  async receive(@Body() answerDto: AnswerQuestionDto, @Request() req) {
    await this.answerSerivce.answer(answerDto);
    return "Answer accepted";
  }
}
