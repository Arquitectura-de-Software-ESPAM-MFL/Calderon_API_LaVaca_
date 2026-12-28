export type MetaMoneda = 'USD' | 'EUR' | 'MXN' | 'COP';
export type MetaEstado =
  | 'BORRADOR'
  | 'ABIERTA'
  | 'CERRADA'
  | 'COMPLETADA'
  | 'CANCELADA';

export interface Meta {
  id: string;
  creadorId: string;
  nombre: string;
  descripcion?: string;
  imagenes: string[];
  montoMeta: number;
  moneda: MetaMoneda;
  fechaLimite: string; // YYYY-MM-DD
  participantes: string[]; // IDs de usuarios invitados/participantes
  estado: MetaEstado;
  createdAt: string;
  updatedAt: string;
}