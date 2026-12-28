import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { LoginDto } from '../dtos/auth/login.dto.js';
import { RegisterDto } from '../dtos/auth/register.dto.js';
import { UpdateProfileDto } from '../dtos/auth/update-profile.dto.js';
import { UsersEntity } from '../entities/users.entity.js';
import { UsersRepository } from '../repositories/users.repository.js';
@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
    constructor(private readonly usersRepository: UsersRepository) {}
    register(registerDto: RegisterDto) {
        const { name, lastName, identificationNumber, email, password } = registerDto;
        if (!name || !lastName || !identificationNumber || !email || !password) {
            throw new BadRequestException('Faltan campos obligatorios');
        }
        if (this.usersRepository.findByEmail(email)) {
            throw new BadRequestException('El registro no pudo ser completado, el email ya esta en uso');
        }
        if (password.length < 8) {
            throw new BadRequestException('La contraseña debe tener al menos 8 caracteres');
        }
        const user = this.usersRepository.create({ ...registerDto, password: this.hash(password) });
        return this.toResponse(user);
    }
    login(loginDto: LoginDto) {
        const user = this.findActiveUser(loginDto.email);
        if (!loginDto.password || !this.matches(loginDto.password, user.password)) {
            throw new BadRequestException('La contraseña es incorrecta');
        }
        return this.toResponse(user);
    }
    resetPassword(email: string) {
        const user = this.findActiveUser(email);
        const temporary = randomBytes(9).toString('base64url');
        this.usersRepository.updatePassword(user, this.hash(temporary));
        // Simula el envio por correo: solo se ve en la consola del servidor
        this.logger.log(`Contraseña temporal para ${user.email}: ${temporary}`);
        return { message: 'Se envio una contraseña temporal al correo' };
    }

    updateProfile(id: string, data: UpdateProfileDto) {
        const user = this.usersRepository.findById(id);
        if (!user) {
            throw new BadRequestException('El usuario no existe');
        }
        if (user.blocked) {
            throw new BadRequestException('El usuario esta bloqueado');
        }
        const owner = data.email && this.usersRepository.findByEmail(data.email);
        if (owner && owner.id !== user.id) {
            throw new BadRequestException('El email ya esta en uso');
        }
        this.usersRepository.updateProfile(user, data);
        return this.toResponse(user);
    }
    private findActiveUser(email: string) {
        const user = this.usersRepository.findByEmail(email);
        if (!user) {
            throw new BadRequestException('El usuario no existe');
        }
        if (user.blocked) {
            throw new BadRequestException('El usuario esta bloqueado');
        }
        return user;
    }
    private hash(password: string) {
        const salt = randomBytes(16).toString('hex');
        return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
    }
    private matches(password: string, stored: string) {
        const [salt, hash] = stored.split(':');
        return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 64));
    }
    private toResponse({ password, ...user }: UsersEntity) {
        return user;
    }
}