export type FriendRequestEstado = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';

export interface FriendRequest {
  id: string;
  solicitanteId: string; // quien envía
  receptorId: string; // quien recibe
  estado: FriendRequestEstado;
  fechaSolicitud: string;
  updatedAt: string;
}