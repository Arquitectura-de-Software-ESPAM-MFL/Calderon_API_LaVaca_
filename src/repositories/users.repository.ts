import { Injectable } from '@nestjs/common';
import { RegisterDto } from '../dtos/auth/register.dto.js';
import { Role, UsersEntity } from '../entities/users.entity.js';
import { UpdateProfileDto } from '../dtos/auth/update-profile.dto.js';
@Injectable()
export class UsersRepository {
    private users: UsersEntity[] = [];
    create(data: RegisterDto) {
        const user: UsersEntity = {
            id: this.users.length + 1,
            name: data.name,
            lastName: data.lastName,
            identificationNumber: data.identificationNumber,
            email: data.email,
            password: data.password,
            photoUrl: '',
            blocked: false,
            role: Role.USER,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.users.push(user);
        return user;
    }
    findAll() {
        return this.users;
    }
    findByEmail(email: string) {
        return this.users.find(user => user.email === email);
    }
    findById(id: string) {
        return this.users.find(user => String(user.id) === id);
    }
    updatePassword(user: UsersEntity, password: string) {
        user.password = password;
        user.updatedAt = new Date();
    }
    updateProfile(user: UsersEntity, data: UpdateProfileDto) {
        const { name, lastName, identificationNumber, email, photoUrl } = data;
        const changes = { name, lastName, identificationNumber, email, photoUrl };

        for (const [key, value] of Object.entries(changes)) {
            if (value !== undefined) {
                 Object.assign(user, { [key]: value });
            }
        }

        user.updatedAt = new Date();
    }
    blockUser(user: UsersEntity) {
        user.blocked = true;
        user.updatedAt = new Date();
        return user;
    }

    unblockUser(user: UsersEntity) {
        user.blocked = false;
        user.updatedAt = new Date();
        return user;
    }
}