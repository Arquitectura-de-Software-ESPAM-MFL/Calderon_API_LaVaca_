export type MetodoAporte = 'TRANSFERENCIA' | 'EFECTIVO' | 'TARJETA';

export type AporteEstado = 'EN_REVISION' | 'APROBADO' | 'RECHAZADO';

export interface Aporte {
  id: string;
  metaId: string;
  usuarioId: string; // quien aporta
  monto: number;
  metodo: MetodoAporte;
  estado: AporteEstado;
  createdAt: string;
  updatedAt: string;
}