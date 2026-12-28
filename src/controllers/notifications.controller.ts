import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateNotificationDto } from '../dtos/notifications/create-notification.dto.js';
import { NotificationsService } from '../services/notifications.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  send(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.send(dto);
  }

  @Get('usuario/:usuarioId')
  listByUsuario(@Param('usuarioId') usuarioId: string) {
    return this.notificationsService.listByUsuario(usuarioId);
  }

  @Patch(':id/leida')
  markAsRead(@Param('id') id: string, @Body('usuarioId') usuarioId: string) {
    return this.notificationsService.markAsRead(id, String(usuarioId));
  }
}
