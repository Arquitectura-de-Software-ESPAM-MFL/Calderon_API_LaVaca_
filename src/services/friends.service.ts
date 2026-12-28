import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { SendFriendRequestDto } from '../dtos/friends/send-friend-request.dto.js';
import type {
  FriendRequest,
  FriendRequestEstado,
} from '../entities/friends.entity.js';
import { FriendsRepository } from '../repositories/friends.repository.js';
import { UsersRepository } from '../repositories/users.repository.js';
import { NotificationsService } from './notifications.service.js';

@Injectable()
export class FriendsService {
  constructor(
    private readonly friendsRepository: FriendsRepository,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  sendRequest(dto: SendFriendRequestDto): FriendRequest {
    const solicitanteId = String(dto.solicitanteId ?? '');
    const receptorId = String(dto.receptorId ?? '');

    if (solicitanteId === receptorId) {
      throw new BadRequestException('No puedes enviarte una solicitud a ti mismo');
    }
    if (
      !this.usersRepository.findById(solicitanteId) ||
      !this.usersRepository.findById(receptorId)
    ) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const existe = this.friendsRepository
      .findByUsuario(solicitanteId)
      .some(
        (r) =>
          r.estado !== 'RECHAZADA' &&
          (r.solicitanteId === receptorId || r.receptorId === receptorId),
      );
    if (existe) {
      throw new BadRequestException('Ya existe una solicitud o amistad');
    }

    const now = new Date().toISOString();
    const request = this.friendsRepository.save({
      id: randomUUID(),
      solicitanteId,
      receptorId,
      estado: 'PENDIENTE',
      fechaSolicitud: now,
      updatedAt: now,
    });

    this.notificationsService.send({
      destinatarioId: receptorId,
      tipo: 'SOLICITUD',
      mensaje: 'Tienes una nueva solicitud de amistad',
    });

    return request;
  }

  accept(id: string, usuarioId: string): FriendRequest {
    return this.respond(id, usuarioId, 'ACEPTADA');
  }

  reject(id: string, usuarioId: string): FriendRequest {
    return this.respond(id, usuarioId, 'RECHAZADA');
  }

  listPending(usuarioId: string): FriendRequest[] {
    return this.friendsRepository
      .findByUsuario(usuarioId)
      .filter((r) => r.estado === 'PENDIENTE' && r.receptorId === usuarioId);
  }

  listFriends(usuarioId: string): string[] {
    return this.friendsRepository
      .findByUsuario(usuarioId)
      .filter((r) => r.estado === 'ACEPTADA')
      .map((r) =>
        r.solicitanteId === usuarioId ? r.receptorId : r.solicitanteId,
      );
  }

  private respond(
    id: string,
    usuarioId: string,
    estado: FriendRequestEstado,
  ): FriendRequest {
    const request = this.friendsRepository.findById(id);
    if (!request) {
      throw new NotFoundException('Solicitud no encontrada');
    }
    if (request.receptorId !== usuarioId) {
      throw new ForbiddenException('Solo quien recibió la solicitud puede responderla');
    }
    if (request.estado !== 'PENDIENTE') {
      throw new BadRequestException(`La solicitud ya está ${request.estado}`);
    }

    return this.friendsRepository.save({
      ...request,
      estado,
      updatedAt: new Date().toISOString(),
    });
  }
}