import { Injectable } from '@nestjs/common';
import type { FriendRequest } from '../entities/friends.entity.js';

@Injectable()
export class FriendsRepository {
  private readonly requests = new Map<string, FriendRequest>();

  save(request: FriendRequest): FriendRequest {
    this.requests.set(request.id, request);
    return request;
  }

  findById(id: string): FriendRequest | undefined {
    return this.requests.get(id);
  }

  findByUsuario(usuarioId: string): FriendRequest[] {
    return Array.from(this.requests.values()).filter(
      (r) => r.solicitanteId === usuarioId || r.receptorId === usuarioId,
    );
  }
}