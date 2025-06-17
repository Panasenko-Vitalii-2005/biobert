import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EmailVerification } from '../../mail/entities/email-verification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ nullable: true, default: null })
  password: string;

  @Column({ default: 'user' })
  role: string;

  @Column({ default: false })
  verified: boolean;

  @CreateDateColumn({ name: 'created_at', default: new Date() })
  createdAt: Date;

  @OneToOne(() => EmailVerification, (ev) => ev.user, { nullable: true, cascade: true })
  @JoinColumn()
  emailVerification: EmailVerification | null;
}
