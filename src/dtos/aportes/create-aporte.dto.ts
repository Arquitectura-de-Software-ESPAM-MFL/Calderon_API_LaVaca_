import type { MetodoAporte } from '../../entities/aportes.entity.js';

export class CreateAporteDto {
  metaId!: string;
  usuarioId!: string;
  monto!: number;
  metodo!: MetodoAporte;
}