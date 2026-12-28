import { Injectable } from '@nestjs/common';
import type { Notification } from '../entities/notifications.entity.js';

@Injectable()
export class NotificationsRepository {
  private readonly notifications = new Map<string, Notification>();

  save(notification: Notification): Notification {
    this.notifications.set(notification.id, notification);
    return notification;
  }

  findById(id: string): Notification | undefined {
    return this.notifications.get(id);
  }

  findByDestinatario(destinatarioId: string): Notification[] {
    return Array.from(this.notifications.values()).filter(
      (n) => n.destinatarioId === destinatarioId,
    );
  }
}