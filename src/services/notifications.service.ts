import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateNotificationDto } from '../dtos/notifications/create-notification.dto.js';
import type {
  Notification,
  NotificationTipo,
} from '../entities/notifications.entity.js';
import { NotificationsRepository } from '../repositories/notifications.repository.js';

const TIPOS_VALIDOS: NotificationTipo[] = [
  'SOLICITUD',
  'INVITACION',
  'APORTE',
  'META_ALCANZADA',
];

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  send(dto: CreateNotificationDto): Notification {
    const destinatarioId = String(dto.destinatarioId ?? '').trim();

    if (!destinatarioId) {
      throw new BadRequestException('El destinatario es obligatorio');
    }
    if (!TIPOS_VALIDOS.includes(dto.tipo)) {
      throw new BadRequestException('Tipo de notificación inválido');
    }
    if (!dto.mensaje?.trim()) {
      throw new BadRequestException('El mensaje es obligatorio');
    }

    const now = new Date().toISOString();
    return this.notificationsRepository.save({
      id: randomUUID(),
      destinatarioId,
      tipo: dto.tipo,
      mensaje: dto.mensaje.trim(),
      estado: 'NO_LEIDA',
      createdAt: now,
      updatedAt: now,
    });
  }

  listByUsuario(usuarioId: string): Notification[] {
    return this.notificationsRepository.findByDestinatario(usuarioId);
  }

  markAsRead(id: string, usuarioId: string): Notification {
    const notification = this.notificationsRepository.findById(id);
    if (!notification) {
      throw new NotFoundException('Notificación no encontrada');
    }
    if (notification.destinatarioId !== usuarioId) {
      throw new ForbiddenException('Solo el destinatario puede marcarla como leída');
    }

    return this.notificationsRepository.save({
      ...notification,
      estado: 'LEIDA',
      updatedAt: new Date().toISOString(),
    });
  }
}