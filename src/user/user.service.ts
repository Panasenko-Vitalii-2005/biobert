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

    async findUser(email: string) {
        return this.userRepo.findOne({where:{ email }});
    }

}
