import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
	constructor(
		@InjectRepository(User)
		private userRepo: Repository<User>,
	){}
  
	async createUser(createUserDto: CreateUserDto) {
		const user = this.userRepo.create(createUserDto);
		user.id = uuidv4();
		return await this.userRepo.save(user);
	}	

	async markEmailVerified(userId: string) {
		this.updateUser(userId, { verified: true });
	}

	async updateUser(userId: string, user: Partial<User>) {
		return await this.userRepo.update(userId, {...user});
	}

	async findUser(email: string) {
		return this.userRepo.findOne({where:{ email }});
	}

	async findUserByGoogleId(google_id: string) {
		return this.userRepo.findOne({where:{ google_id }});
	}

	async findUserByTelegramId(telegram_id: string) {
		return this.userRepo.findOne({where:{ telegram_id }});
	}
}
