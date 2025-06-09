import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum QuestionStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  DONE = 'done',
  ERROR = 'error',
}

@Entity()
export class Question {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: QuestionStatus,
    default: QuestionStatus.PENDING,
  })
  status: QuestionStatus;

  @Column('text')
  question: string;

  @Column('text', { nullable: true })
  answer?: string | null;

  @Column('varchar', { nullable: true })
  category?: string | null;

  @Column('varchar', { nullable: true })
  direction?: string | null;

  @Column('uuid')
  user_id: string;

  @CreateDateColumn()
  created_at: Date;
}
