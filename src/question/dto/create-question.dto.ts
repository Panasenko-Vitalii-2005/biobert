import { QuestionStatus } from "../entities/question.entity";

export class CreateQuestionDto {
    question: string;
    user_id: string;
}

export class AnswerQuestionDto {
    id: string;
    status: QuestionStatus;
    secret: string;
    answer?: string | null;
    category?: string | null;
    direction?: string | null;
}