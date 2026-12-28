import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { UsersRepository } from '../../repositories/users.repository.js';
import { MetasRepository } from '../../repositories/metas.repository.js';
import { AportesRepository } from '../../repositories/aportes.repository.js';
import { Role } from '../../entities/users.entity.js';

@Injectable()
export class AdministrationService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly metasRepository: MetasRepository,
        private readonly aportesRepository: AportesRepository,
    ) {}

    blockUser(id: string) {
        const user = this.usersRepository.findById(id);

        if (!user) {
            throw new NotFoundException('El usuario no existe');
        }

        if (user.blocked) {
            throw new BadRequestException('El usuario ya está bloqueado');
        }

        const updatedUser = this.usersRepository.blockUser(user);
        const { password, ...userResponse } = updatedUser;

        return userResponse;
    }

    unblockUser(id: string) {
        const user = this.usersRepository.findById(id);

        if (!user) {
            throw new NotFoundException('El usuario no existe');
        }

        if (!user.blocked) {
            throw new BadRequestException('El usuario no está bloqueado');
        }

        const updatedUser = this.usersRepository.unblockUser(user);
        const { password, ...userResponse } = updatedUser;

        return userResponse;
    }

    getMetrics() {
        const users = this.usersRepository.findAll();
        const metas = this.metasRepository.findAll();
        const aportes = this.aportesRepository.findAll();

        return {
            usuarios: {
                total: users.length,
                activos: users.filter(user => !user.blocked).length,
                bloqueados: users.filter(user => user.blocked).length,
                administradores: users.filter(user => user.role === Role.ADMIN).length,
            },
            metas: {
                total: metas.length,
                borrador: metas.filter(meta => meta.estado === 'BORRADOR').length,
                abiertas: metas.filter(meta => meta.estado === 'ABIERTA').length,
                cerradas: metas.filter(meta => meta.estado === 'CERRADA').length,
                completadas: metas.filter(meta => meta.estado === 'COMPLETADA').length,
                canceladas: metas.filter(meta => meta.estado === 'CANCELADA').length,
            },
            aportes: {
                total: aportes.length,
                enRevision: aportes.filter(aporte => aporte.estado === 'EN_REVISION').length,
                aprobados: aportes.filter(aporte => aporte.estado === 'APROBADO').length,
                rechazados: aportes.filter(aporte => aporte.estado === 'RECHAZADO').length,
            },
        };
    }
}
