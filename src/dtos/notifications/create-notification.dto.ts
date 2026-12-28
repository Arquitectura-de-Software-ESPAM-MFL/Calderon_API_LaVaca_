import type { NotificationTipo } from '../../entities/notifications.entity.js';

export class CreateNotificationDto {
  destinatarioId!: string;
  tipo!: NotificationTipo;
  mensaje!: string;
}