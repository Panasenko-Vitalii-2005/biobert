import { PartialType } from '@nestjs/swagger';
import { QuestionStatus } from '../entities/question.entity';
import { CreateQuestionDto } from './create-question.dto';

export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {
    status: QuestionStatus;
    answer?: string | undefined;
    category?: string | undefined;
    direction?: string | undefined;
    created_at: Date;
}
