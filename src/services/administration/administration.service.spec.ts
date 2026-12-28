import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';

import { UsersRepository } from '../../repositories/users.repository.js';
import { MetasRepository } from '../../repositories/metas.repository.js';
import { AportesRepository } from '../../repositories/aportes.repository.js';
import { AdministrationService } from './administration.service.js';

describe('AdministrationService', () => {
  let service: AdministrationService;
  let usersRepository: UsersRepository;

  beforeEach(() => {
    usersRepository = new UsersRepository();

    service = new AdministrationService(
      usersRepository,
      new MetasRepository(),
      new AportesRepository(),
    );
  });

  it('debe bloquear un usuario existente', () => {
    const user = usersRepository.create({
      name: 'Ana',
      lastName: 'Ruiz',
      identificationNumber: '1234567890',
      email: 'ana@example.com',
      password: 'password123',
    });

    const resultado = service.blockUser(String(user.id));

    expect(resultado.blocked).toBe(true);
    expect(resultado).not.toHaveProperty('password');
  });

  it('debe impedir bloquear nuevamente a un usuario bloqueado', () => {
    const user = usersRepository.create({
      name: 'Ana',
      lastName: 'Ruiz',
      identificationNumber: '1234567890',
      email: 'ana@example.com',
      password: 'password123',
    });

    service.blockUser(String(user.id));

    expect(() => service.blockUser(String(user.id))).toThrow(
      BadRequestException,
    );
  });

  it('debe permitir desbloquear un usuario', () => {
    const user = usersRepository.create({
      name: 'Luis',
      lastName: 'Vera',
      identificationNumber: '0987654321',
      email: 'luis@example.com',
      password: 'password123',
    });

    service.blockUser(String(user.id));
    const resultado = service.unblockUser(String(user.id));

    expect(resultado.blocked).toBe(false);
    expect(resultado).not.toHaveProperty('password');
  });

  it('debe devolver un error si el usuario no existe', () => {
    expect(() => service.blockUser('999')).toThrow(NotFoundException);
  });
  
  it('debe impedir desbloquear un usuario que ya está activo', () => {
    const user = usersRepository.create({
      name: 'Luis',
      lastName: 'Vera',
      identificationNumber: '0987654321',
      email: 'luis@example.com',
      password: 'password123',
    });

    expect(() => service.unblockUser(String(user.id))).toThrow(
      BadRequestException,
    );
  });

  it('debe consultar las métricas generales del sistema', () => {
    const metricas = service.getMetrics();

    expect(metricas.usuarios.total).toBe(0);
    expect(metricas.metas.total).toBe(0);
    expect(metricas.aportes.total).toBe(0);
  });
});
