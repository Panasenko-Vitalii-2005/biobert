import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as nodemailer from 'nodemailer';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../user/entities/user.entity';
import { EmailVerification } from './entities/email-verification.entity';

@Injectable()
export class MailService {
    constructor(
			@InjectRepository(EmailVerification)
			private emailVerificationRepo: Repository<EmailVerification>,
    ){}
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  async createVerificationEmail(user: Partial<User>): Promise<EmailVerification> {
    const createdAt = new Date();
    const verification = this.emailVerificationRepo.create({
			id: uuidv4(),
			user_id: user.id,
			user: user,
			createdAt: createdAt,
			expiresAt: new Date(createdAt.getTime() + 10 * 60 * 60 * 1000)
    });
    await this.emailVerificationRepo.save(verification);
    
    return verification;
}

  async sendVerificationEmail(email: string, verificationLink: string) {
    await this.transporter.sendMail({
      from: '"No Reply" <noreply@example.com>',
      to: email,
      subject: 'Verify your email',
      html: `
        <h3>Email Verification</h3>
        <p>Click the link to verify your email:</p>
        <a href="${verificationLink}">${verificationLink}</a>
      `,
    });
  }


}