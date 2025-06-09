import { PartialType } from '@nestjs/swagger';
import { QuestionStatus } from '../entities/question.entity';
import { CreateQuestionDto } from './create-question.dto';

export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {
    status: QuestionStatus;
    answer?: string | null;
    category?: string | null;
    direction?: string | null;
    created_at: Date;
}
