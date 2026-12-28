import { beforeEach, describe, expect, it } from 'vitest';
import type { RegisterDto } from '../dtos/auth/register.dto.js';
import { FriendsRepository } from '../repositories/friends.repository.js';
import { NotificationsRepository } from '../repositories/notifications.repository.js';
import { UsersRepository } from '../repositories/users.repository.js';
import { FriendsService } from './friends.service.js';
import { NotificationsService } from './notifications.service.js';

describe('FriendsService', () => {
  let service: FriendsService;
  const datos = { solicitanteId: '1', receptorId: '2' };

  beforeEach(() => {
    const users = new UsersRepository();
    users.create({ email: 'ana@test.com' } as RegisterDto);
    users.create({ email: 'luis@test.com' } as RegisterDto);
    service = new FriendsService(
      new FriendsRepository(),
      users,
      new NotificationsService(new NotificationsRepository()),
    );
  });

  it('debe enviar y aceptar una solicitud', () => {
    const solicitud = service.sendRequest(datos);
    expect(service.listPending('2')).toHaveLength(1);

    service.accept(solicitud.id, '2');
    expect(service.listFriends('1')).toEqual(['2']);
    expect(service.listFriends('2')).toEqual(['1']);
  });

  it('solo quien recibe puede responder', () => {
    const solicitud = service.sendRequest(datos);
    expect(() => service.accept(solicitud.id, '1')).toThrow(
      'Solo quien recibió la solicitud puede responderla',
    );
  });

  it('debe rechazar una solicitud', () => {
    const solicitud = service.sendRequest(datos);
    expect(service.reject(solicitud.id, '2').estado).toBe('RECHAZADA');
    expect(service.listFriends('1')).toEqual([]);
  });

  it('no permite duplicadas ni enviarse a uno mismo', () => {
    service.sendRequest(datos);
    expect(() => service.sendRequest(datos)).toThrow('Ya existe');
    expect(() =>
      service.sendRequest({ solicitanteId: '1', receptorId: '1' }),
    ).toThrow('ti mismo');
  });
});