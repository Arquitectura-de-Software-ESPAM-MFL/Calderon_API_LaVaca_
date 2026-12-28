import { Injectable } from '@nestjs/common';
import { UsersEntity } from '../entities/users.entity.js';
import { UsersRepository } from '../repositories/users.repository.js';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    getAllUsers() {
        return this.usersRepository.findAll().map(user => this.toResponse(user));
    }

    getUserByEmail(email: string) {
        const user = this.usersRepository.findByEmail(email);
        return user && this.toResponse(user);
    }

    private toResponse({ password, ...user }: UsersEntity) {
        return user;
    }
}