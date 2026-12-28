import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { RespondFriendRequestDto } from '../dtos/friends/respond-friend-request.dto.js';
import { SendFriendRequestDto } from '../dtos/friends/send-friend-request.dto.js';
import { FriendsService } from '../services/friends.service.js';

@Controller('friends')
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Post('solicitudes')
  sendRequest(@Body() dto: SendFriendRequestDto) {
    return this.friendsService.sendRequest(dto);
  }

  @Patch('solicitudes/:id/aceptar')
  accept(@Param('id') id: string, @Body() dto: RespondFriendRequestDto) {
    return this.friendsService.accept(id, String(dto.usuarioId));
  }

  @Patch('solicitudes/:id/rechazar')
  reject(@Param('id') id: string, @Body() dto: RespondFriendRequestDto) {
    return this.friendsService.reject(id, String(dto.usuarioId));
  }

  @Get(':usuarioId/solicitudes')
  listPending(@Param('usuarioId') usuarioId: string) {
    return this.friendsService.listPending(usuarioId);
  }

  @Get(':usuarioId')
  listFriends(@Param('usuarioId') usuarioId: string) {
    return this.friendsService.listFriends(usuarioId);
  }
}